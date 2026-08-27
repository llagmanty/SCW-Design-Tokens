import { describe, expect, it } from 'vitest';
import type { Feature, Polygon } from 'geojson';

import {
  bboxFromCorners,
  bboxToPolygon,
  boxesOverlap,
  buildSpatialIndex,
  collectionBBox,
  ringToPolygon,
  selectByBBox,
  selectByPolygon,
  type BBox,
} from './spatial-filter';
import type { FootprintCollection } from '../data/arcgis.types';

/** A square footprint of `size` degrees with its south-west corner at (x, y). */
function square(id: number, x: number, y: number, size = 0.001): Feature<Polygon> {
  return {
    type: 'Feature',
    id,
    properties: { BUILDINGID: id },
    geometry: {
      type: 'Polygon',
      coordinates: [
        [
          [x, y],
          [x + size, y],
          [x + size, y + size],
          [x, y + size],
          [x, y],
        ],
      ],
    },
  };
}

const city: FootprintCollection = {
  type: 'FeatureCollection',
  features: [
    square(1, -79.53, 43.79),
    square(2, -79.52, 43.79),
    square(3, -79.51, 43.79),
    square(4, -79.45, 43.85),
  ],
};

const index = buildSpatialIndex(city);

describe('boxesOverlap', () => {
  it('detects overlap', () => {
    expect(boxesOverlap([0, 0, 2, 2], [1, 1, 3, 3])).toBe(true);
  });

  it('rejects boxes separated on x', () => {
    expect(boxesOverlap([0, 0, 1, 1], [2, 0, 3, 1])).toBe(false);
  });

  it('rejects boxes separated on y', () => {
    expect(boxesOverlap([0, 0, 1, 1], [0, 2, 1, 3])).toBe(false);
  });

  it('counts edge contact as overlap', () => {
    expect(boxesOverlap([0, 0, 1, 1], [1, 0, 2, 1])).toBe(true);
  });
});

describe('selectByBBox', () => {
  it('selects only the footprints inside the rectangle', () => {
    const selected = selectByBBox(index, [-79.535, 43.785, -79.515, 43.795]);
    expect(selected.features.map((f) => f.id)).toEqual([1, 2]);
  });

  it('returns an empty collection when the rectangle is empty of buildings', () => {
    expect(selectByBBox(index, [-79.7, 43.6, -79.65, 43.65]).features).toEqual([]);
  });

  it('selects everything when the rectangle covers the city', () => {
    expect(selectByBBox(index, [-79.9, 43.5, -79.1, 44.1]).features).toHaveLength(4);
  });

  it('includes a building that only straddles the boundary', () => {
    // The rectangle's edge cuts through square 1 rather than containing it.
    const selected = selectByBBox(index, [-79.5295, 43.7895, -79.5285, 43.7905]);
    expect(selected.features.map((f) => f.id)).toEqual([1]);
  });
});

describe('selectByPolygon', () => {
  it('selects footprints intersecting an arbitrary polygon', () => {
    const triangle: Feature<Polygon> = {
      type: 'Feature',
      properties: {},
      geometry: {
        type: 'Polygon',
        coordinates: [
          [
            [-79.535, 43.785],
            [-79.515, 43.785],
            [-79.525, 43.8],
            [-79.535, 43.785],
          ],
        ],
      },
    };

    const ids = selectByPolygon(index, triangle).features.map((f) => f.id);
    expect(ids).toContain(1);
    expect(ids).not.toContain(4);
  });

  it('agrees with the exact predicate — the bbox pass only rejects', () => {
    // A thin diagonal whose bounding box spans squares 1-3, but which climbs
    // away from the row fast enough to clear squares 2 and 3. A bbox-only
    // filter would return all three; the exact predicate returns one.
    const sliver: Feature<Polygon> = {
      type: 'Feature',
      properties: {},
      geometry: {
        type: 'Polygon',
        coordinates: [
          [
            [-79.5295, 43.7905],
            [-79.5292, 43.7905],
            [-79.5088, 43.8],
            [-79.5091, 43.8],
            [-79.5295, 43.7905],
          ],
        ],
      },
    };

    const ids = selectByPolygon(index, sliver).features.map((f) => f.id);
    expect(ids).toEqual([1]);
  });

  it('preserves the attributes of selected features', () => {
    const selected = selectByBBox(index, [-79.535, 43.785, -79.525, 43.795]);
    expect(selected.features[0]?.properties?.['BUILDINGID']).toBe(1);
  });
});

describe('collectionBBox', () => {
  it('spans every feature', () => {
    const box = collectionBBox(city)!;
    expect(box[0]).toBeCloseTo(-79.53, 5);
    expect(box[2]).toBeCloseTo(-79.449, 3);
  });

  it('returns null for an empty collection', () => {
    expect(collectionBBox({ type: 'FeatureCollection', features: [] })).toBeNull();
  });
});

describe('bboxFromCorners', () => {
  it('normalises corners dragged in any direction', () => {
    const expected: BBox = [-79.53, 43.79, -79.51, 43.81];
    expect(bboxFromCorners([-79.51, 43.81], [-79.53, 43.79])).toEqual(expected);
    expect(bboxFromCorners([-79.53, 43.79], [-79.51, 43.81])).toEqual(expected);
  });
});

describe('bboxToPolygon', () => {
  it('produces a closed rectangle ring', () => {
    const ring = bboxToPolygon([-79.53, 43.79, -79.51, 43.81]).geometry.coordinates[0]!;
    expect(ring).toHaveLength(5);
    expect(ring[0]).toEqual(ring[4]);
  });
});

describe('ringToPolygon', () => {
  it('closes an open freehand ring', () => {
    const polygon = ringToPolygon([
      [0, 0],
      [1, 0],
      [1, 1],
    ])!;
    const ring = polygon.geometry.coordinates[0]!;

    expect(ring).toHaveLength(4);
    expect(ring[0]).toEqual(ring[3]);
  });

  it('leaves an already-closed ring alone', () => {
    const polygon = ringToPolygon([
      [0, 0],
      [1, 0],
      [1, 1],
      [0, 0],
    ])!;
    expect(polygon.geometry.coordinates[0]).toHaveLength(4);
  });

  it('rejects a ring with too few points to enclose an area', () => {
    expect(
      ringToPolygon([
        [0, 0],
        [1, 1],
      ]),
    ).toBeNull();
  });
});
