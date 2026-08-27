import type { FootprintSourceConfig } from './footprint-source.config';
import {
  buildCountUrl,
  buildLayerInfoUrl,
  buildQueryUrl,
  isMakingProgress,
  resolveCapabilities,
  shouldRequestNextPage,
} from './arcgis-query';
import {
  ArcGisError,
  type ArcGisGeoJsonResponse,
  type ArcGisLayerInfo,
  type FootprintCollection,
  type FootprintFeature,
  type LoadProgress,
  type ResolvedLayerCapabilities,
} from './arcgis.types';

/**
 * Ingestion core: reads building footprints from an ArcGIS REST feature layer.
 *
 * Framework-free on purpose. The Angular surface is a thin wrapper
 * (`ArcGisFootprintService`) so this logic can be unit-tested against a mocked
 * `fetch` without a TestBed, and reused from a Web Worker if ingestion ever
 * needs to move off the main thread too.
 *
 * ## Why a loop is unavoidable
 *
 * The layer holds far more records than a single request returns — ArcGIS caps
 * a response at the layer's `maxRecordCount`, typically 1000 or 2000 — so a
 * complete municipal extract means walking the layer with
 * `resultOffset`/`resultRecordCount` and concatenating pages.
 *
 * The loop is deliberately defensive about how real services behave:
 *
 * 1. It negotiates the page size against the layer's advertised cap, so the
 *    "a short page means we're finished" test stays exact.
 * 2. It honours `exceededTransferLimit` *and* the page-length test, because
 *    services disagree about which they send.
 * 3. It tracks feature identity across pages and stops when a page contributes
 *    nothing new — what a service that ignores `resultOffset` looks like from
 *    the client side, and otherwise an infinite loop.
 * 4. It inspects response bodies for ArcGIS error documents, which arrive with
 *    HTTP 200 and would otherwise parse as an empty page.
 */

/** Options for a full-dataset load. */
export interface LoadFootprintsOptions {
  /** Invoked after every page with cumulative progress. */
  readonly onProgress?: (progress: LoadProgress) => void;
  /** Cancels in-flight and subsequent requests. */
  readonly signal?: AbortSignal;
  /**
   * Hard ceiling on pages, so a misbehaving service cannot spin forever.
   * At a 2000-record page size the default allows 1,000,000 features.
   */
  readonly maxPages?: number;
}

/** Result of a completed load, with the provenance needed for export metadata. */
export interface LoadFootprintsResult {
  readonly collection: FootprintCollection;
  readonly capabilities: ResolvedLayerCapabilities;
  readonly source: FootprintSourceConfig;
  /** Count the service reported up front, when it supports `returnCountOnly`. */
  readonly reportedCount: number | null;
  /** True when the loop stopped before the data ran out. */
  readonly truncated: boolean;
}

export const DEFAULT_MAX_PAGES = 500;

/**
 * Fetches the layer's metadata document.
 *
 * Doubles as the viewer's "test connection" action: it is the cheapest request
 * that proves the URL is a queryable layer, and it reveals the real field names
 * the export schema will be derived from.
 */
export async function describeLayer(
  source: FootprintSourceConfig,
  signal?: AbortSignal,
): Promise<ArcGisLayerInfo> {
  const info = await fetchJson<ArcGisLayerInfo>(buildLayerInfoUrl(source.layerUrl), signal);
  if (info.error) {
    throw ArcGisError.fromBody(info.error);
  }
  return info;
}

/**
 * Asks the service how many records match the filter.
 *
 * Returns `null` rather than throwing when the layer does not support
 * `returnCountOnly` — the count only drives a determinate progress bar, so its
 * absence must not fail the load.
 */
export async function countFeatures(
  source: FootprintSourceConfig,
  signal?: AbortSignal,
): Promise<number | null> {
  try {
    const body = await fetchJson<{ count?: number }>(buildCountUrl(source), signal);
    return typeof body.count === 'number' ? body.count : null;
  } catch (error) {
    if (isAbort(error)) {
      throw error;
    }
    return null;
  }
}

