import { Injectable, OnDestroy, signal } from '@angular/core';

import type { FootprintCollection } from '../data/arcgis.types';
import { buildExport } from './export-core';
import type {
  ExportDoneMessage,
  ExportWorkerRequest,
  ExportWorkerResponse,
} from './export.messages';
import {
  exportFormatInfo,
  type ExportFormat,
  type ExportProgress,
  type ExportResult,
} from './export.types';

/** A single export job the UI can render. */
export interface ExportJob {
  readonly id: number;
  readonly format: ExportFormat;
  readonly progress: ExportProgress | null;
}

/**
 * Runs exports off the main thread and hands the result to the browser.
 *
 * The worker does the serialising; this service owns the plumbing around it:
 * correlating replies with requests, exposing progress as a signal the template
 * can bind, and triggering the download — which only the main thread can do,
 * because a worker has no DOM.
 *
 * If the worker cannot be constructed (an environment without module-worker
 * support, or a bundler that did not emit it), the service falls back to
 * serialising inline. That blocks the UI for the duration, so it is a
 * last resort rather than a design choice — but a frozen tab that produces the
 * file beats an export button that does nothing.
 */
@Injectable({ providedIn: 'root' })
export class FootprintExportService implements OnDestroy {
  /** Exports currently in flight, keyed for the UI by insertion order. */
  readonly jobs = signal<readonly ExportJob[]>([]);

  /** True while at least one export is running. */
  readonly busy = signal(false);

  private worker: Worker | null = null;
  private workerFailed = false;
  private nextId = 1;
  private readonly pending = new Map<
    number,
    { resolve: (result: ExportResult) => void; reject: (error: Error) => void }
  >();

  /**
   * Serialises a collection and downloads it.
   *
   * Resolves once the file has been handed to the browser.
   */
  async exportAndDownload(
    collection: FootprintCollection,
    format: ExportFormat,
    fileName: string,
    options: { harmoniseFieldNames?: boolean } = {},
  ): Promise<ExportResult> {
    const result = await this.export(collection, format, fileName, options);
    downloadBlob(result.blob, result.fileName);
    return result;
  }

  /** Serialises a collection without downloading it. */
  async export(
    collection: FootprintCollection,
    format: ExportFormat,
    fileName: string,
    options: { harmoniseFieldNames?: boolean } = {},
  ): Promise<ExportResult> {
    if (collection.features.length === 0) {
      throw new Error('Nothing to export — no building footprints are selected.');
    }

    const id = this.nextId++;
    this.trackJob({ id, format, progress: null });

    try {
      const worker = this.ensureWorker();
      return worker
        ? await this.exportInWorker(worker, { id, format, collection, fileName, options })
        : await this.exportInline({ id, format, collection, fileName, options });
    } finally {
      this.releaseJob(id);
    }
  }

  ngOnDestroy(): void {
    this.worker?.terminate();
    this.worker = null;
    for (const { reject } of this.pending.values()) {
      reject(new Error('Export cancelled — the viewer was torn down.'));
    }
    this.pending.clear();
  }

  private exportInWorker(
    worker: Worker,
    job: {
      id: number;
      format: ExportFormat;
      collection: FootprintCollection;
      fileName: string;
      options: { harmoniseFieldNames?: boolean };
    },
  ): Promise<ExportResult> {
    const request: ExportWorkerRequest = {
      kind: 'export',
      id: job.id,
      format: job.format,
      collection: job.collection,
      fileName: job.fileName,
      harmoniseFieldNames: job.options.harmoniseFieldNames ?? false,
    };

    return new Promise<ExportResult>((resolve, reject) => {
      this.pending.set(job.id, { resolve, reject });
      worker.postMessage(request);
    });
  }

  /** Main-thread fallback used only when no worker could be started. */
  private async exportInline(job: {
    id: number;
    format: ExportFormat;
    collection: FootprintCollection;
    fileName: string;
    options: { harmoniseFieldNames?: boolean };
  }): Promise<ExportResult> {
    const built = await buildExport({
      format: job.format,
      collection: job.collection,
      fileName: job.fileName,
      harmoniseFieldNames: job.options.harmoniseFieldNames,
      onProgress: (progress) => this.updateProgress(job.id, progress),
    });

    return {
      format: built.format,
      fileName: built.fileName,
      mimeType: built.mimeType,
      blob: built.blob,
      featureCount: built.featureCount,
      skipped: built.skipped,
      renames: built.renames,
    };
  }

  /**
   * Lazily constructs the worker.
   *
   * The `new Worker(new URL(...), { type: 'module' })` form is what lets the
   * bundler find and emit the worker chunk; it must stay written out literally.
   */
  private ensureWorker(): Worker | null {
    if (this.worker || this.workerFailed) {
      return this.worker;
    }
    if (typeof Worker === 'undefined') {
      this.workerFailed = true;
      return null;
    }

    try {
      const worker = new Worker(new URL('./export.worker', import.meta.url), { type: 'module' });
      worker.addEventListener('message', (event: MessageEvent<ExportWorkerResponse>) =>
        this.onWorkerMessage(event.data),
      );
      worker.addEventListener('error', (event) => this.onWorkerError(event));
      this.worker = worker;
      return worker;
    } catch {
      this.workerFailed = true;
      return null;
    }
  }

  private onWorkerMessage(message: ExportWorkerResponse): void {
    if (message.kind === 'progress') {
      this.updateProgress(message.id, message.progress);
      return;
    }

    const entry = this.pending.get(message.id);
    if (!entry) {
      return;
    }
    this.pending.delete(message.id);

    if (message.kind === 'error') {
      entry.reject(new Error(message.message));
      return;
    }
    entry.resolve(toResult(message));
  }

  /** A worker-level error kills every in-flight job, so all pending promises reject. */
  private onWorkerError(event: ErrorEvent): void {
    const error = new Error(event.message || 'The export worker failed.');
    for (const { reject } of this.pending.values()) {
      reject(error);
    }
    this.pending.clear();
    this.worker?.terminate();
    this.worker = null;
    // Later exports fall back to the main thread rather than failing outright.
    this.workerFailed = true;
  }

  private trackJob(job: ExportJob): void {
    this.jobs.update((jobs) => [...jobs, job]);
    this.busy.set(true);
  }

  private releaseJob(id: number): void {
    this.jobs.update((jobs) => jobs.filter((job) => job.id !== id));
    this.busy.set(this.jobs().length > 0);
  }

  private updateProgress(id: number, progress: ExportProgress): void {
    this.jobs.update((jobs) => jobs.map((job) => (job.id === id ? { ...job, progress } : job)));
  }
}

function toResult(message: ExportDoneMessage): ExportResult {
  return {
    format: message.format,
    fileName: message.fileName,
    mimeType: message.mimeType ?? exportFormatInfo(message.format).mimeType,
    blob: message.blob,
    featureCount: message.featureCount,
    skipped: message.skipped,
    renames: message.renames,
  };
}

/**
 * Hands a blob to the browser as a download.
 *
 * The object URL is revoked on the next task rather than immediately: Safari
 * and Firefox read the URL asynchronously after the synthetic click, and
 * revoking in the same tick cancels the download.
 */
export function downloadBlob(blob: Blob, fileName: string): void {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = fileName;
  anchor.rel = 'noopener';
  anchor.style.display = 'none';

  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();

  setTimeout(() => URL.revokeObjectURL(url), 0);
}
