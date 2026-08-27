import type { Feature, FeatureCollection, GeoJsonProperties, Polygon, MultiPolygon } from 'geojson';

/** A building footprint: a (multi)polygon carrying the publisher's attributes. */
export type FootprintFeature = Feature<Polygon | MultiPolygon, GeoJsonProperties>;

/** An in-memory collection of building footprints. */
export type FootprintCollection = FeatureCollection<Polygon | MultiPolygon, GeoJsonProperties>;

/** Field descriptor from an ArcGIS layer's metadata document. */
export interface ArcGisFieldInfo {
  readonly name: string;
  readonly type: string;
  readonly alias?: string;
  readonly length?: number;
}

/** The subset of an ArcGIS layer metadata document this app relies on. */
export interface ArcGisLayerInfo {
  readonly id?: number;
  readonly name?: string;
  readonly type?: string;
  readonly geometryType?: string;
  readonly maxRecordCount?: number;
  readonly supportsPagination?: boolean;
  readonly fields?: readonly ArcGisFieldInfo[];
  readonly advancedQueryCapabilities?: {
    readonly supportsPagination?: boolean;
  };
  /** Present when the service returns an error document with HTTP 200. */
  readonly error?: ArcGisErrorBody;
}

/** ArcGIS REST error payload — returned with HTTP 200, so it must be inspected. */
export interface ArcGisErrorBody {
  readonly code: number;
  readonly message: string;
  readonly details?: readonly string[];
}

/** A `f=geojson` query response, plus the Esri-specific paging flag. */
export interface ArcGisGeoJsonResponse extends Partial<FootprintCollection> {
  /** `true` when the server capped the page and more records remain. */
  readonly exceededTransferLimit?: boolean;
  /** Esri sometimes reports the flag under `properties`. */
  readonly properties?: { readonly exceededTransferLimit?: boolean };
  readonly error?: ArcGisErrorBody;
}

/** Describes the capabilities the ingestion loop negotiated with the service. */
export interface ResolvedLayerCapabilities {
  /** Effective page size: the requested size clamped to `maxRecordCount`. */
  readonly pageSize: number;
  /** Whether the layer advertises `resultOffset`/`resultRecordCount` support. */
  readonly supportsPagination: boolean;
  /** Field names the layer actually exposes. Empty when metadata was unavailable. */
  readonly fields: readonly string[];
  /** Layer display name, for provenance in the UI and export metadata. */
  readonly layerName: string | null;
}

/** Progress emitted while paging through the service. */
export interface LoadProgress {
  /** Features accumulated so far. */
  readonly loaded: number;
  /** Completed requests. */
  readonly pages: number;
  /** Total feature count when known ahead of time, otherwise `null`. */
  readonly total: number | null;
}

/** Raised when the service returns an ArcGIS error document. */
export class ArcGisError extends Error {
  constructor(
    message: string,
    readonly code: number,
    readonly details: readonly string[] = [],
  ) {
    super(message);
    this.name = 'ArcGisError';
  }

  /** Builds an {@link ArcGisError} from an ArcGIS REST error payload. */
  static fromBody(body: ArcGisErrorBody): ArcGisError {
    return new ArcGisError(body.message, body.code, body.details ?? []);
  }
}
