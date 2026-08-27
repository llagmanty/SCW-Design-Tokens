import { afterEach, describe, expect, it, vi } from 'vitest';
import type { Feature, Polygon } from 'geojson';

import { describeLayer, loadAllFootprints } from './arcgis-loader';
import { ArcGisError, type LoadProgress } from './arcgis.types';
import { DEFAULT_FOOTPRINT_SOURCE, type FootprintSourceConfig } from './footprint-source.config';

const source: FootprintSourceConfig = { ...DEFAULT_FOOTPRINT_SOURCE, pageSize: 2 };

function square(id: number): Feature<Polygon> {
  return {
    type: 'Feature',
    id,
    properties: { BUILDINGID: id, MUNICIPALITY: 'Vaughan' },
    geometry: {
      type: 'Polygon',
      coordinates: [
        [
          [-79.5, 43.8],
          [-79.49, 43.8],
          [-79.49, 43.81],
          [-79.5, 43.81],
          [-79.5, 43.8],
        ],
      ],
    },
  };
}

/**
 * Stands in for an ArcGIS layer: answers the metadata, count and query routes
 * from a scripted list of pages.
 */
function mockService(options: {
  pages: Array<{ ids: number[]; exceededTransferLimit?: boolean }>;
  maxRecordCount?: number;
  count?: number | null;
  onQuery?: (url: URL) => void;
}) {
  let queryCall = 0;

  return vi.fn(async (input: string | URL) => {
    const url = new URL(String(input));

    if (!url.pathname.endsWith('/query')) {
      return jsonResponse({
        name: 'Building Footprint',
        maxRecordCount: options.maxRecordCount ?? 2,
        fields: [{ name: 'BUILDINGID', type: 'esriFieldTypeInteger' }],
      });
    }

    if (url.searchParams.get('returnCountOnly') === 'true') {
      return jsonResponse(options.count === null ? {} : { count: options.count ?? 0 });
    }

    options.onQuery?.(url);
    // Pages are served in request order rather than keyed off `resultOffset`,
    // so a short page mid-sequence does not knock the mock out of step.
    const page = options.pages[queryCall++] ?? { ids: [] };

    return jsonResponse({
      type: 'FeatureCollection',
      features: page.ids.map(square),
      exceededTransferLimit: page.exceededTransferLimit ?? false,
    });
  });
}

function jsonResponse(body: unknown): Response {
  return new Response(JSON.stringify(body), {
    status: 200,
    headers: { 'Content-Type': 'application/json' },
  });
}

