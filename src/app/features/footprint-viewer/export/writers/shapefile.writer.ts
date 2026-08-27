import type { FootprintCollection } from '../../data/arcgis.types';
import { applyAttributeSchema, type AttributeSchema } from '../attribute-schema';
import { hasDrawableGeometry } from './geometry';
import { installWorkerDomShim } from './worker-dom-shim';

/**
 * Serialises footprints to a zipped Esri Shapefile.
 *
 * ## What a shapefile is
 *
 * Not one file but a set: `.shp` holds the geometry, `.shx` indexes it, `.dbf`
 * carries the attribute table as a dBase III record set, and `.prj` names the
 * coordinate system in Esri WKT. All four are zipped so the browser can hand
 * over a single download.
 *
 * ## The attribute table
 *
 * The `.dbf` header allocates a fixed slot per column name, and the writer this
 * app uses truncates names to eight characters without warning. On York
 * Region's schema that silently merges `Shape.STArea()` and `Shape.STLength()`
 * into one column. The schema is therefore derived and applied *before* the
 * writer sees the data — see `attribute-schema.ts`. This function requires the
 * caller to pass that schema rather than deriving it, so the same column names
 * can be reported in the UI and reused across formats.
 *
 * Geometry stays in WGS 84: unlike DXF, a shapefile carries its CRS in the
 * `.prj` sidecar, so GIS software reprojects on the fly and no transformation
 * is needed here. The writer's default `.prj` is WGS 84 GEOGCS, which matches.
 *
 * Only polygon features are passed in. The writer emits one archive per
 * geometry type present and concatenates them into a single `Blob`, which for a
 * mixed collection yields several zip archives glued end to end — a file most
 * tools will not open. Filtering to polygons keeps the output to exactly one
 * valid archive.
 *
 * ## Why the library is imported lazily
 *
 * `@crmackey/shp-write` crashes on import inside a Web Worker — its bundle
 * inlines a FileSaver.js copy that dereferences `document` at evaluation time.
 * The import is therefore deferred until after `installWorkerDomShim()` has put
 * a stand-in in place; a static import would be hoisted above the shim and
 * still take the worker down. See `worker-dom-shim.ts`.
 */

export interface ShapefileOptions {
  /** Base name for the members inside the archive. */
  readonly fileName: string;
  /** Column mapping, from {@link deriveAttributeSchema}. */
  readonly schema: AttributeSchema;
}

export interface ShapefileResult {
  readonly blob: Blob;
  readonly featureCount: number;
  /** Features dropped for having no polygon geometry. */
  readonly skipped: number;
}

export async function writeShapefile(
  collection: FootprintCollection,
  options: ShapefileOptions,
): Promise<ShapefileResult> {
  // A shapefile's geometry type is fixed for the whole file, so anything that
  // is not a polygon cannot be written into a polygon shapefile at all.
  const drawable = collection.features.filter(hasDrawableGeometry);
  const skipped = collection.features.length - drawable.length;

  const aliased = applyAttributeSchema(
    { type: 'FeatureCollection', features: drawable },
    options.schema,
  );

  installWorkerDomShim();
  const shpWrite = await import('@crmackey/shp-write');

  const blob = await shpWrite.zip<Blob>(aliased, {
    name: options.fileName,
    types: { polygon: options.fileName },
  });

  return { blob, featureCount: drawable.length, skipped };
}
