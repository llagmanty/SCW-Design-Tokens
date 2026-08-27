import type { FootprintSourceConfig } from './footprint-source.config';
import { WGS84_WKID } from './footprint-source.config';
import type {
  ArcGisGeoJsonResponse,
  ArcGisLayerInfo,
  ResolvedLayerCapabilities,
} from './arcgis.types';

/**
 * Pure helpers for talking to an ArcGIS REST feature layer.
 *
 * Everything here is a plain function over plain data so the request shape and
 * the pagination termination rules can be unit-tested without a network.
 */

/** Escapes a string literal for an ArcGIS `where` clause (SQL-92 quoting). */
export function escapeSqlLiteral(value: string): string {
  return value.replace(/'/g, "''");
}

/**
 * Builds the server-side filter that reduces the regional layer to one
 * municipality.
 *
 * Filtering here rather than in the browser is what keeps the download to
 * Vaughan's share of the ~373k regional polygons.
 */
export function buildWhereClause(config: FootprintSourceConfig): string {
  const clauses: string[] = [];

  if (config.municipalityField) {
    clauses.push(`${config.municipalityField} = '${escapeSqlLiteral(config.municipality)}'`);
  }
  if (config.extraWhere?.trim()) {
    clauses.push(`(${config.extraWhere.trim()})`);
  }

  // `1=1` selects every record — the ArcGIS idiom for "no filter".
  return clauses.length > 0 ? clauses.join(' AND ') : '1=1';
}

/** Parameters for a single page request. */
export interface PageRequest {
  readonly offset: number;
  readonly pageSize: number;
}

/**
 * Builds the query string for one page of GeoJSON features.
 *
 * The four parameters that matter:
 * - `f=geojson` makes the server serialise natively to GeoJSON, so no Esri-JSON
 *   translation is needed on the client.
 * - `outSR=4326` returns WGS 84 lat/lng, which is what MapLibre and KML expect.
 * - `outFields=*` keeps every attribute, because the exports carry them through.
 * - `resultOffset`/`resultRecordCount` drive pagination past the record cap.
 */
export function buildQueryParams(
  config: FootprintSourceConfig,
  page: PageRequest,
): URLSearchParams {
  return new URLSearchParams({
    where: buildWhereClause(config),
    outFields: '*',
    outSR: String(WGS84_WKID),
    f: 'geojson',
    returnGeometry: 'true',
    // Esri returns generalised geometry unless this is set; footprints are used
    // for CAD and area calculations, so full vertex precision is required.
    geometryPrecision: '7',
    resultOffset: String(page.offset),
    resultRecordCount: String(page.pageSize),
  });
}

/** Full URL for one page of features. */
export function buildQueryUrl(config: FootprintSourceConfig, page: PageRequest): string {
  return `${trimLayerUrl(config.layerUrl)}/query?${buildQueryParams(config, page).toString()}`;
}

/** URL that returns just the matching record count (`returnCountOnly`). */
export function buildCountUrl(config: FootprintSourceConfig): string {
  const params = new URLSearchParams({
    where: buildWhereClause(config),
    returnCountOnly: 'true',
    f: 'json',
  });
  return `${trimLayerUrl(config.layerUrl)}/query?${params.toString()}`;
}

/** URL for the layer's metadata document. */
export function buildLayerInfoUrl(layerUrl: string): string {
  return `${trimLayerUrl(layerUrl)}?f=json`;
}

/** Normalises a layer URL: no trailing slash, no trailing `/query`. */
export function trimLayerUrl(layerUrl: string): string {
  return layerUrl.replace(/\/+$/, '').replace(/\/query$/i, '');
}

/**
 * Reconciles the configured page size with what the layer will actually serve.
 *
 * ArcGIS silently caps `resultRecordCount` at the layer's `maxRecordCount`
 * (commonly 1000 or 2000). Asking for more than the cap is not an error, but it
 * makes the "short page means done" test unreliable, because every page comes
 * back short of what was requested. Clamping first keeps that test exact.
 */
export function resolveCapabilities(
  config: FootprintSourceConfig,
  info: ArcGisLayerInfo | null,
): ResolvedLayerCapabilities {
  const requested = Math.max(1, Math.floor(config.pageSize));
  const cap = info?.maxRecordCount;
  const pageSize = typeof cap === 'number' && cap > 0 ? Math.min(requested, cap) : requested;

  const supportsPagination =
    info?.advancedQueryCapabilities?.supportsPagination ?? info?.supportsPagination ?? true;

  return {
    pageSize,
    supportsPagination,
    fields: info?.fields?.map((field) => field.name) ?? [],
    layerName: info?.name ?? null,
  };
}

/** Reads the `exceededTransferLimit` flag from either place Esri puts it. */
export function readTransferLimitFlag(response: ArcGisGeoJsonResponse): boolean {
  return response.exceededTransferLimit ?? response.properties?.exceededTransferLimit ?? false;
}

/**
 * Decides whether the pagination loop should request another page.
 *
 * Two independent signals are honoured, because services disagree about which
 * they send:
 *
 * 1. `exceededTransferLimit: true` — the server truncated this page.
 * 2. A full page — exactly `pageSize` features came back, so there may be more.
 *
 * A page shorter than `pageSize` *and* without the flag is the terminal case.
 * An empty page always terminates, which also stops a service that ignores
 * `resultOffset` from looping forever.
 */
export function shouldRequestNextPage(
  featuresInPage: number,
  pageSize: number,
  response: ArcGisGeoJsonResponse,
): boolean {
  if (featuresInPage === 0) {
    return false;
  }
  return readTransferLimitFlag(response) || featuresInPage >= pageSize;
}

/**
 * Guards against a service that ignores `resultOffset` and replays page one
 * forever. Every page must contribute at least one previously unseen feature
 * identity, otherwise the loop is making no progress and must stop.
 */
export function isMakingProgress(newFeatureCount: number): boolean {
  return newFeatureCount > 0;
}
