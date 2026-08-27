import type { GeoJsonProperties } from 'geojson';

import type { FootprintCollection } from '../data/arcgis.types';

/**
 * Derives a dBase-safe attribute schema from a footprint collection.
 *
 * ## Why this exists
 *
 * A shapefile stores attributes in a dBase III `.dbf` table, whose header
 * allocates a fixed 11-byte slot per column name. Long names must therefore be
 * shortened before the table is written — and the shortening cannot be left to
 * the writer.
 *
 * `@crmackey/shp-write`, the writer this app uses, truncates names to **eight**
 * characters with no diagnostic. Against York Region's schema that is actively
 * destructive:
 *
 * | Source field       | Writer's own output | Result                        |
 * | ------------------ | ------------------- | ----------------------------- |
 * | `BUILDINGID`       | `BUILDING`          | fine                          |
 * | `YEAR_COLLECTED`   | `YEAR_COL`          | fine                          |
 * | `YEAR_MODIFIED`    | `YEAR_MOD`          | fine                          |
 * | `Shape.STArea()`   | `Shape.ST`          | **collides**, and `.` is not a |
 * | `Shape.STLength()` | `Shape.ST`          | legal dBase name character    |
 *
 * Two distinct measurements land in one column and the attribute table silently
 * loses a field. Deriving the schema here — before the writer sees it — makes
 * the naming explicit, collision-free and reportable to the user.
 *
 * ## What it guarantees
 *
 * - Names are at most {@link DBF_NAME_LIMIT} characters.
 * - Names contain only `A-Z`, `0-9` and `_`, and start with a letter.
 * - Names are unique, disambiguated with a numeric suffix when truncation
 *   would otherwise collide.
 * - Each field has one column type for the whole table, decided by scanning
 *   every feature rather than the first — a field that is `null` in record one
 *   and numeric thereafter would otherwise be written as text.
 */

/**
 * Maximum column-name length.
 *
 * dBase III allows 10; `@crmackey/shp-write` truncates at 8. The stricter of
 * the two is used so names survive the writer intact.
 */
export const DBF_NAME_LIMIT = 8;

/** Column storage class in the `.dbf` table. */
export type DbfFieldType = 'number' | 'string' | 'boolean';

/** One column of the derived attribute table. */
export interface AttributeField {
  /** Property name as it appears on the GeoJSON features. */
  readonly source: string;
  /** dBase-safe, unique column name. */
  readonly alias: string;
  /** Column type, decided across every feature. */
  readonly type: DbfFieldType;
  /** True when {@link alias} differs from {@link source}. */
  readonly renamed: boolean;
}

/** The attribute table derived from a collection. */
export interface AttributeSchema {
  readonly fields: readonly AttributeField[];
  /** Renamed fields only — surfaced in the UI so the user sees the mapping. */
  readonly renames: readonly AttributeField[];
}

/**
 * Builds the schema for a collection.
 *
 * Field order follows first appearance across the features, so the exported
 * table column order matches the publisher's.
 */
export function deriveAttributeSchema(collection: FootprintCollection): AttributeSchema {
  const order: string[] = [];
  const types = new Map<string, Set<DbfFieldType>>();

  for (const feature of collection.features) {
    const properties = feature.properties ?? {};
    for (const key of Object.keys(properties)) {
      if (!types.has(key)) {
        types.set(key, new Set());
        order.push(key);
      }
      const value = properties[key];
      if (value !== null && value !== undefined) {
        types.get(key)!.add(classify(value));
      }
    }
  }

  const taken = new Set<string>();
  const fields = order.map((source) => {
    const alias = uniqueAlias(source, taken);
    taken.add(alias);
    return {
      source,
      alias,
      type: resolveType(types.get(source) ?? new Set()),
      renamed: alias !== source,
    } satisfies AttributeField;
  });

  return { fields, renames: fields.filter((field) => field.renamed) };
}

