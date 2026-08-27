import { afterEach, describe, expect, it } from 'vitest';

import { installWorkerDomShim } from './worker-dom-shim';
import { buildExport } from '../export-core';
import type { FootprintCollection } from '../../data/arcgis.types';

const collection: FootprintCollection = {
  type: 'FeatureCollection',
  features: [
    {
      type: 'Feature',
      properties: { BUILDINGID: 1 },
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

describe('worker DOM shim', () => {
  afterEach(() => {
    delete (globalThis as { document?: unknown }).document;
  });

  it('installs a stand-in document where none exists', () => {
    expect((globalThis as { document?: unknown }).document).toBeUndefined();
    installWorkerDomShim();
    // Not asserted via `document` directly — the point is that the property is
    // now present and answers the one call FileSaver makes at import time.
    const stub = (globalThis as { document?: { createElementNS: Function } }).document;
    expect(stub?.createElementNS('http://www.w3.org/1999/xhtml', 'a')).toHaveProperty('download');
  });

  it('writes a shapefile with no DOM present — the worker case', async () => {
    // This is the regression: `@crmackey/shp-write` inlines a FileSaver copy
    // that dereferences `document` at module-evaluation time, so importing it
    // in a worker used to throw before any of the writer's code ran.
    expect((globalThis as { document?: unknown }).document).toBeUndefined();

    const result = await buildExport({ format: 'shp', collection, fileName: 'v' });

    expect(result.blob.size).toBeGreaterThan(0);
    expect(result.featureCount).toBe(1);
  });
});
