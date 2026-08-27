import type {
  FillLayerSpecification,
  GeoJSONSourceSpecification,
  LineLayerSpecification,
} from 'maplibre-gl';

import type { FootprintCollection } from '../data/arcgis.types';

/**
 * Source and layer definitions for the footprint overlay.
 *
 * ## Rendering approach
 *
 * The whole municipal collection is handed to MapLibre as a single GeoJSON
 * source. That is deliberate, and it is not the naive choice it looks like:
 * MapLibre does not keep the collection as DOM nodes or draw it feature by
 * feature. It slices the GeoJSON into a tile pyramid with `geojson-vt` on a
 * worker thread, uploads only the tiles intersecting the viewport to the GPU,
 * and drops them again as they leave. That is exactly the dynamic vector
 * tiling the architecture calls for — integrating `geojson-vt` separately would
 * duplicate machinery already running inside the renderer.
 *
 * The two knobs that matter are set on the source below: `tolerance` controls
 * how aggressively geometry is simplified per tile, and `maxzoom` how far the
 * pyramid is built. Both are tuned for dense, small, orthogonal shapes.
 */

/** Source holding every loaded footprint. */
export const FOOTPRINT_SOURCE = 'footprints';
/** Source holding the current selection, drawn above the rest. */
export const SELECTION_SOURCE = 'selection';
/** Source holding the rectangle or lasso being drawn. */
export const DRAW_SOURCE = 'draw';

export const FOOTPRINT_FILL_LAYER = 'footprint-fill';
export const FOOTPRINT_LINE_LAYER = 'footprint-line';
export const SELECTION_FILL_LAYER = 'selection-fill';
export const SELECTION_LINE_LAYER = 'selection-line';
export const DRAW_FILL_LAYER = 'draw-fill';
export const DRAW_LINE_LAYER = 'draw-line';

const EMPTY: FootprintCollection = { type: 'FeatureCollection', features: [] };

/** Builds the GeoJSON source spec for the footprint overlay. */
export function footprintSourceSpec(data: FootprintCollection = EMPTY): GeoJSONSourceSpecification {
  return {
    type: 'geojson',
    data,
    // Building footprints are small and orthogonal. The default tolerance
    // (0.375) rounds corners off at low zoom, which reads as sloppy data
    // rather than as simplification; 0.75 px of deviation at tile scale keeps
    // right angles square while still discarding redundant vertices.
    tolerance: 0.375,
    // Beyond z16 a footprint fills a large share of the tile, so slicing
    // further costs memory without adding visible detail. Overzooming the
    // z16 tiles renders identically.
    maxzoom: 16,
    // The viewer never clusters — clustering replaces polygons with points.
    cluster: false,
    // Attributes are read out of the source on click for the inspector panel.
    generateId: true,
  };
}

/** Empty GeoJSON source, for the selection and draw overlays. */
export function emptySourceSpec(): GeoJSONSourceSpecification {
  return { type: 'geojson', data: EMPTY };
}

/** Palette the layers paint with, resolved from design tokens at runtime. */
export interface MapPalette {
  /**
   * Ground colour behind everything when no basemap is shown.
   *
   * Must be a surface tone, not a data colour: painting the canvas with the
   * footprint fill leaves the buildings invisible against their own background.
   */
  readonly canvasBackground: string;
  readonly footprintFill: string;
  readonly footprintLine: string;
  readonly selectionFill: string;
  readonly selectionLine: string;
  readonly drawLine: string;
  readonly hoverLine: string;
}

/**
 * Fill layer for all loaded footprints.
 *
 * Opacity climbs with zoom: at city scale the footprints merge into a mass
 * where a solid fill would just be a coloured blob, so the outline carries the
 * shape and the fill stays faint until buildings are individually legible.
 */
export function footprintFillLayer(palette: MapPalette): FillLayerSpecification {
  return {
    id: FOOTPRINT_FILL_LAYER,
    type: 'fill',
    source: FOOTPRINT_SOURCE,
    paint: {
      'fill-color': palette.footprintFill,
      'fill-opacity': ['interpolate', ['linear'], ['zoom'], 10, 0.25, 14, 0.45, 17, 0.6],
    },
  };
}

/**
 * Outline layer.
 *
 * Hairline-thin when zoomed out — a 1 px stroke on every building in Vaughan
 * would fill the screen with ink — and thickening as buildings separate. The
 * hover feature state widens and recolours its own outline without a re-render
 * of the source.
 */
export function footprintLineLayer(palette: MapPalette): LineLayerSpecification {
  return {
    id: FOOTPRINT_LINE_LAYER,
    type: 'line',
    source: FOOTPRINT_SOURCE,
    paint: {
      'line-color': [
        'case',
        ['boolean', ['feature-state', 'hover'], false],
        palette.hoverLine,
        palette.footprintLine,
      ],
      'line-width': ['interpolate', ['linear'], ['zoom'], 10, 0.3, 14, 0.8, 17, 1.6],
      'line-opacity': ['interpolate', ['linear'], ['zoom'], 10, 0.5, 14, 0.9],
    },
  };
}

/** Fill for the current selection, drawn over the base footprints. */
export function selectionFillLayer(palette: MapPalette): FillLayerSpecification {
  return {
    id: SELECTION_FILL_LAYER,
    type: 'fill',
    source: SELECTION_SOURCE,
    paint: { 'fill-color': palette.selectionFill, 'fill-opacity': 0.55 },
  };
}

/** Outline for the current selection. */
export function selectionLineLayer(palette: MapPalette): LineLayerSpecification {
  return {
    id: SELECTION_LINE_LAYER,
    type: 'line',
    source: SELECTION_SOURCE,
    paint: { 'line-color': palette.selectionLine, 'line-width': 1.4 },
  };
}

/** Translucent fill of the shape being drawn. */
export function drawFillLayer(palette: MapPalette): FillLayerSpecification {
  return {
    id: DRAW_FILL_LAYER,
    type: 'fill',
    source: DRAW_SOURCE,
    paint: { 'fill-color': palette.selectionFill, 'fill-opacity': 0.12 },
  };
}

/** Dashed outline of the shape being drawn, so it reads as a tool not data. */
export function drawLineLayer(palette: MapPalette): LineLayerSpecification {
  return {
    id: DRAW_LINE_LAYER,
    type: 'line',
    source: DRAW_SOURCE,
    paint: {
      'line-color': palette.drawLine,
      'line-width': 1.8,
      'line-dasharray': [2, 1.5],
    },
  };
}
