import { describe, expect, it } from 'vitest';
import type { Feature, Polygon } from 'geojson';

import {
  DBF_NAME_LIMIT,
  applyAttributeSchema,
  deriveAttributeSchema,
  sanitizeName,
  uniqueAlias,
} from './attribute-schema';
import type { FootprintCollection } from '../data/arcgis.types';

function feature(properties: Record<string, unknown>): Feature<Polygon> {
  return {
    type: 'Feature',
    properties,
    geometry: {
      type: 'Polygon',
      coordinates: [
        [
          [0, 0],
          [1, 0],
          [1, 1],
          [0, 0],
        ],
      ],
    },
  };
}

function collection(...properties: Array<Record<string, unknown>>): FootprintCollection {
  return { type: 'FeatureCollection', features: properties.map(feature) };
}

/** The attribute schema York Region publishes on the Building Footprint layer. */
const yorkRegionRecord = {
  BUILDINGID: 4213,
  YEAR_COLLECTED: 2011,
  YEAR_MODIFIED: 2019,
  YEAR_DELETED: null,
  STATUS: 'Unchanged',
  MUNICIPALITY: 'Vaughan',
  'Shape.STArea()': 210.5,
  'Shape.STLength()': 61.2,
};

describe('sanitizeName', () => {
  it.each([
    ['BUILDINGID', 'BUILDING'],
    ['YEAR_COLLECTED', 'YEAR_COL'],
    ['YEAR_MODIFIED', 'YEAR_MOD'],
    ['STATUS', 'STATUS'],
    ['Shape.STArea()', 'SHAPE_ST'],
  ])('reduces %s to %s', (source, expected) => {
    expect(sanitizeName(source)).toBe(expected);
  });

  it('never exceeds the column-name limit', () => {
    expect(sanitizeName('AN_EXTREMELY_LONG_FIELD_NAME').length).toBeLessThanOrEqual(DBF_NAME_LIMIT);
  });

  it('strips characters dBase does not allow in a column name', () => {
    expect(sanitizeName('Shape.STArea()')).toMatch(/^[A-Z][A-Z0-9_]*$/);
  });

  it('prefixes a name that would start with a digit', () => {
    expect(sanitizeName('2019_AREA')).toBe('F_2019_A');
  });

  it('falls back to a placeholder for a name with nothing usable in it', () => {
    expect(sanitizeName('()...()')).toBe('FIELD');
  });

  it('does not leave a trailing underscore after truncation', () => {
    expect(sanitizeName('ABCDEFG_HIJK')).toBe('ABCDEFG');
  });
});

describe('uniqueAlias', () => {
  it('returns the sanitized name when it is free', () => {
    expect(uniqueAlias('STATUS', new Set())).toBe('STATUS');
  });

  it('disambiguates a collision without exceeding the limit', () => {
    const alias = uniqueAlias('Shape.STLength()', new Set(['SHAPE_ST']));
    expect(alias).not.toBe('SHAPE_ST');
    expect(alias.length).toBeLessThanOrEqual(DBF_NAME_LIMIT);
  });

  it('keeps disambiguating past a second collision', () => {
    const taken = new Set(['SHAPE_ST', 'SHAPE__2']);
    const alias = uniqueAlias('Shape.STPerimeter()', taken);
    expect(taken.has(alias)).toBe(false);
    expect(alias.length).toBeLessThanOrEqual(DBF_NAME_LIMIT);
  });
});

