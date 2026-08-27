import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  NgZone,
  OnDestroy,
  afterNextRender,
  effect,
  inject,
  input,
  output,
  viewChild,
} from '@angular/core';
import {
  AttributionControl,
  Map as MapLibreMap,
  NavigationControl,
  ScaleControl,
  type GeoJSONSource,
  type LngLat,
  type MapMouseEvent,
} from 'maplibre-gl';
import type { Feature, Polygon } from 'geojson';

import type { FootprintCollection, FootprintFeature } from '../data/arcgis.types';
import { VAUGHAN_BOUNDS, VAUGHAN_VIEW } from '../data/footprint-source.config';
import {
  bboxFromCorners,
  bboxToPolygon,
  ringToPolygon,
  type BBox,
} from '../selection/spatial-filter';
import { configureMapLibreWorker } from './maplibre-setup';
import { styleFor, type BasemapId } from './map-style';
import {
  DRAW_FILL_LAYER,
  DRAW_LINE_LAYER,
  DRAW_SOURCE,
  FOOTPRINT_FILL_LAYER,
  FOOTPRINT_LINE_LAYER,
  FOOTPRINT_SOURCE,
  SELECTION_FILL_LAYER,
  SELECTION_LINE_LAYER,
  SELECTION_SOURCE,
  drawFillLayer,
  drawLineLayer,
  emptySourceSpec,
  footprintFillLayer,
  footprintLineLayer,
  footprintSourceSpec,
  selectionFillLayer,
  selectionLineLayer,
  type MapPalette,
} from './footprint-layers';

/** Interaction the map is currently in. */
export type MapTool = 'pan' | 'rectangle' | 'lasso';

const EMPTY: FootprintCollection = { type: 'FeatureCollection', features: [] };

/**
 * WebGL map rendering the building footprints.
 *
 * ## Why WebGL
 *
 * Vaughan's footprints number in the tens of thousands. Rendered as SVG or DOM
 * nodes — one element per polygon — the browser exhausts memory and frame rate
 * collapses long before the data finishes loading. MapLibre draws the polygons
 * on the GPU through a single `<canvas>`, and tiles the source with
 * `geojson-vt` on a worker so only the viewport's geometry is ever resident.
 *
 * ## Change detection
 *
 * The map runs outside Angular's zone. Its own render loop fires continuously
 * while panning, and letting each frame schedule change detection would make
 * the surrounding UI as expensive as the map. Events the app cares about —
 * a click, a completed selection — are re-entered explicitly.
 */
@Component({
  selector: 'scw-footprint-map',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styles: `
    :host {
      display: block;
      position: relative;
      inline-size: 100%;
      block-size: 100%;
    }

    .map {
      position: absolute;
      inset: 0;
    }

    .map--rectangle,
    .map--lasso {
      cursor: crosshair;
    }

    /* MapLibre's controls ship their own light palette; re-point the few
       custom properties it exposes at the design tokens so the chrome tracks
       the app's theme instead of fighting it. */
    :host ::ng-deep .maplibregl-ctrl-group {
      background: var(--p-content-background);
      border-radius: var(--p-border-radius-md);
      box-shadow: var(--p-shadow-sm);
    }

    :host ::ng-deep .maplibregl-ctrl-group button + button {
      border-block-start-color: var(--p-content-border-color);
    }

    :host ::ng-deep .maplibregl-ctrl-attrib {
      background: color-mix(in srgb, var(--p-content-background) 85%, transparent);
      color: var(--p-text-muted-color);
      font-size: 0.6875rem;
    }

    :host ::ng-deep .maplibregl-ctrl-attrib a {
      color: var(--p-text-muted-color);
    }
  `,
  template: `
    <div
      #container
      class="map"
      [class.map--rectangle]="tool() === 'rectangle'"
      [class.map--lasso]="tool() === 'lasso'"
      role="application"
      [attr.aria-label]="ariaLabel()"
    ></div>
  `,
})
export class FootprintMapComponent implements OnDestroy {
  /** Every loaded footprint. */
  readonly footprints = input<FootprintCollection>(EMPTY);
  /** The subset currently selected, painted on top. */
  readonly selection = input<FootprintCollection>(EMPTY);
  /** Active interaction. */
  readonly tool = input<MapTool>('pan');
  /** Basemap behind the footprints. */
  readonly basemap = input<BasemapId>('osm');
  /** Colours, resolved from the design tokens by the parent. */
  readonly palette = input.required<MapPalette>();
  /** Bounding box to fly to. Changing it re-frames the map. */
  readonly fitTo = input<BBox | null>(null);

  /** A footprint was clicked. */
  readonly featurePicked = output<FootprintFeature | null>();
  /** A rectangle or lasso was completed. */
  readonly areaDrawn = output<Feature<Polygon>>();
  /** The map finished its first render and is ready for data. */
  readonly ready = output<void>();

  private readonly container = viewChild.required<ElementRef<HTMLDivElement>>('container');
  private readonly zone = inject(NgZone);

