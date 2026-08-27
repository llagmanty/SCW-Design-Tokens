import type { FootprintCollection } from '../data/arcgis.types';
import type { ExportFormat, ExportProgress } from './export.types';

/**
 * Message contract between the UI thread and the export worker.
 *
 * Kept in its own module so both sides import the same types and neither pulls
 * the other's dependencies: the worker must not reach for Angular, and the main
 * thread must not bundle the serialisation libraries.
 */

/** Sent to the worker to start an export. */
export interface ExportRequestMessage {
  readonly kind: 'export';
  /** Correlates responses with the request that caused them. */
  readonly id: number;
  readonly format: ExportFormat;
  readonly collection: FootprintCollection;
  readonly fileName: string;
  readonly harmoniseFieldNames: boolean;
}

/** Progress from an in-flight export. */
export interface ExportProgressMessage {
  readonly kind: 'progress';
  readonly id: number;
  readonly progress: ExportProgress;
}

/** A finished export. The blob transfers back by structured clone. */
export interface ExportDoneMessage {
  readonly kind: 'done';
  readonly id: number;
  readonly format: ExportFormat;
  readonly fileName: string;
  readonly mimeType: string;
  readonly blob: Blob;
  readonly featureCount: number;
  readonly skipped: number;
  readonly renames: readonly { readonly source: string; readonly alias: string }[];
}

/** A failed export. Error objects do not survive structured clone intact. */
export interface ExportErrorMessage {
  readonly kind: 'error';
  readonly id: number;
  readonly message: string;
}

export type ExportWorkerRequest = ExportRequestMessage;
export type ExportWorkerResponse = ExportProgressMessage | ExportDoneMessage | ExportErrorMessage;