describe('loadAllFootprints', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('walks every page and concatenates them into one collection', async () => {
    vi.stubGlobal(
      'fetch',
      mockService({ pages: [{ ids: [1, 2] }, { ids: [3, 4] }, { ids: [5] }], count: 5 }),
    );

    const result = await loadAllFootprints(source);

    expect(result.collection.features).toHaveLength(5);
    expect(result.collection.features.map((f) => f.id)).toEqual([1, 2, 3, 4, 5]);
    expect(result.truncated).toBe(false);
    expect(result.reportedCount).toBe(5);
  });

  it('advances resultOffset by the number of records already read', async () => {
    const offsets: number[] = [];
    vi.stubGlobal(
      'fetch',
      mockService({
        pages: [{ ids: [1, 2] }, { ids: [3, 4] }, { ids: [5] }],
        onQuery: (url) => offsets.push(Number(url.searchParams.get('resultOffset'))),
      }),
    );

    await loadAllFootprints(source);

    expect(offsets).toEqual([0, 2, 4]);
  });

  it('stops on a short page — the terminal condition', async () => {
    const fetchMock = mockService({ pages: [{ ids: [1, 2] }, { ids: [3] }] });
    vi.stubGlobal('fetch', fetchMock);

    const result = await loadAllFootprints(source);

    expect(result.collection.features).toHaveLength(3);
    // metadata + count + 2 query pages
    expect(fetchMock).toHaveBeenCalledTimes(4);
  });

  it('keeps paging while exceededTransferLimit is set on a short page', async () => {
    vi.stubGlobal(
      'fetch',
      mockService({
        pages: [{ ids: [1], exceededTransferLimit: true }, { ids: [2] }],
      }),
    );

    const result = await loadAllFootprints(source);

    expect(result.collection.features).toHaveLength(2);
  });

  it("clamps the page size to the layer's maxRecordCount", async () => {
    const sizes: number[] = [];
    vi.stubGlobal(
      'fetch',
      mockService({
        pages: [{ ids: [1] }],
        maxRecordCount: 1,
        onQuery: (url) => sizes.push(Number(url.searchParams.get('resultRecordCount'))),
      }),
    );

    // The configured page size (2) exceeds what this layer will serve (1).
    const result = await loadAllFootprints(source);

    expect(sizes[0]).toBe(1);
    expect(result.capabilities.pageSize).toBe(1);
  });

  it('reports progress after each page', async () => {
    vi.stubGlobal(
      'fetch',
      mockService({ pages: [{ ids: [1, 2] }, { ids: [3, 4] }, { ids: [5] }], count: 5 }),
    );

    const progress: LoadProgress[] = [];
    await loadAllFootprints(source, { onProgress: (p) => progress.push(p) });

    expect(progress.map((p) => p.loaded)).toEqual([2, 4, 5]);
    expect(progress.map((p) => p.pages)).toEqual([1, 2, 3]);
    expect(progress.at(-1)?.total).toBe(5);
  });

  it('terminates instead of looping when the service ignores resultOffset', async () => {
    // Every page replays the same two features: without a progress guard the
    // full-page test would keep the loop running forever.
    vi.stubGlobal(
      'fetch',
      vi.fn(async (input: string | URL) => {
        const url = new URL(String(input));
        if (!url.pathname.endsWith('/query')) {
          return jsonResponse({ maxRecordCount: 2 });
        }
        if (url.searchParams.get('returnCountOnly') === 'true') {
          return jsonResponse({ count: 2 });
        }
        return jsonResponse({ type: 'FeatureCollection', features: [square(1), square(2)] });
      }),
    );

    const result = await loadAllFootprints(source);

    expect(result.collection.features).toHaveLength(2);
    expect(result.truncated).toBe(true);
  });

  it('honours the page ceiling and flags the result as truncated', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async (input: string | URL) => {
        const url = new URL(String(input));
        if (!url.pathname.endsWith('/query')) {
          return jsonResponse({ maxRecordCount: 2 });
        }
        if (url.searchParams.get('returnCountOnly') === 'true') {
          return jsonResponse({ count: 1000 });
        }
        const offset = Number(url.searchParams.get('resultOffset'));
        return jsonResponse({
          type: 'FeatureCollection',
          features: [square(offset + 1), square(offset + 2)],
        });
      }),
    );

    const result = await loadAllFootprints(source, { maxPages: 3 });

    expect(result.truncated).toBe(true);
    expect(result.collection.features).toHaveLength(6);
  });

  it('surfaces an ArcGIS error document even though it arrives with HTTP 200', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async (input: string | URL) => {
        const url = new URL(String(input));
        if (!url.pathname.endsWith('/query')) {
          return jsonResponse({ maxRecordCount: 2 });
        }
        if (url.searchParams.get('returnCountOnly') === 'true') {
          return jsonResponse({ count: 0 });
        }
        return jsonResponse({
          error: { code: 400, message: 'Invalid field: MUNICIPALITY', details: ['bad where'] },
        });
      }),
    );

    await expect(loadAllFootprints(source)).rejects.toBeInstanceOf(ArcGisError);
  });

  it('loads even when the layer refuses to describe itself', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async (input: string | URL) => {
        const url = new URL(String(input));
        if (!url.pathname.endsWith('/query')) {
          return jsonResponse({ error: { code: 500, message: 'metadata unavailable' } });
        }
        if (url.searchParams.get('returnCountOnly') === 'true') {
          return jsonResponse({ count: 1 });
        }
        return jsonResponse({ type: 'FeatureCollection', features: [square(1)] });
      }),
    );

    const result = await loadAllFootprints(source);

    expect(result.collection.features).toHaveLength(1);
    expect(result.capabilities.pageSize).toBe(source.pageSize);
  });

  it('rejects when aborted', async () => {
    vi.stubGlobal('fetch', mockService({ pages: [{ ids: [1, 2] }] }));
    const controller = new AbortController();
    controller.abort();

    await expect(loadAllFootprints(source, { signal: controller.signal })).rejects.toThrow();
  });

  it('explains a transport failure in terms an operator can act on', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => {
        throw new TypeError('Failed to fetch');
      }),
    );

    await expect(describeLayer(source)).rejects.toThrow(/CORS/);
  });
});