  private map: MapLibreMap | null = null;
  private loaded = false;
  private hoveredId: string | number | null = null;

  /** Drag origin for the rectangle tool, in map coordinates. */
  private dragStart: LngLat | null = null;
  /** Accumulated lasso vertices. */
  private lassoRing: [number, number][] = [];

  constructor() {
    afterNextRender(() => this.createMap());

    // Data pushes are cheap: `setData` swaps the source contents and MapLibre
    // re-tiles on its worker, so this stays off the critical path.
    effect(() => {
      const data = this.footprints();
      this.withSource(FOOTPRINT_SOURCE, (source) => source.setData(data));
    });

    effect(() => {
      const data = this.selection();
      this.withSource(SELECTION_SOURCE, (source) => source.setData(data));
    });

    effect(() => {
      const box = this.fitTo();
      if (box && this.map && this.loaded) {
        this.map.fitBounds([box[0], box[1], box[2], box[3]], { padding: 48, duration: 600 });
      }
    });

    effect(() => {
      const basemap = this.basemap();
      const palette = this.palette();
      if (this.map && this.loaded) {
        this.applyStyle(basemap, palette);
      }
    });

    // Leaving a draw tool clears any half-finished shape.
    effect(() => {
      if (this.tool() === 'pan') {
        this.resetDrawing();
      }
    });
  }

  ngOnDestroy(): void {
    this.map?.remove();
    this.map = null;
  }

  /** Re-frames the map on the full extent of Vaughan. */
  resetView(): void {
    this.map?.fitBounds(
      [VAUGHAN_BOUNDS[0], VAUGHAN_BOUNDS[1], VAUGHAN_BOUNDS[2], VAUGHAN_BOUNDS[3]],
      { padding: 32, duration: 600 },
    );
  }

  protected ariaLabel(): string {
    const count = this.footprints().features.length;
    return count === 0
      ? 'Map of Vaughan. No building footprints loaded yet.'
      : `Map of Vaughan showing ${count.toLocaleString()} building footprints.`;
  }

  /**
   * Constructs the map outside Angular's zone.
   *
   * MapLibre attaches pointer and animation-frame listeners that fire on every
   * frame of a pan; inside the zone each one would schedule change detection
   * across the whole application.
   */
  private createMap(): void {
    // Must happen before the first Map is constructed — the worker pool is
    // created eagerly and keeps whatever URL was configured at that point.
    configureMapLibreWorker();

    this.zone.runOutsideAngular(() => {
      const map = new MapLibreMap({
        container: this.container().nativeElement,
        style: styleFor(this.basemap(), this.palette().canvasBackground),
        center: VAUGHAN_VIEW.center,
        zoom: VAUGHAN_VIEW.zoom,
        maxZoom: 19,
        attributionControl: false,
        // Vector work is the load here; a second device-pixel of raster detail
        // is not worth doubling the fragments on a dense footprint layer.
        pixelRatio: Math.min(devicePixelRatio, 2),
      });

      map.addControl(new NavigationControl({ visualizePitch: false }), 'top-right');
      map.addControl(new ScaleControl({ maxWidth: 120, unit: 'metric' }), 'bottom-left');
      map.addControl(new AttributionControl({ compact: true }), 'bottom-right');

      map.on('load', () => {
        this.loaded = true;
        this.installLayers();
        this.installInteractions(map);
        this.zone.run(() => this.ready.emit());
      });

      this.map = map;
    });
  }

  /** Adds the sources and layers the viewer draws with. */
  private installLayers(): void {
    const map = this.map;
    if (!map) {
      return;
    }
    const palette = this.palette();

    map.addSource(FOOTPRINT_SOURCE, footprintSourceSpec(this.footprints()));
    map.addSource(SELECTION_SOURCE, emptySourceSpec());
    map.addSource(DRAW_SOURCE, emptySourceSpec());

    // Order matters: base footprints, then the selection over them, then the
    // in-progress shape on top of everything.
    map.addLayer(footprintFillLayer(palette));
    map.addLayer(footprintLineLayer(palette));
    map.addLayer(selectionFillLayer(palette));
    map.addLayer(selectionLineLayer(palette));
    map.addLayer(drawFillLayer(palette));
    map.addLayer(drawLineLayer(palette));

    this.withSource(SELECTION_SOURCE, (source) => source.setData(this.selection()));
  }

  /**
   * Re-applies the style when the basemap or theme changes.
   *
   * `setStyle` discards every source and layer, so the overlay is rebuilt and
   * the current data pushed back in once the new style has loaded.
   */
  private applyStyle(basemap: BasemapId, palette: MapPalette): void {
    const map = this.map;
    if (!map) {
      return;
    }
    map.setStyle(styleFor(basemap, palette.canvasBackground));
    map.once('styledata', () => this.installLayers());
  }

  private installInteractions(map: MapLibreMap): void {
    map.on('click', (event) => this.onClick(event));
    map.on('mousemove', FOOTPRINT_FILL_LAYER, (event) => this.onHover(event));
    map.on('mouseleave', FOOTPRINT_FILL_LAYER, () => this.clearHover());

    map.on('mousedown', (event) => this.onPointerDown(event));
    map.on('mousemove', (event) => this.onPointerMove(event));
    map.on('mouseup', (event) => this.onPointerUp(event));
  }