/**
 * Rewrites every feature's properties onto the schema's aliases.
 *
 * Also normalises values to the column's resolved type, because a `null` in a
 * numeric column makes the writer fall back to a 254-character text field for
 * the whole table.
 */
export function applyAttributeSchema(
  collection: FootprintCollection,
  schema: AttributeSchema,
): FootprintCollection {
  return {
    type: 'FeatureCollection',
    features: collection.features.map((feature) => ({
      ...feature,
      properties: projectProperties(feature.properties, schema),
    })),
  };
}

function projectProperties(
  properties: GeoJsonProperties,
  schema: AttributeSchema,
): GeoJsonProperties {
  const source = properties ?? {};
  const out: Record<string, string | number | boolean> = {};

  for (const field of schema.fields) {
    out[field.alias] = coerce(source[field.source], field.type);
  }
  return out;
}

/** Normalises one value to its column's type, filling gaps with a neutral default. */
function coerce(value: unknown, type: DbfFieldType): string | number | boolean {
  if (value === null || value === undefined) {
    return type === 'number' ? 0 : type === 'boolean' ? false : '';
  }
  switch (type) {
    case 'number': {
      const numeric = typeof value === 'number' ? value : Number(value);
      return Number.isFinite(numeric) ? numeric : 0;
    }
    case 'boolean':
      return Boolean(value);
    default:
      return typeof value === 'string' ? value : String(value);
  }
}

function classify(value: unknown): DbfFieldType {
  if (typeof value === 'number') {
    return Number.isFinite(value) ? 'number' : 'string';
  }
  if (typeof value === 'boolean') {
    return 'boolean';
  }
  return 'string';
}

/**
 * Picks one column type from every type observed for a field.
 *
 * A field seen as more than one type — or never seen with a value at all —
 * falls back to text, the only representation that can hold every case without
 * losing information.
 */
function resolveType(observed: ReadonlySet<DbfFieldType>): DbfFieldType {
  if (observed.size === 1) {
    return [...observed][0]!;
  }
  return 'string';
}

/**
 * Produces a dBase-safe name that no earlier field has taken.
 *
 * On collision the tail of the name is replaced by a counter — `SHAPE_ST` and
 * `SHAPE_S_2` would exceed the limit, so it becomes `SHAPE__2` — which keeps
 * every column addressable and within the header's byte budget.
 */
export function uniqueAlias(source: string, taken: ReadonlySet<string>): string {
  const base = sanitizeName(source);
  if (!taken.has(base)) {
    return base;
  }

  for (let n = 2; n < 1000; n++) {
    const suffix = `_${n}`;
    const candidate = base.slice(0, DBF_NAME_LIMIT - suffix.length) + suffix;
    if (!taken.has(candidate)) {
      return candidate;
    }
  }
  /* c8 ignore next -- 998 collisions on one truncated stem is not reachable in practice */
  throw new Error(`Could not derive a unique dBase column name for "${source}".`);
}

/**
 * Reduces a GeoJSON property name to a legal dBase column name.
 *
 * Upper-cased (dBase names are case-insensitive and conventionally upper),
 * non-alphanumerics folded to `_`, runs collapsed, and clipped to the limit.
 * `Shape.STArea()` becomes `SHAPE_ST`, `Shape.STLength()` likewise — which is
 * exactly the collision {@link uniqueAlias} then resolves.
 */
export function sanitizeName(source: string): string {
  const cleaned = source
    .toUpperCase()
    .replace(/[^A-Z0-9]+/g, '_')
    .replace(/_+/g, '_')
    .replace(/^_+|_+$/g, '');

  const named = cleaned.length > 0 ? cleaned : 'FIELD';
  // dBase requires a letter first; a name starting with a digit gets prefixed.
  const legal = /^[A-Z]/.test(named) ? named : `F_${named}`;

  return legal.slice(0, DBF_NAME_LIMIT).replace(/_+$/, '') || 'FIELD';
}
