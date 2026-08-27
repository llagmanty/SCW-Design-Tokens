/**
 * Configuration for the authoritative building-footprint feature service.
 *
 * The dataset is York Region's *Building Footprint* layer, published through
 * the region's ArcGIS Hub open-data portal. It carries every mapped structure
 * in the Regional Municipality of York (~373k polygons) attributed with a
 * `MUNICIPALITY` field, so the City of Vaughan subset is obtained with a
 * server-side `where` clause rather than by downloading the whole region.
 *
 * @see https://insights-york.opendata.arcgis.com/datasets/york::building-footprint
 *
 * ## Why the endpoint is configurable
 *
 * ArcGIS Hub re-points the underlying `FeatureServer` URL when a publisher
 * republishes a layer, and organisations mirror the same dataset behind their
 * own proxies. Rather than bake one URL in, the service reads
 * {@link DEFAULT_FOOTPRINT_SOURCE}, verifies it at runtime with
 * {@link describeLayer}, and lets an operator override it from the UI or from
 * `provideFootprintSource()`. The ingestion layer adapts to whatever the live
 * service reports — record limit, field names and geometry type included —
 * instead of assuming the values documented here.
 */

/** Well Known ID of WGS 84 (lat/lng) — what web mapping libraries expect. */
export const WGS84_WKID = 4326;

/**
 * Well Known ID of NAD83 / UTM zone 17N — the planar, metre-based projection
 * used for engineering work in this part of Ontario. Required for CAD export:
 * a DXF drawn in decimal degrees is microscopic and distorted.
 */
export const UTM17N_WKID = 26917;

/** Description of a queryable ArcGIS feature layer holding building polygons. */
export interface FootprintSourceConfig {
  /**
   * Fully qualified layer URL, without the trailing `/query`.
   * e.g. `https://…/FeatureServer/0`
   */
  readonly layerUrl: string;
  /**
   * Attribute holding the lower-tier municipality name. Used to build the
   * server-side filter. Set to `null` for a service that is already scoped to
   * a single municipality.
   */
  readonly municipalityField: string | null;
  /** Value matched against {@link municipalityField}. */
  readonly municipality: string;
  /**
   * Page size requested from the service. Clamped at runtime to the layer's
   * advertised `maxRecordCount`, so an optimistic value here is safe.
   */
  readonly pageSize: number;
  /** Extra SQL predicate ANDed onto the municipality filter, if any. */
  readonly extraWhere?: string | null;
}

/**
 * Default source: York Region's hosted Building Footprint layer, filtered to
 * Vaughan.
 *
 * The attribute schema documented by the publisher is:
 *
 * | Field              | Type          | Meaning                                        |
 * | ------------------ | ------------- | ---------------------------------------------- |
 * | `BUILDINGID`       | Integer       | Stable identifier for the structure            |
 * | `YEAR_COLLECTED`   | Short Integer | Year the footprint was first digitised         |
 * | `YEAR_MODIFIED`    | Short Integer | Year geometry/attributes were last revised     |
 * | `YEAR_DELETED`     | Short Integer | Year the structure was demolished, if any      |
 * | `STATUS`           | String        | Record status (`Unchanged`, `Deleted`, …)      |
 * | `MUNICIPALITY`     | String        | Lower-tier municipality containing the polygon |
 * | `Shape.STArea()`   | Double        | Polygon area, square metres                    |
 * | `Shape.STLength()` | Double        | Polygon perimeter, metres                      |
 *
 * Nothing downstream depends on these names being present — the exporter
 * derives its schema from the features actually returned.
 */
export const DEFAULT_FOOTPRINT_SOURCE: FootprintSourceConfig = {
  layerUrl: 'https://ws.gis.york.ca/arcgis/rest/services/OpenData/OpenData_Buildings/MapServer/0',
  municipalityField: 'MUNICIPALITY',
  municipality: 'Vaughan',
  pageSize: 2000,
  extraWhere: null,
};

/**
 * Approximate bounds of the City of Vaughan, `[west, south, east, north]` in
 * WGS 84. Used as the map's initial camera and as a coarse `envelope` filter
 * so a mis-typed `where` clause cannot drag the entire region over the wire.
 */
export const VAUGHAN_BOUNDS: readonly [number, number, number, number] = [
  -79.72, 43.74, -79.4, 43.94,
];

/** Camera the map opens on, centred on Vaughan. */
export const VAUGHAN_VIEW = {
  center: [-79.56, 43.84] as [number, number],
  zoom: 11,
} as const;
