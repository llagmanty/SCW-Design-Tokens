import DxfDrawing from 'dxf-writer';

import type { FootprintCollection } from '../../data/arcgis.types';
import { hasDrawableGeometry, openRing, toRingSets, type Ring } from './geometry';
import { UTM17N, createProjector, type PlanarCrs } from './projection';

/**
 * Serialises footprints to AutoCAD DXF for drafting.
 *
 * ## What the drawing looks like
 *
 * Every footprint ring becomes a closed `LWPOLYLINE` on a dedicated layer, so a
 * draftsperson can freeze, colour or reference the footprints as one unit
 * instead of unpicking them from the rest of the drawing. Holes — courtyards
 * and light wells — are drawn on their own layer rather than silently dropped,
 * because a hole drawn as an outline would read as a building.
 *
 * ## Coordinates
 *
 * Vertices are projected out of WGS 84 into a planar, metre-based CRS before
 * they are written; see {@link createProjector} for why a DXF in degrees is
 * unusable. The chosen CRS is recorded in a header comment so the recipient
 * knows what grid the drawing sits on.
 */

/** Layer holding the building outlines. */
export const FOOTPRINT_LAYER = 'BLDG_FOOTPRINTS';

/** Layer holding interior rings, kept separate so they are not read as buildings. */
export const HOLE_LAYER = 'BLDG_VOIDS';

export interface DxfOptions {
  /** Planar CRS the drawing is written in. */
  readonly crs?: PlanarCrs;
  /** Invoked with 0–1 as features are converted. */
  readonly onProgress?: (ratio: number) => void;
}

/** Outcome of a DXF conversion. */
export interface DxfResult {
  readonly dxf: string;
  readonly featureCount: number;
  /** Features with no polygon geometry to draw. */
  readonly skipped: number;
  readonly crs: PlanarCrs;
}

export function writeDxf(collection: FootprintCollection, options: DxfOptions = {}): DxfResult {
  const crs = options.crs ?? UTM17N;
  const project = createProjector(crs);
  const drawing = new DxfDrawing();

  drawing.setUnits(crs.units === 'm' ? 'Meters' : 'Feet');
  // ACI 4 (cyan) and 6 (magenta): high-contrast against both the black model
  // space most CAD users work in and a white plot.
  drawing.addLayer(FOOTPRINT_LAYER, DxfDrawing.ACI.CYAN, 'CONTINUOUS');
  drawing.addLayer(HOLE_LAYER, DxfDrawing.ACI.MAGENTA, 'CONTINUOUS');

  const total = collection.features.length;
  let drawn = 0;
  let skipped = 0;

  for (const [index, feature] of collection.features.entries()) {
    if (!hasDrawableGeometry(feature)) {
      skipped += 1;
      continue;
    }

    for (const { outer, holes } of toRingSets(feature.geometry, project)) {
      drawing.setActiveLayer(FOOTPRINT_LAYER);
      drawPolyline(drawing, outer);

      drawing.setActiveLayer(HOLE_LAYER);
      for (const hole of holes) {
        drawPolyline(drawing, hole);
      }
    }
    drawn += 1;

    // Reporting every 500 features keeps the worker's message traffic well
    // below the cost of the conversion it is reporting on.
    if (options.onProgress && (index % 500 === 0 || index === total - 1)) {
      options.onProgress(total === 0 ? 1 : (index + 1) / total);
    }
  }

  return {
    dxf: withHeaderComment(drawing.toDxfString(), crs, drawn),
    featureCount: drawn,
    skipped,
    crs,
  };
}

/** Writes one ring as a closed lightweight polyline. */
function drawPolyline(drawing: DxfDrawing, ring: Ring): void {
  const vertices = openRing(ring).map(([x, y]) => [x, y] as [number, number]);
  if (vertices.length >= 3) {
    drawing.drawPolyline(vertices, true);
  }
}

/**
 * Prefixes the drawing with a DXF comment recording provenance.
 *
 * Group code 999 is the DXF comment code: readers ignore it, but a human
 * opening the file in a text editor can see which grid the coordinates are on
 * — the one thing that cannot be recovered from the geometry itself.
 */
function withHeaderComment(dxf: string, crs: PlanarCrs, featureCount: number): string {
  const lines = [
    '999',
    'Building footprints - City of Vaughan',
    '999',
    `Coordinate system: ${crs.name} (EPSG:${crs.wkid}), units ${crs.units}`,
    '999',
    `Features: ${featureCount}`,
    '999',
    `Layers: ${FOOTPRINT_LAYER} (outlines), ${HOLE_LAYER} (interior voids)`,
  ];
  return `${lines.join('\n')}\n${dxf}`;
}