  /** Click picks a footprint, unless a draw tool owns the gesture. */
  private onClick(event: MapMouseEvent): void {
    if (this.tool() !== 'pan' || !this.map) {
      return;
    }
    const hits = this.map.queryRenderedFeatures(event.point, {
      layers: [FOOTPRINT_FILL_LAYER, SELECTION_FILL_LAYER],
    });
    const hit = hits[0];

    // `queryRenderedFeatures` returns tile-clipped geometry, so the properties
    // are used and the geometry is not: a building crossing a tile boundary
    // comes back cut in two.
    const picked = hit
      ? ({
          type: 'Feature',
          id: hit.id,
          properties: hit.properties,
          geometry: hit.geometry,
        } as FootprintFeature)
      : null;

    this.zone.run(() => this.featurePicked.emit(picked));
  }

  private onHover(event: MapMouseEvent & { features?: { id?: string | number }[] }): void {
    const map = this.map;
    const id = event.features?.[0]?.id;
    if (!map || id === undefined) {
      return;
    }
    this.clearHover();
    this.hoveredId = id;
    map.setFeatureState({ source: FOOTPRINT_SOURCE, id }, { hover: true });
    map.getCanvas().style.cursor = 'pointer';
  }

  private clearHover(): void {
    const map = this.map;
    if (!map) {
      return;
    }
    if (this.hoveredId !== null) {
      map.setFeatureState({ source: FOOTPRINT_SOURCE, id: this.hoveredId }, { hover: false });
      this.hoveredId = null;
    }
    map.getCanvas().style.cursor = '';
  }

  private onPointerDown(event: MapMouseEvent): void {
    const tool = this.tool();
    if (tool === 'pan' || !this.map) {
      return;
    }
    // Suppress the map's own drag-pan so the gesture draws instead of panning.
    event.preventDefault();
    this.map.dragPan.disable();

    if (tool === 'rectangle') {
      this.dragStart = event.lngLat;
    } else {
      this.lassoRing = [[event.lngLat.lng, event.lngLat.lat]];
    }
  }

  private onPointerMove(event: MapMouseEvent): void {
    const tool = this.tool();
    if (tool === 'rectangle' && this.dragStart) {
      const box = bboxFromCorners(
        [this.dragStart.lng, this.dragStart.lat],
        [event.lngLat.lng, event.lngLat.lat],
      );
      this.paintDrawing(bboxToPolygon(box));
      return;
    }

    if (tool === 'lasso' && this.lassoRing.length > 0) {
      const last = this.lassoRing[this.lassoRing.length - 1]!;
      // Thin the trace: a vertex per pixel of mouse travel would produce a ring
      // with tens of thousands of points and stall the intersection test.
      if (Math.hypot(event.lngLat.lng - last[0], event.lngLat.lat - last[1]) < 0.00005) {
        return;
      }
      this.lassoRing.push([event.lngLat.lng, event.lngLat.lat]);
      const polygon = ringToPolygon(this.lassoRing);
      if (polygon) {
        this.paintDrawing(polygon);
      }
    }
  }

  private onPointerUp(event: MapMouseEvent): void {
    const tool = this.tool();
    if (tool === 'pan' || !this.map) {
      return;
    }
    this.map.dragPan.enable();

    let polygon: Feature<Polygon> | null = null;
    if (tool === 'rectangle' && this.dragStart) {
      const box = bboxFromCorners(
        [this.dragStart.lng, this.dragStart.lat],
        [event.lngLat.lng, event.lngLat.lat],
      );
      // A click with no drag is not a selection.
      polygon = box[0] === box[2] || box[1] === box[3] ? null : bboxToPolygon(box);
    } else if (tool === 'lasso') {
      polygon = ringToPolygon(this.lassoRing);
    }

    this.resetDrawing();
    if (polygon) {
      this.zone.run(() => this.areaDrawn.emit(polygon));
    }
  }

  private paintDrawing(polygon: Feature<Polygon>): void {
    this.withSource(DRAW_SOURCE, (source) =>
      source.setData({ type: 'FeatureCollection', features: [polygon] }),
    );
  }

  private resetDrawing(): void {
    this.dragStart = null;
    this.lassoRing = [];
    this.map?.dragPan.enable();
    this.withSource(DRAW_SOURCE, (source) => source.setData(EMPTY));
  }

  /** Runs a callback against a source, once the style has one to give. */
  private withSource(id: string, apply: (source: GeoJSONSource) => void): void {
    if (!this.map || !this.loaded) {
      return;
    }
    const source = this.map.getSource(id) as GeoJSONSource | undefined;
    if (source) {
      apply(source);
    }
  }
}

export { FOOTPRINT_LINE_LAYER, SELECTION_LINE_LAYER, DRAW_FILL_LAYER, DRAW_LINE_LAYER };
