/**
 * Minimal ambient types for `tokml` (0.4.0) — the package predates
 * TypeScript and ships no declarations of its own.
 *
 * @see https://github.com/mapbox/tokml
 */
declare module 'tokml' {
  import type { FeatureCollection, GeoJsonProperties, Geometry } from 'geojson';

  interface ToKmlOptions {
    /** Feature property used as the `<name>` of each Placemark. */
    name?: string;
    /** Feature property used as the `<description>` of each Placemark. */
    description?: string;
    /** `<name>` for the enclosing `<Document>`. */
    documentName?: string;
    /** `<description>` for the enclosing `<Document>`. */
    documentDescription?: string;
    /** Emit `<SimpleData>` (typed schema) instead of `<Data>` elements. */
    simplestyle?: boolean;
    /** Property holding a timestamp, emitted as `<TimeStamp>`. */
    timestamp?: string;
  }

  export default function tokml(
    geojson: FeatureCollection<Geometry, GeoJsonProperties>,
    options?: ToKmlOptions,
  ): string;
}
