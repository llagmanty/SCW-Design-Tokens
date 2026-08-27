import { Injectable, computed, inject, signal } from '@angular/core';
import type { Feature, Polygon } from 'geojson';

import { ArcGisFootprintService } from './arcgis-footprint.service';
import { DEFAULT_FOOTPRINT_SOURCE, type FootprintSourceConfig } from './footprint-source.config';
import type { FootprintCollection, FootprintFeature, LoadProgress } from './arcgis.types';
import {
  buildSpatialIndex,
  collectionBBox,
  selectByPolygon,
  type BBox,
  type SpatialIndex,
} from '../selection/spatial-filter';

/** Where the loaded data currently stands. */
export type LoadState = 'idle' | 'loading' | 'ready' | 'error';

/** How the export scope was chosen. */
export type SelectionMode = 'all' | 'area';

const EMPTY: FootprintCollection = { type: 'FeatureCollection', features: [] };

/**
 * State for the footprint viewer.
 *
 * Holds the loaded collection, the drawn selection and the load lifecycle as
 * signals, so the map and the panels stay consistent without any of them
 * knowing about each other.
 *
 * The collection is kept in memory once and filtered in place. A municipal
 * extract is large but bounded — tens of megabytes of GeoJSON — and holding it
 * means a user can re-select and re-export any number of times without going
 * back to the service. The bounding-box index built alongside it is what keeps
 * re-selection interactive.
 */
@Injectable()
export class FootprintStore {
  private readonly service = inject(ArcGisFootprintService);

  /** Feature service the viewer reads from. Editable in the UI. */
  readonly source = signal<FootprintSourceConfig>(DEFAULT_FOOTPRINT_SOURCE);

  readonly state = signal<LoadState>('idle');
  readonly progress = signal<LoadProgress | null>(null);
  readonly error = signal<string | null>(null);

  /** Everything loaded for the municipality. */
  readonly footprints = signal<FootprintCollection>(EMPTY);
  /** The area drawn on the map, if any. */
  readonly selectionArea = signal<Feature<Polygon> | null>(null);
  /** The footprints inside that area. */
  readonly selection = signal<FootprintCollection>(EMPTY);
  /** The footprint the inspector is showing. */
  readonly inspected = signal<FootprintFeature | null>(null);

  /** Layer name and field list the service reported. */
  readonly layerName = signal<string | null>(null);
  readonly fields = signal<readonly string[]>([]);
  /** True when the loader stopped before the data ran out. */
  readonly truncated = signal(false);

  readonly total = computed(() => this.footprints().features.length);
  readonly selectedCount = computed(() => this.selection().features.length);
  readonly mode = computed<SelectionMode>(() => (this.selectionArea() ? 'area' : 'all'));

  /** What an export would actually write. */
  readonly exportScope = computed<FootprintCollection>(() =>
    this.selectionArea() ? this.selection() : this.footprints(),
  );

  readonly exportCount = computed(() => this.exportScope().features.length);
  readonly canExport = computed(() => this.exportCount() > 0);
  readonly isLoading = computed(() => this.state() === 'loading');

  /** Extent to frame the map on after a load. */
  readonly extent = signal<BBox | null>(null);

  private index: SpatialIndex | null = null;
  private controller: AbortController | null = null;

  /**
   * Loads every footprint for the configured municipality.
   *
   * Any load already running is cancelled first, so changing the source
   * mid-load does not leave two loops writing to the same signals.
   */
  async load(): Promise<void> {
    this.cancel();
    const controller = new AbortController();
    this.controller = controller;

    this.state.set('loading');
    this.error.set(null);
    this.progress.set({ loaded: 0, pages: 0, total: null });
    this.clearSelection();

    try {
      const result = await this.service.loadAll({
        source: this.source(),
        signal: controller.signal,
        onProgress: (progress) => this.progress.set(progress),
      });

      this.footprints.set(result.collection);
      this.index = buildSpatialIndex(result.collection);
      this.layerName.set(result.capabilities.layerName);
      this.fields.set(result.capabilities.fields);
      this.truncated.set(result.truncated);
      this.extent.set(collectionBBox(result.collection));
      this.state.set('ready');
    } catch (error) {
      if (isAbort(error)) {
        this.state.set('idle');
        return;
      }
      this.error.set(error instanceof Error ? error.message : String(error));
      this.state.set('error');
    } finally {
      if (this.controller === controller) {
        this.controller = null;
      }
    }
  }

  /** Cancels an in-flight load. */
  cancel(): void {
    this.controller?.abort();
    this.controller = null;
  }

  /** Applies a drawn area as the current selection. */
  selectArea(area: Feature<Polygon>): void {
    if (!this.index) {
      return;
    }
    this.selectionArea.set(area);
    this.selection.set(selectByPolygon(this.index, area));
  }

  /** Drops the selection, returning the export scope to the whole city. */
  clearSelection(): void {
    this.selectionArea.set(null);
    this.selection.set(EMPTY);
    this.inspected.set(null);
  }

  /** Points the store at a different feature layer. */
  setSource(source: FootprintSourceConfig): void {
    this.source.set(source);
  }

  /** Frames the map on the current selection, or on everything. */
  focusExtent(): void {
    this.extent.set(collectionBBox(this.exportScope()));
  }
}

function isAbort(error: unknown): boolean {
  return error instanceof Error && error.name === 'AbortError';
}