describe('deriveAttributeSchema', () => {
  it('keeps Shape.STArea() and Shape.STLength() as separate columns', () => {
    // The writer's own 8-character truncation collapses both onto `Shape.ST`,
    // silently dropping one measurement from the attribute table.
    const schema = deriveAttributeSchema(collection(yorkRegionRecord));
    const aliases = schema.fields.map((f) => f.alias);

    expect(new Set(aliases).size).toBe(aliases.length);
    expect(aliases).toHaveLength(8);
  });

  it('produces only dBase-legal column names', () => {
    const schema = deriveAttributeSchema(collection(yorkRegionRecord));
    for (const field of schema.fields) {
      expect(field.alias).toMatch(/^[A-Z][A-Z0-9_]*$/);
      expect(field.alias.length).toBeLessThanOrEqual(DBF_NAME_LIMIT);
    }
  });

  it('reports which fields were renamed so the user can be told', () => {
    const schema = deriveAttributeSchema(collection(yorkRegionRecord));
    const renamed = schema.renames.map((f) => f.source);

    expect(renamed).toContain('Shape.STArea()');
    expect(renamed).toContain('YEAR_COLLECTED');
    expect(renamed).not.toContain('STATUS');
  });

  it('preserves the publisher field order', () => {
    const schema = deriveAttributeSchema(collection(yorkRegionRecord));
    expect(schema.fields.map((f) => f.source)).toEqual(Object.keys(yorkRegionRecord));
  });

  it('types a field from every feature, not just the first', () => {
    // YEAR_DELETED is null on the first record and numeric on the second.
    // Typing off record one alone yields a text column for the whole table.
    const schema = deriveAttributeSchema(
      collection({ YEAR_DELETED: null }, { YEAR_DELETED: 2021 }),
    );
    expect(schema.fields[0]?.type).toBe('number');
  });

  it('falls back to text when a field holds more than one type', () => {
    const schema = deriveAttributeSchema(collection({ MIXED: 12 }, { MIXED: 'n/a' }));
    expect(schema.fields[0]?.type).toBe('string');
  });

  it('picks up fields that only appear on later features', () => {
    const schema = deriveAttributeSchema(collection({ A: 1 }, { A: 2, B: 'x' }));
    expect(schema.fields.map((f) => f.source)).toEqual(['A', 'B']);
  });

  it('handles a collection with no features', () => {
    expect(deriveAttributeSchema(collection()).fields).toEqual([]);
  });
});

describe('applyAttributeSchema', () => {
  it('rewrites properties onto the aliased column names', () => {
    const input = collection(yorkRegionRecord);
    const schema = deriveAttributeSchema(input);
    const out = applyAttributeSchema(input, schema);
    const properties = out.features[0]!.properties!;

    expect(Object.keys(properties)).toEqual(schema.fields.map((f) => f.alias));
    expect(properties['BUILDING']).toBe(4213);
    expect(properties['STATUS']).toBe('Unchanged');
  });

  it('keeps both shape measurements distinguishable after aliasing', () => {
    const input = collection(yorkRegionRecord);
    const schema = deriveAttributeSchema(input);
    const properties = applyAttributeSchema(input, schema).features[0]!.properties!;

    const values = schema.fields
      .filter((f) => f.source.startsWith('Shape.'))
      .map((f) => properties[f.alias]);

    expect(values).toEqual([210.5, 61.2]);
  });

  it('fills a null numeric with 0 rather than letting the column become text', () => {
    const input = collection({ YEAR_DELETED: null }, { YEAR_DELETED: 2021 });
    const schema = deriveAttributeSchema(input);
    const out = applyAttributeSchema(input, schema);

    expect(out.features[0]!.properties!['YEAR_DEL']).toBe(0);
    expect(out.features[1]!.properties!['YEAR_DEL']).toBe(2021);
  });

  it('fills a missing string with an empty value', () => {
    const input = collection({ STATUS: 'Unchanged' }, {});
    const schema = deriveAttributeSchema(input);
    const out = applyAttributeSchema(input, schema);

    expect(out.features[1]!.properties!['STATUS']).toBe('');
  });

  it('leaves geometry untouched', () => {
    const input = collection(yorkRegionRecord);
    const out = applyAttributeSchema(input, deriveAttributeSchema(input));

    expect(out.features[0]!.geometry).toEqual(input.features[0]!.geometry);
  });
});
