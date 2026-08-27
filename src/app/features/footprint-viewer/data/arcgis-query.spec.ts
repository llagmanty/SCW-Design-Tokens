import { describe, expect, it } from 'vitest';

import {
  buildCountUrl,
  buildLayerInfoUrl,
  buildQueryParams,
  buildQueryUrl,
  buildWhereClause,
  escapeSqlLiteral,
  readTransferLimitFlag,
  resolveCapabilities,
  shouldRequestNextPage,
  trimLayerUrl,
} from './arcgis-query';
import { DEFAULT_FOOTPRINT_SOURCE, type FootprintSourceConfig } from './footprint-source.config';

const source: FootprintSourceConfig = DEFAULT_FOOTPRINT_SOURCE;

describe('buildWhereClause', () => {
  it('filters the regional layer down to one municipality', () => {
    expect(buildWhereClause(source)).toBe("MUNICIPALITY = 'Vaughan'");
  });

  it('selects everything when the layer is already municipality-scoped', () => {
    expect(buildWhereClause({ ...source, municipalityField: null })).toBe('1=1');
  });

  it('ANDs an extra predicate onto the municipality filter', () => {
    const where = buildWhereClause({ ...source, extraWhere: "STATUS <> 'Deleted'" });
    expect(where).toBe("MUNICIPALITY = 'Vaughan' AND (STATUS <> 'Deleted')");
  });

  it('ignores a blank extra predicate', () => {
    expect(buildWhereClause({ ...source, extraWhere: '   ' })).toBe("MUNICIPALITY = 'Vaughan'");
  });

  it('escapes quotes so a municipality name cannot break out of the literal', () => {
    const where = buildWhereClause({ ...source, municipality: "King's Vale" });
    expect(where).toBe("MUNICIPALITY = 'King''s Vale'");
  });
});

describe('escapeSqlLiteral', () => {
  it('doubles every single quote', () => {
    expect(escapeSqlLiteral("a'b'c")).toBe("a''b''c");
  });
});

describe('buildQueryParams', () => {
  const params = buildQueryParams(source, { offset: 4000, pageSize: 2000 });

  it('requests native GeoJSON so no Esri-JSON translation is needed', () => {
    expect(params.get('f')).toBe('geojson');
  });

  it('requests WGS 84, which is what the map and KML expect', () => {
    expect(params.get('outSR')).toBe('4326');
  });

  it('keeps every attribute, because exports carry them through', () => {
    expect(params.get('outFields')).toBe('*');
  });

  it('carries the paging window', () => {
    expect(params.get('resultOffset')).toBe('4000');
    expect(params.get('resultRecordCount')).toBe('2000');
  });

  it('asks for full-precision geometry rather than generalised outlines', () => {
    expect(params.get('geometryPrecision')).toBe('7');
    expect(params.get('returnGeometry')).toBe('true');
  });
});

describe('URL builders', () => {
  it('appends /query to the layer URL', () => {
    expect(buildQueryUrl(source, { offset: 0, pageSize: 10 })).toContain(
      `${source.layerUrl}/query?`,
    );
  });

  it('builds a count-only query', () => {
    const url = buildCountUrl(source);
    expect(url).toContain('returnCountOnly=true');
    expect(url).toContain('f=json');
  });

  it('builds the layer metadata URL', () => {
    expect(buildLayerInfoUrl('https://example.com/FeatureServer/0')).toBe(
      'https://example.com/FeatureServer/0?f=json',
    );
  });

  it.each([
    ['https://example.com/FeatureServer/0/', 'https://example.com/FeatureServer/0'],
    ['https://example.com/FeatureServer/0/query', 'https://example.com/FeatureServer/0'],
    ['https://example.com/FeatureServer/0', 'https://example.com/FeatureServer/0'],
  ])('normalises %s', (input, expected) => {
    expect(trimLayerUrl(input)).toBe(expected);
  });
});

describe('resolveCapabilities', () => {
  it("clamps the requested page size to the layer's advertised cap", () => {
    const caps = resolveCapabilities({ ...source, pageSize: 5000 }, { maxRecordCount: 1000 });
    expect(caps.pageSize).toBe(1000);
  });

  it('keeps the requested size when it is under the cap', () => {
    const caps = resolveCapabilities({ ...source, pageSize: 500 }, { maxRecordCount: 2000 });
    expect(caps.pageSize).toBe(500);
  });

  it('falls back to the configured size when metadata is unavailable', () => {
    expect(resolveCapabilities(source, null).pageSize).toBe(source.pageSize);
  });

  it('exposes the field names the layer actually publishes', () => {
    const caps = resolveCapabilities(source, {
      name: 'Building Footprint',
      fields: [
        { name: 'BUILDINGID', type: 'esriFieldTypeInteger' },
        { name: 'MUNICIPALITY', type: 'esriFieldTypeString' },
      ],
    });
    expect(caps.fields).toEqual(['BUILDINGID', 'MUNICIPALITY']);
    expect(caps.layerName).toBe('Building Footprint');
  });

  it('prefers advancedQueryCapabilities for the pagination flag', () => {
    const caps = resolveCapabilities(source, {
      supportsPagination: true,
      advancedQueryCapabilities: { supportsPagination: false },
    });
    expect(caps.supportsPagination).toBe(false);
  });
});

describe('readTransferLimitFlag', () => {
  it('reads the top-level flag', () => {
    expect(readTransferLimitFlag({ exceededTransferLimit: true })).toBe(true);
  });

  it('reads the flag nested under properties', () => {
    expect(readTransferLimitFlag({ properties: { exceededTransferLimit: true } })).toBe(true);
  });

  it('defaults to false when absent', () => {
    expect(readTransferLimitFlag({})).toBe(false);
  });
});

describe('shouldRequestNextPage', () => {
  it('continues while the server reports it truncated the page', () => {
    expect(shouldRequestNextPage(1200, 2000, { exceededTransferLimit: true })).toBe(true);
  });

  it('continues on a full page even without the flag', () => {
    expect(shouldRequestNextPage(2000, 2000, {})).toBe(true);
  });

  it('stops on a short page with no flag — the terminal case', () => {
    expect(shouldRequestNextPage(1437, 2000, {})).toBe(false);
  });

  it('stops on an empty page even when the flag is set', () => {
    expect(shouldRequestNextPage(0, 2000, { exceededTransferLimit: true })).toBe(false);
  });
});
