import { describe, expect, it } from 'vitest';
import type { Feature, MultiPolygon, Polygon } from 'geojson';

import { buildExport, buildFileName } from './export-core';
import type { FootprintCollection } from '../data/arcgis.types';
import { createProjector, UTM17N } from './writers/projection';
import { FOOTPRINT_LAYER, HOLE_LAYER, writeDxf } from './writers/dxf.writer';
import { openRing, toRingSets } from './writers/geometry';

/** A ~30 m square near Vaughan Metropolitan Centre. */
function building(id: number): Feature<Polygon> {
  return {
    type: 'Feature',
    id,
    properties: {
      BUILDINGID: id,
      YEAR_COLLECTED: 2011,
      YEAR_MODIFIED: 2019,
      STATUS: 'Unchanged',
      MUNICIPALITY: 'Vaughan',
      'Shape.STArea()': 900,
      'Shape.STLength()': 120,
    },
    geometry: {
      type: 'Polygon',
      coordinates: [
        [
          [-79.5271, 43.7935],
          [-79.5267, 43.7935],
          [-79.5267, 43.7938],
          [-79.5271, 43.7938],
          [-79.5271, 43.7935],
        ],
      ],
    },
  };
}

/** A building with an interior courtyard. */
const withCourtyard: Feature<Polygon> = {
  type: 'Feature',
  properties: { BUILDINGID: 99 },
  geometry: {
    type: 'Polygon',
    coordinates: [
      [
        [-79.53, 43.79],
        [-79.52, 43.79],
        [-79.52, 43.8],
        [-79.53, 43.8],
        [-79.53, 43.79],
      ],
      [
        [-79.527, 43.793],
        [-79.523, 43.793],
        [-79.523, 43.797],
        [-79.527, 43.797],
        [-79.527, 43.793],
      ],
    ],
  },
};

function collection(...features: Feature<Polygon | MultiPolygon>[]): FootprintCollection {
  return { type: 'FeatureCollection', features };
}

/**
 * Pulls polyline vertices out of a DXF's ENTITIES section.
 *
 * Scoped to that section on purpose: the HEADER carries `$EXTMIN`/`$EXTMAX`
 * under the same 10/20 group codes, and matching the whole file would read
 * those placeholder zeros as geometry.
 */
function entityVertices(dxf: string): Array<[number, number]> {
  const start = dxf.indexOf('\nENTITIES\n');
  const end = dxf.indexOf('\nENDSEC\n', start);
  const entities = dxf.slice(start, end === -1 ? undefined : end);

  return [...entities.matchAll(/^10\n(-?[\d.]+)\n20\n(-?[\d.]+)$/gm)].map((match) => [
    Number(match[1]),
    Number(match[2]),
  ]);
}

const sample = collection(building(1), building(2));

describe('buildFileName', () => {
  it('encodes municipality, scope and date', () => {
    expect(buildFileName('Vaughan', 'selection', new Date('2026-08-27T12:00:00Z'))).toBe(
      'vaughan-buildings-selection-2026-08-27',
    );
  });

  it('slugifies a multi-word municipality', () => {
    expect(buildFileName('Richmond Hill', 'all', new Date('2026-01-02T00:00:00Z'))).toBe(
      'richmond-hill-buildings-all-2026-01-02',
    );
  });
});

describe('buildExport → GeoJSON', () => {
  it('round-trips to a valid FeatureCollection', async () => {
    const result = await buildExport({ format: 'geojson', collection: sample, fileName: 'v' });
    const parsed = JSON.parse(await result.blob.text());

    expect(result.fileName).toBe('v.geojson');
    expect(parsed.type).toBe('FeatureCollection');
    expect(parsed.features).toHaveLength(2);
  });

  it('leaves the publisher field names alone by default', async () => {
    const result = await buildExport({ format: 'geojson', collection: sample, fileName: 'v' });
    const parsed = JSON.parse(await result.blob.text());

    expect(parsed.features[0].properties).toHaveProperty('Shape.STArea()');
    expect(result.renames).toEqual([]);
  });

  it('adopts the dBase-safe names when asked to harmonise', async () => {
    const result = await buildExport({
      format: 'geojson',
      collection: sample,
      fileName: 'v',
      harmoniseFieldNames: true,
    });
    const parsed = JSON.parse(await result.blob.text());

    expect(parsed.features[0].properties).toHaveProperty('BUILDING');
    expect(result.renames.map((r) => r.source)).toContain('Shape.STArea()');
  });
});

describe('buildExport → KML', () => {
  it('emits a KML document with one Placemark per building', async () => {
    const result = await buildExport({ format: 'kml', collection: sample, fileName: 'v' });
    const kml = await result.blob.text();

    expect(result.fileName).toBe('v.kml');
    expect(kml).toContain('<kml');
    expect(kml.match(/<Placemark>/g)).toHaveLength(2);
    expect(kml).toContain('<Polygon>');
  });

  it('carries attributes through as ExtendedData', async () => {
    const result = await buildExport({ format: 'kml', collection: sample, fileName: 'v' });
    const kml = await result.blob.text();

    expect(kml).toContain('ExtendedData');
    expect(kml).toContain('MUNICIPALITY');
  });

  it('stays in WGS 84 — no reprojection for KML', async () => {
    const result = await buildExport({ format: 'kml', collection: sample, fileName: 'v' });
    const kml = await result.blob.text();

    expect(kml).toContain('-79.527');
  });
});