/**
 * Loads every footprint matching the source's filter, one page at a time.
 *
 * Progress is reported after each page so the UI can show the count climbing;
 * the returned collection is the concatenation of all pages.
 */
export async function loadAllFootprints(
  source: FootprintSourceConfig,
  options: LoadFootprintsOptions = {},
): Promise<LoadFootprintsResult> {
  const { signal, onProgress } = options;
  const maxPages = options.maxPages ?? DEFAULT_MAX_PAGES;

  // Metadata is advisory: if the layer refuses to describe itself the load
  // still proceeds using the configured page size.
  let info: ArcGisLayerInfo | null = null;
  try {
    info = await describeLayer(source, signal);
  } catch (error) {
    if (isAbort(error)) {
      throw error;
    }
    info = null;
  }

  const capabilities = resolveCapabilities(source, info);
  const reportedCount = await countFeatures(source, signal);

  const features: FootprintFeature[] = [];
  const seen = new Set<string>();
  let offset = 0;
  let pages = 0;
  let truncated = false;

  for (;;) {
    if (signal?.aborted) {
      throw abortError();
    }
    if (pages >= maxPages) {
      truncated = true;
      break;
    }

    const response = await fetchJson<ArcGisGeoJsonResponse>(
      buildQueryUrl(source, { offset, pageSize: capabilities.pageSize }),
      signal,
    );
    if (response.error) {
      throw ArcGisError.fromBody(response.error);
    }

    const page = (response.features ?? []) as FootprintFeature[];
    pages += 1;

    let added = 0;
    for (const feature of page) {
      const key = featureKey(feature, offset + added);
      if (seen.has(key)) {
        continue;
      }
      seen.add(key);
      features.push(feature);
      added += 1;
    }

    onProgress?.({ loaded: features.length, pages, total: reportedCount });

    if (!shouldRequestNextPage(page.length, capabilities.pageSize, response)) {
      break;
    }
    if (!isMakingProgress(added)) {
      // Every feature on this page was already held: the service is replaying
      // the same window, so advancing the offset again would never terminate.
      truncated = true;
      break;
    }

    offset += page.length;
  }

  return {
    collection: { type: 'FeatureCollection', features },
    capabilities,
    source,
    reportedCount,
    truncated,
  };
}

/** Issues a GET and parses JSON, mapping transport failures to clear errors. */
async function fetchJson<T>(url: string, signal?: AbortSignal): Promise<T> {
  let response: Response;
  try {
    response = await fetch(url, { signal, headers: { Accept: 'application/json' } });
  } catch (error) {
    if (isAbort(error)) {
      throw error;
    }
    throw new Error(
      `Could not reach the feature service at ${url}. Check the layer URL, and that ` +
        'the service sends CORS headers for this origin.',
      { cause: error },
    );
  }

  if (!response.ok) {
    throw new Error(`Feature service responded ${response.status} ${response.statusText}.`);
  }
  return (await response.json()) as T;
}

/**
 * Stable identity for a feature across pages.
 *
 * GeoJSON from ArcGIS carries the OBJECTID as `id`; `BUILDINGID` is the
 * publisher's own key. The positional fallback keeps distinct features apart on
 * a layer that exposes neither.
 */
function featureKey(feature: FootprintFeature, position: number): string {
  const id = feature.id ?? feature.properties?.['OBJECTID'] ?? feature.properties?.['BUILDINGID'];
  return id === undefined || id === null ? `@${position}` : String(id);
}

function isAbort(error: unknown): boolean {
  return (
    (typeof DOMException !== 'undefined' &&
      error instanceof DOMException &&
      error.name === 'AbortError') ||
    (error instanceof Error && error.name === 'AbortError')
  );
}

function abortError(): Error {
  const error = new Error('Footprint load aborted.');
  error.name = 'AbortError';
  return error;
}
