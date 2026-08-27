/** Formats the viewer can serialise a selection into. */
export type ExportFormat = 'geojson' | 'kml' | 'shp' | 'dxf';

/** User-facing description of an export format. */
export interface ExportFormatInfo {
  readonly id: ExportFormat;
  readonly label: string;
  readonly extension: string;
  readonly mimeType: string;
  /** Who typically asks for this format. */
  readonly audience: string;
  /** One-line note about what the conversion does to the data. */
  readonly note: string;
  /** True when the writer reprojects out of WGS 84. */
  readonly reprojects: boolean;
}

/**
 * The export matrix.
 *
 * Each entry pairs a format with the discipline that consumes it and the one
 * transformation that materially changes the data on the way out.
 */
export const EXPORT_FORMATS: readonly ExportFormatInfo[] = [
  {
    id: 'geojson',
    label: 'GeoJSON',
    extension: 'geojson',
    mimeType: 'application/geo+json',
    audience: 'Web developers, data scientists',
    note: 'Native web format, WGS 84. Attributes pass through unchanged.',
    reprojects: false,
  },
  {
    id: 'shp',
    label: 'Esri Shapefile',
    extension: 'zip',
    mimeType: 'application/zip',
    audience: 'GIS analysts, cartographers',
    note: 'Zipped .shp/.shx/.dbf/.prj. Column names shortened to 8 characters.',
    reprojects: false,
  },
  {
    id: 'dxf',
    label: 'AutoCAD DXF',
    extension: 'dxf',
    mimeType: 'application/dxf',
    audience: 'Civil engineers, architects',
    note: 'Projected to NAD83 / UTM 17N metres. Polylines on layer BLDG_FOOTPRINTS.',
    reprojects: true,
  },
  {
    id: 'kml',
    label: 'Keyhole Markup (KML)',
    extension: 'kml',
    mimeType: 'application/vnd.google-earth.kml+xml',
    audience: 'Urban planners, public stakeholders',
    note: 'WGS 84 for Google Earth. Attributes travel as <ExtendedData>.',
    reprojects: false,
  },
] as const;

/** Looks up a format descriptor. */
export function exportFormatInfo(format: ExportFormat): ExportFormatInfo {
  const info = EXPORT_FORMATS.find((entry) => entry.id === format);
  if (!info) {
    throw new Error(`Unknown export format: ${format}`);
  }
  return info;
}

/** Options accepted by every writer. */
export interface ExportOptions {
  /** Base file name, without extension. */
  readonly fileName: string;
  /**
   * Rewrite attributes onto dBase-safe column names for every format, not just
   * shapefile, so a set of exports shares one schema.
   */
  readonly harmoniseFieldNames?: boolean;
}

/** A finished export, ready to hand to the browser. */
export interface ExportResult {
  readonly format: ExportFormat;
  readonly fileName: string;
  readonly mimeType: string;
  readonly blob: Blob;
  /** Features written. */
  readonly featureCount: number;
  /** Column renames applied, so the UI can show the mapping. */
  readonly renames: readonly { readonly source: string; readonly alias: string }[];
  /** Features dropped because their geometry could not be represented. */
  readonly skipped: number;
}

/** Progress from the export worker. */
export interface ExportProgress {
  readonly format: ExportFormat;
  readonly phase: 'preparing' | 'projecting' | 'serialising' | 'compressing' | 'done';
  /** 0–1 where known, otherwise `null` for an indeterminate phase. */
  readonly ratio: number | null;
}
