import type { MultiPolygon, Polygon, Position } from 'geojson';

import type { FootprintFeature } from '../../data/arcgis.types';
import type { Projector } from './projection';

/**
 * Geometry helpers shared by the writers.
 *
 * A footprint arrives as a `Polygon` or `MultiPolygon`. Both are arrays of
 * linear rings: ring zero is the outline, any further rings are holes
 * (courtyards, light wells). Formats differ in how much of that they can hold,
 * so each writer states explicitly what it does with rings beyond the first.
 */

/** One closed ring, projected into the target CRS. */
export type Ring = readonly (readonly [number, number])[];

/** A footprint reduced to rings: `[outline, ...holes]`. */
export interface RingSet {
  readonly outer: Ring;
  readonly holes: readonly Ring[];
}

/** Splits a (multi)polygon into ring sets, one per constituent polygon. */
export function toRingSets(
  geometry: Polygon | MultiPolygon,
  project: Projector,
): readonly RingSet[] {
  const polygons: Position[][][] =
    geometry.type === 'Polygon' ? [geometry.coordinates] : geometry.coordinates;

  const sets: RingSet[] = [];
  for (const rings of polygons) {
    if (!rings?.length) {
      continue;
    }
    const projected = rings.map((ring) => ring.map(project));
    const [outer, ...holes] = projected;
    if (outer && outer.length >= 3) {
      sets.push({ outer, holes: holes.filter((hole) => hole.length >= 3) });
    }
  }
  return sets;
}

/**
 * Drops the duplicated closing vertex GeoJSON requires.
 *
 * GeoJSON rings repeat the first position last. CAD polylines carry a "closed"
 * flag instead, so the repeat would draw a zero-length segment on top of the
 * start point.
 */
export function openRing(ring: Ring): Ring {
  if (ring.length < 2) {
    return ring;
  }
  const first = ring[0]!;
  const last = ring[ring.length - 1]!;
  const closed = first[0] === last[0] && first[1] === last[1];
  return closed ? ring.slice(0, -1) : ring;
}

/** True when the feature carries polygon geometry a writer can represent. */
export function hasDrawableGeometry(feature: FootprintFeature): boolean {
  const geometry = feature.geometry;
  if (!geometry) {
    return false;
  }
  if (geometry.type === 'Polygon') {
    return (geometry.coordinates?.[0]?.length ?? 0) >= 4;
  }
  if (geometry.type === 'MultiPolygon') {
    return geometry.coordinates?.some((rings) => (rings?.[0]?.length ?? 0) >= 4) ?? false;
  }
  return false;
}
