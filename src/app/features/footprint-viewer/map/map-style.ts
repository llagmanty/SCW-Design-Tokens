import type { StyleSpecification } from 'maplibre-gl';

/**
 * Map styles for the viewer.
 *
 * The viewer ships no bundled basemap. Two options are offered instead:
 *
 * - **`none`** — a flat canvas painted from the design tokens. Footprints are
 *   the only thing on it. Makes no third-party requests, so it works offline
 *   and behind a restrictive network policy, and it is the honest default for a
 *   tool whose subject is the footprints themselves.
 * - **`osm`** — OpenStreetMap raster tiles for street context when reviewing a
 *   specific site.
 *
 * OSM's tile servers are run on donated capacity and their usage policy asks
 * that heavy or production applications not point at them directly. A
 * deployment expecting real traffic should pass its own tile URL to
 * {@link rasterStyle} — any XYZ raster endpoint works.
 *
 * @see https://operations.osmfoundation.org/policies/tiles/
 */

/** Basemaps the UI offers. */
export type BasemapId = 'none' | 'osm';

/** ID of the raster source and layer, so they can be swapped at runtime. */
export const BASEMAP_SOURCE = 'basemap';

/**
 * A blank style.
 *
 * `background-color` is read from the resolved design token rather than
 * hardcoded, so the canvas tracks the app's light/dark theme.
 */
export function blankStyle(backgroundColor: string): StyleSpecification {
  return {
    version: 8,
    // MapLibre requires a glyph endpoint before it will render any text layer.
    // The style defines no text, so none is needed.
    sources: {},
    layers: [
      {
        id: 'background',
        type: 'background',
        paint: { 'background-color': backgroundColor },
      },
    ],
  };
}

/** A raster-tile style. Defaults to OpenStreetMap. */
export function rasterStyle(
  options: {
    tiles?: readonly string[];
    attribution?: string;
    tileSize?: number;
    maxzoom?: number;
  } = {},
): StyleSpecification {
  const tiles = options.tiles ?? ['https://tile.openstreetmap.org/{z}/{x}/{y}.png'];

  return {
    version: 8,
    sources: {
      [BASEMAP_SOURCE]: {
        type: 'raster',
        tiles: [...tiles],
        tileSize: options.tileSize ?? 256,
        maxzoom: options.maxzoom ?? 19,
        attribution:
          options.attribution ??
          '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
      },
    },
    layers: [{ id: BASEMAP_SOURCE, type: 'raster', source: BASEMAP_SOURCE }],
  };
}

/** Builds the style for a basemap choice. */
export function styleFor(basemap: BasemapId, backgroundColor: string): StyleSpecification {
  return basemap === 'osm' ? rasterStyle() : blankStyle(backgroundColor);
}
