import { afterEach, describe, expect, it } from 'vitest';

import { installWorkerDomShim } from './worker-dom-shim';
import { buildExport } from '../export-core';
import type { FootprintCollection } from '../../data/arcgis.types';

const collection: FootprintCollection = {
  type: 'FeatureCollection',
  features: [
    {
      type: 'Feature',
      properties: { BUILDINGID: 1, 'Shape.STArea()': 900, 'Shape.STLength()': 120 },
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
        ],
      },
    },
  ],
};

type MaybeDom = { document?: unknown };

/**
 * Removes `document` for the duration of a test and restores it afterwards.
 *
 * The suite runs under both a Node environment (no DOM) and jsdom (a real one),
 * so the worker case has to be simulated explicitly rather than inferred from
 * whichever runner happens to be executing.
 */
function withoutDocument<T>(body: () => T): T {
  const global = globalThis as MaybeDom;
  const had = 'document' in global;
  const original = global.document;
  delete global.document;

  try {
    return body();
  } finally {
    if (had) {
      global.document = original;
    } else {
      delete global.document;
    }
  }
}

describe('worker DOM shim', () => {
  afterEach(() => {
    // A stub left behind by a failed test would leak into later ones.
    const global = globalThis as MaybeDom;
    if (global.document && typeof (global.document as Element).appendChild !== 'function') {
      delete global.document;
    }
  });

  it('installs a stand-in document where none exists', () => {
    withoutDocument(() => {
      installWorkerDomShim();

      const stub = (
        globalThis as { document?: { createElementNS: (a: string, b: string) => object } }
      ).document;
      const link = stub?.createElementNS('http://www.w3.org/1999/xhtml', 'a');

      // FileSaver assigns href/download to this and tests `'download' in link`.
      expect(link).toHaveProperty('download');
      expect(link).toHaveProperty('href');
    });
  });

  it('leaves a real document alone', () => {
    const marker = { real: true } as unknown as Document;
    const global = globalThis as MaybeDom;
    const had = 'document' in global;
    const original = global.document;
    global.document = marker;

    try {
      installWorkerDomShim();
      expect(global.document).toBe(marker);
    } finally {
      if (had) {
        global.document = original;
      } else {
        delete global.document;
      }
    }
  });

  it('writes a shapefile with no DOM present — the worker case', async () => {
    // The regression: `@crmackey/shp-write` inlines a FileSaver copy that
    // dereferences `document` at module-evaluation time, so importing it in a
    // worker threw before any of the writer's own code ran.
    const result = await withoutDocument(() =>
      buildExport({ format: 'shp', collection, fileName: 'v' }),
    );

    expect(result.blob.size).toBeGreaterThan(0);
    expect(result.featureCount).toBe(1);
    // The aliasing still ran, so the two shape measurements stay distinct.
    expect(new Set(result.renames.map((r) => r.alias)).size).toBe(result.renames.length);
  });
});
