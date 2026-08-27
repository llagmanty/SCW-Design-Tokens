import type { FootprintCollection } from '../data/arcgis.types';
import {
  deriveAttributeSchema,
  applyAttributeSchema,
  type AttributeSchema,
} from './attribute-schema';
import { exportFormatInfo, type ExportFormat, type ExportProgress } from './export.types';
import { writeGeoJson } from './writers/geojson.writer';
import { pickNameField, writeKml } from './writers/kml.writer';
import { writeDxf } from './writers/dxf.writer';
import { writeShapefile } from './writers/shapefile.writer';
import { UTM17N, type PlanarCrs } from './writers/projection';

/**
 * Format-dispatching core of the export pipeline.
 *
 * Framework-free and DOM-free so it can run inside a Web Worker — which is
 * where it does run, because projecting and serialising tens of thousands of
 * polygons blocks whatever thread it executes on for seconds at a time.
 *
 * The in-memory `FeatureCollection` is the pivot: every format is produced from
 * it, so a user can export the same selection four ways without refetching.
 */

/** What the caller asks for. */
export interface BuildExportRequest {
  readonly format: ExportFormat;
  readonly collection: FootprintCollection;
  /** Base file name, without extension. */
  readonly fileName: string;
  /**
   * Rewrite attributes onto dBase-safe names for every format, not only
   * shapefile, so a set of exports shares one column vocabulary.
   */
  readonly harmoniseFieldNames?: boolean;
  /** Planar CRS for DXF. Defaults to NAD83 / UTM 17N. */
  readonly crs?: PlanarCrs;
  readonly onProgress?: (progress: ExportProgress) => void;
}

/** A serialised export, before it is handed to the browser. */
export interface BuiltExport {
  readonly format: ExportFormat;
  readonly fileName: string;
  readonly mimeType: string;
  readonly blob: Blob;
  readonly featureCount: number;
  readonly skipped: number;
  readonly renames: readonly { readonly source: string; readonly alias: string }[];
}

/** Serialises a collection into the requested format. */
export async function buildExport(request: BuildExportRequest): Promise<BuiltExport> {
  const { format, collection, onProgress } = request;
  const info = exportFormatInfo(format);
  const report = (phase: ExportProgress['phase'], ratio: number | null) =>
    onProgress?.({ format, phase, ratio });

  report('preparing', 0);

  // The shapefile always needs the dBase-safe schema; other formats only adopt
  // it when the caller asks for one vocabulary across a set of exports.
  const needsSchema = format === 'shp' || request.harmoniseFieldNames === true;
  const schema: AttributeSchema | null = needsSchema ? deriveAttributeSchema(collection) : null;

  const fileName = `${request.fileName}.${info.extension}`;
  const renames = schema?.renames.map(({ source, alias }) => ({ source, alias })) ?? [];

  switch (format) {
    case 'geojson': {
      report('serialising', null);
      const payload = schema ? applyAttributeSchema(collection, schema) : collection;
      const blob = new Blob([writeGeoJson(payload)], { type: info.mimeType });
      report('done', 1);
      return {
        format,
        fileName,
        mimeType: info.mimeType,
        blob,
        featureCount: payload.features.length,
        skipped: 0,
        renames,
      };
    }

    case 'kml': {
      report('serialising', null);
      const payload = schema ? applyAttributeSchema(collection, schema) : collection;
      const fields = Object.keys(payload.features[0]?.properties ?? {});
      const kml = writeKml(payload, {
        documentName: request.fileName,
        nameField: pickNameField(fields),
      });
      const blob = new Blob([kml], { type: info.mimeType });
      report('done', 1);
      return {
        format,
        fileName,
        mimeType: info.mimeType,
        blob,
        featureCount: payload.features.length,
        skipped: 0,
        renames,
      };
    }

    case 'dxf': {
      report('projecting', 0);
      const result = writeDxf(collection, {
        crs: request.crs ?? UTM17N,
        onProgress: (ratio) => report('projecting', ratio),
      });
      report('serialising', null);
      const blob = new Blob([result.dxf], { type: info.mimeType });
      report('done', 1);
      return {
        format,
        fileName,
        mimeType: info.mimeType,
        blob,
        featureCount: result.featureCount,
        skipped: result.skipped,
        renames,
      };
    }

    case 'shp': {
      report('serialising', null);
      const result = await writeShapefile(collection, {
        fileName: request.fileName,
        schema: schema!,
      });
      report('compressing', null);
      report('done', 1);
      return {
        format,
        fileName,
        mimeType: info.mimeType,
        blob: result.blob,
        featureCount: result.featureCount,
        skipped: result.skipped,
        renames,
      };
    }
  }
}

/**
 * Builds a descriptive file name for an export.
 *
 * Encodes the municipality, what was selected and the date, so a folder of
 * downloads stays legible: `vaughan-buildings-selection-2026-08-27`.
 */
export function buildFileName(
  municipality: string,
  scope: 'all' | 'selection',
  date: Date,
): string {
  const slug = municipality
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
  const stamp = date.toISOString().slice(0, 10);
  return `${slug || 'buildings'}-buildings-${scope}-${stamp}`;
}
