import bbox from '@turf/bbox';
import bboxPolygon from '@turf/bbox-polygon';
import booleanIntersects from '@turf/boolean-intersects';
import type { Feature, Polygon } from 'geojson';

import type { FootprintCollection, FootprintFeature } from '../data/arcgis.types';

/**
 * Spatial selection over the loaded footprints.
 *
 * ## Why select at all
 *
 * Exporting the whole city produces a file most people do not want. An engineer
 * working on one subdivision, or an intersection, needs the buildings inside
 * that area — so the viewer lets a rectangle or a freehand polygon be drawn on
 * the map and filters the in-memory collection against it.
 *
 * ## Why the filter is two-stage
 *
 * `booleanIntersects` is an exact geometric predicate and costs far more than a
 * numeric comparison. Running it against every footprint in Vaughan for each
 * edit of the drawn shape is what makes a selection tool feel sluggish.
 *
 * Each candidate is therefore rejected first on its bounding box, which is four
 * comparisons, and only survivors go through the exact test. For a small
 * selection over a large city that discards nearly everything up front, and the
 * result is identical: a shape whose bounding box misses the selection cannot
 * intersect it.
 */

/** A rectangle in WGS 84: `[west, south, east, north]`. */
export type BBox = readonly [number, number, number, number];

/** Precomputed bounding boxes, so a re-filter does not recompute them. */
export interface SpatialIndex {
  readonly features: readonly FootprintFeature[];
  readonly boxes: readonly BBox[];
}

/**
 * Builds the bounding-box index for a collection.
 *
 * Built once per load and reused for every selection change, which is what
 * keeps dragging a selection rectangle responsive.
 */
export function buildSpatialIndex(collection: FootprintCollection): SpatialIndex {
  const features = collection.features;
  const boxes = features.map((feature) => bbox(feature) as unknown as BBox);
  return { features, boxes };
}

/** True when two bounding boxes overlap. Separating on any axis rules it out. */
export function boxesOverlap(a: BBox, b: BBox): boolean {
  return !(a[2] < b[0] || a[0] > b[2] || a[3] < b[1] || a[1] > b[3]);
}

/** Selects every footprint intersecting a rectangle. */
export function selectByBBox(index: SpatialIndex, box: BBox): FootprintCollection {
  return selectByPolygon(index, bboxPolygon(box as [number, number, number, number]));
}

/**
 * Selects every footprint intersecting an arbitrary polygon.
 *
 * "Intersects" rather than "contains": a building straddling the boundary of a
 * study area is part of that study area. Requiring full containment would drop
 * exactly the buildings on the edge that a site plan most needs.
 */
export function selectByPolygon(
  index: SpatialIndex,
  polygon: Feature<Polygon>,
): FootprintCollection {
  const selectionBox = bbox(polygon) as unknown as BBox;
  const selected: FootprintFeature[] = [];

  for (let i = 0; i < index.features.length; i++) {
    const box = index.boxes[i]!;
    // Cheap rejection first; the exact predicate only runs on survivors.
    if (!boxesOverlap(box, selectionBox)) {
      continue;
    }
    const feature = index.features[i]!;
    if (booleanIntersects(polygon, feature)) {
      selected.push(feature);
    }
  }

  return { type: 'FeatureCollection', features: selected };
}

/** Bounding box of a whole collection, for zooming the map to the data. */
export function collectionBBox(collection: FootprintCollection): BBox | null {
  if (collection.features.length === 0) {
    return null;
  }
  return bbox(collection) as unknown as BBox;
}

/** Builds a GeoJSON rectangle from two corners dragged on the map. */
export function bboxFromCorners(a: readonly [number, number], b: readonly [number, number]): BBox {
  return [Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[0], b[0]), Math.max(a[1], b[1])];
}

/** Turns a rectangle into a GeoJSON polygon, for drawing it on the map. */
export function bboxToPolygon(box: BBox): Feature<Polygon> {
  return bboxPolygon(box as [number, number, number, number]);
}

/** Closes a freehand ring so it forms a valid GeoJSON polygon. */
export function ringToPolygon(
  ring: readonly (readonly [number, number])[],
): Feature<Polygon> | null {
  if (ring.length < 3) {
    return null;
  }
  const coordinates = ring.map(([lng, lat]) => [lng, lat]);
  const first = coordinates[0]!;
  const last = coordinates[coordinates.length - 1]!;
  if (first[0] !== last[0] || first[1] !== last[1]) {
    coordinates.push([first[0]!, first[1]!]);
  }

  return {
    type: 'Feature',
    properties: {},
    geometry: { type: 'Polygon', coordinates: [coordinates] },
  };
}
