import type { FootprintCollection } from '../../data/arcgis.types';

/**
 * Serialises a collection to GeoJSON.
 *
 * The pivot format: the data is already a `FeatureCollection` in WGS 84, so
 * this is a stringify with a CRS-identifying comment carried in a top-level
 * member. No projection, no attribute rewriting, no loss.
 *
 * Output is unindented — a municipal extract runs to tens of megabytes and
 * pretty-printing would inflate it by roughly a third for no benefit to the
 * machines that read it.
 */
export function writeGeoJson(collection: FootprintCollection): string {
  return JSON.stringify(collection);
}