describe('buildExport → DXF', () => {
  it('writes closed polylines on the footprint layer', async () => {
    const result = await buildExport({ format: 'dxf', collection: sample, fileName: 'v' });
    const dxf = await result.blob.text();

    expect(result.fileName).toBe('v.dxf');
    expect(dxf).toContain('LWPOLYLINE');
    expect(dxf).toContain(FOOTPRINT_LAYER);
    expect(result.featureCount).toBe(2);
  });

  it('projects to planar metres, not degrees', async () => {
    const result = await buildExport({ format: 'dxf', collection: sample, fileName: 'v' });
    const dxf = await result.blob.text();

    // A DXF left in WGS 84 would carry the raw longitude. UTM 17N easting for
    // Vaughan is ~600 km, northing ~4.85 million.
    expect(dxf).not.toContain('-79.527');
    const eastings = entityVertices(dxf).map(([easting]) => easting);
    expect(eastings.length).toBeGreaterThan(0);
    for (const easting of eastings) {
      expect(easting).toBeGreaterThan(500_000);
      expect(easting).toBeLessThan(800_000);
    }
  });

  it('records the coordinate system in a header comment', async () => {
    const result = await buildExport({ format: 'dxf', collection: sample, fileName: 'v' });
    const dxf = await result.blob.text();

    expect(dxf).toContain('EPSG:26917');
    expect(dxf.startsWith('999')).toBe(true);
  });

  it('draws courtyards on their own layer instead of dropping them', async () => {
    const result = writeDxf(collection(withCourtyard));

    expect(result.dxf).toContain(HOLE_LAYER);
    expect(result.dxf.match(/LWPOLYLINE/g)?.length).toBe(2);
  });

  it('preserves real-world dimensions through the projection', async () => {
    // The sample square spans 0.0004° of longitude at latitude 43.79.
    const result = writeDxf(sample);
    const xs = entityVertices(result.dxf).map(([easting]) => easting);
    const width = Math.max(...xs) - Math.min(...xs);

    // 0.0004° longitude at 43.79°N ≈ 32 m.
    expect(width).toBeGreaterThan(28);
    expect(width).toBeLessThan(36);
  });

  it('skips features with no polygon geometry rather than failing the export', async () => {
    const withPoint = {
      type: 'Feature',
      properties: {},
      geometry: { type: 'Point', coordinates: [-79.5, 43.8] },
    } as unknown as Feature<Polygon>;

    const result = writeDxf(collection(building(1), withPoint));

    expect(result.featureCount).toBe(1);
    expect(result.skipped).toBe(1);
  });

  it('handles MultiPolygon footprints', () => {
    const multi: Feature<MultiPolygon> = {
      type: 'Feature',
      properties: {},
      geometry: {
        type: 'MultiPolygon',
        coordinates: [building(1).geometry.coordinates, building(2).geometry.coordinates],
      },
    };

    const result = writeDxf(collection(multi));

    expect(result.featureCount).toBe(1);
    expect(result.dxf.match(/LWPOLYLINE/g)?.length).toBe(2);
  });
});

describe('buildExport → Shapefile', () => {
  it('produces a zip archive containing the four shapefile members', async () => {
    const result = await buildExport({ format: 'shp', collection: sample, fileName: 'vaughan' });
    const bytes = new Uint8Array(await result.blob.arrayBuffer());
    const text = new TextDecoder('latin1').decode(bytes);

    expect(result.fileName).toBe('vaughan.zip');
    // Local file header signature.
    expect(bytes[0]).toBe(0x50);
    expect(bytes[1]).toBe(0x4b);
    for (const member of ['vaughan.shp', 'vaughan.shx', 'vaughan.dbf', 'vaughan.prj']) {
      expect(text).toContain(member);
    }
  });

  it('always reports the column renames the dBase table forced', async () => {
    const result = await buildExport({ format: 'shp', collection: sample, fileName: 'v' });
    const renamed = result.renames.map((r) => r.source);

    expect(renamed).toContain('Shape.STArea()');
    expect(renamed).toContain('Shape.STLength()');
  });

  it('gives the two shape measurements distinct columns', async () => {
    const result = await buildExport({ format: 'shp', collection: sample, fileName: 'v' });
    const aliases = result.renames.filter((r) => r.source.startsWith('Shape.')).map((r) => r.alias);

    expect(new Set(aliases).size).toBe(2);
  });

  it('drops non-polygon features so the archive holds exactly one shapefile', async () => {
    const withPoint = {
      type: 'Feature',
      properties: { BUILDINGID: 5 },
      geometry: { type: 'Point', coordinates: [-79.5, 43.8] },
    } as unknown as Feature<Polygon>;

    const result = await buildExport({
      format: 'shp',
      collection: collection(building(1), withPoint),
      fileName: 'v',
    });

    expect(result.featureCount).toBe(1);
    expect(result.skipped).toBe(1);
  });
});

describe('geometry helpers', () => {
  it('opens a GeoJSON ring by dropping the repeated closing vertex', () => {
    const ring = [
      [0, 0],
      [1, 0],
      [1, 1],
      [0, 0],
    ] as const;

    expect(openRing(ring)).toHaveLength(3);
  });

  it('leaves an already-open ring alone', () => {
    const ring = [
      [0, 0],
      [1, 0],
      [1, 1],
    ] as const;

    expect(openRing(ring)).toHaveLength(3);
  });

  it('separates the outline from its holes', () => {
    const [set] = toRingSets(withCourtyard.geometry, createProjector(UTM17N));

    expect(set?.outer.length).toBe(5);
    expect(set?.holes).toHaveLength(1);
  });
});
