/**
 * Ambient types for `@crmackey/shp-write`.
 *
 * The package ships an `index.d.ts`, but its `package.json` "exports" map does
 * not list it, so TypeScript cannot resolve the declarations through a normal
 * import. This shim restates the parts of the API the viewer uses.
 *
 * Two options are declared that the package's own typings omit but its
 * implementation reads (`src/zip.js`):
 * - `name` — base name for the archive and its members.
 * - `wkt` — replaces the `.prj` contents; the default is WGS 84 GEOGCS.
 */
declare module '@crmackey/shp-write' {
  import type { GeoJSON } from 'geojson';

  interface GeometryTypeNames {
    point?: string;
    pointz?: string;
    multipoint?: string;
    multipointz?: string;
    polygon?: string;
    polygonz?: string;
    line?: string;
    linez?: string;
    polyline?: string;
    polylinez?: string;
  }

  interface WriterOptions {
    /** Base name for the archive and the files inside it. */
    name?: string;
    /** Per-geometry-type file names. */
    types?: GeometryTypeNames;
    /** Subfolder inside the archive. */
    folder?: string;
    /** Esri WKT written to the `.prj` sidecar. Defaults to WGS 84. */
    wkt?: string;
  }

  /**
   * Serialises a GeoJSON object to a zipped shapefile.
   *
   * Always resolves to a `Blob`, whatever the options say. A collection holding
   * more than one geometry type yields several zip archives concatenated into
   * that one Blob, so callers must pass features of a single type.
   */
  export function zip<T = Blob>(gj: GeoJSON, options?: string | WriterOptions): Promise<T>;

  /** Serialises and triggers a browser download. Requires a DOM. */
  export function download(gj: GeoJSON, options?: string | WriterOptions): Promise<boolean>;
}
