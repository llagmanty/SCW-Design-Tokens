import tokml from 'tokml';

import type { FootprintCollection } from '../../data/arcgis.types';

/**
 * Serialises a collection to KML for Google Earth and 3D web viewers.
 *
 * KML is defined in WGS 84, which is exactly what the feature service returns,
 * so no reprojection is needed — the cheapest of the four exports.
 *
 * Attributes travel as `<ExtendedData>` so they survive into Google Earth's
 * feature balloons and into any downstream tool that reads the schema.
 */
export interface KmlOptions {
  /** `<Document>` name shown in the viewer's places tree. */
  readonly documentName: string;
  /** Property used as each Placemark's `<name>`. */
  readonly nameField?: string;
}

export function writeKml(collection: FootprintCollection, options: KmlOptions): string {
  return tokml(collection, {
    documentName: options.documentName,
    documentDescription: 'Building footprints exported from the Vaughan Building Footprint Viewer.',
    name: options.nameField,
  });
}

/**
 * Picks a sensible Placemark label from the attributes actually present.
 *
 * Falls back to `undefined`, which leaves Placemarks unnamed rather than
 * labelling every one of them with the same string.
 */
export function pickNameField(fields: readonly string[]): string | undefined {
  const preferred = ['BUILDINGID', 'BUILDING', 'OBJECTID', 'ADDRESS'];
  return preferred.find((candidate) => fields.includes(candidate));
}
