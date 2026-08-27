/// <reference lib="webworker" />

import { buildExport } from './export-core';
import type { ExportWorkerRequest, ExportWorkerResponse } from './export.messages';

/**
 * Export worker.
 *
 * ## Why the work happens here
 *
 * Serialising a municipal extract means iterating tens of thousands of
 * multi-vertex polygons, running a trigonometric projection per vertex for DXF,
 * writing binary DataViews for the shapefile, and DEFLATE-compressing the
 * result. On the main thread that blocks rendering and input for seconds: the
 * map freezes, the spinner meant to reassure the user stops animating, and the
 * page looks crashed at exactly the moment it is working hardest.
 *
 * Running it in a worker keeps the map interactive and lets the UI animate real
 * progress while the export runs. The finished `Blob` returns by structured
 * clone; only the main thread can trigger the download, since a worker has no
 * access to the DOM.
 */

addEventListener('message', (event: MessageEvent<ExportWorkerRequest>) => {
  const request = event.data;
  if (request?.kind !== 'export') {
    return;
  }

  void run(request);
});

async function run(request: ExportWorkerRequest): Promise<void> {
  try {
    const built = await buildExport({
      format: request.format,
      collection: request.collection,
      fileName: request.fileName,
      harmoniseFieldNames: request.harmoniseFieldNames,
      onProgress: (progress) => post({ kind: 'progress', id: request.id, progress }),
    });

    post({
      kind: 'done',
      id: request.id,
      format: built.format,
      fileName: built.fileName,
      mimeType: built.mimeType,
      blob: built.blob,
      featureCount: built.featureCount,
      skipped: built.skipped,
      renames: built.renames,
    });
  } catch (error) {
    // Error instances lose their prototype through structured clone, so the
    // message is extracted here where the original is still intact.
    post({
      kind: 'error',
      id: request.id,
      message: error instanceof Error ? error.message : String(error),
    });
  }
}

function post(message: ExportWorkerResponse): void {
  postMessage(message);
}
