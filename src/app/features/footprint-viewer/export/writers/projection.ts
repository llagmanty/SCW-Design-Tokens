import proj4 from 'proj4';

import { UTM17N_WKID, WGS84_WKID } from '../../data/footprint-source.config';

/**
 * Coordinate transformation for CAD export.
 *
 * ## Why this is mandatory
 *
 * GeoJSON from the feature service is WGS 84: coordinates are decimal degrees,
 * bounded by ±180 and ±90. CAD is Cartesian and metric — a drawing's units are
 * metres on a flat plane.
 *
 * Writing degrees straight into a DXF produces a drawing roughly 0.02 units
 * across, with north-south distances exaggerated against east-west by a factor
 * of about `1 / cos(latitude)` — at Vaughan's latitude, near 1.4. Dimensions
 * read off it are meaningless. Projecting first is what makes the export usable
 * for site plans and grading drawings.
 *
 * NAD83 / UTM zone 17N (EPSG:26917) is the standard planar system for this part
 * of Ontario. Surveying work bound to a local Modified Transverse Mercator grid
 * can pass its own definition to {@link createProjector}.
 */

/** `proj4` definition of NAD83 / UTM zone 17N — metres, covering southern Ontario. */
export const UTM17N_DEF =
  '+proj=utm +zone=17 +ellps=GRS80 +towgs84=0,0,0,0,0,0,0 +units=m +no_defs';

/** `proj4` definition of WGS 84 geographic coordinates. */
export const WGS84_DEF = '+proj=longlat +datum=WGS84 +no_defs';

/** Esri WKT for NAD83 / UTM 17N, written to a shapefile's `.prj` sidecar. */
export const UTM17N_WKT =
  'PROJCS["NAD_1983_UTM_Zone_17N",GEOGCS["GCS_North_American_1983",' +
  'DATUM["D_North_American_1983",SPHEROID["GRS_1980",6378137.0,298.257222101]],' +
  'PRIMEM["Greenwich",0.0],UNIT["Degree",0.0174532925199433]],' +
  'PROJECTION["Transverse_Mercator"],PARAMETER["False_Easting",500000.0],' +
  'PARAMETER["False_Northing",0.0],PARAMETER["Central_Meridian",-81.0],' +
  'PARAMETER["Scale_Factor",0.9996],PARAMETER["Latitude_Of_Origin",0.0],UNIT["Meter",1.0]]';

/** A planar coordinate reference system a drawing can be written in. */
export interface PlanarCrs {
  /** EPSG code, for labelling the export. */
  readonly wkid: number;
  /** Human-readable name. */
  readonly name: string;
  /** `proj4` definition string. */
  readonly definition: string;
  /** Linear unit, as CAD understands it. */
  readonly units: 'm' | 'ft';
}

/** The default CAD target: NAD83 / UTM zone 17N. */
export const UTM17N: PlanarCrs = {
  wkid: UTM17N_WKID,
  name: 'NAD83 / UTM zone 17N',
  definition: UTM17N_DEF,
  units: 'm',
};

/** Transforms one `[lng, lat]` pair into planar `[easting, northing]`. */
export type Projector = (position: readonly number[]) => [number, number];

/**
 * Builds a projector from WGS 84 into a planar CRS.
 *
 * The `proj4` converter is created once and reused across every vertex; a
 * municipal export runs this millions of times, so per-call setup would
 * dominate the export.
 */
export function createProjector(target: PlanarCrs = UTM17N): Projector {
  const converter = proj4(WGS84_DEF, target.definition);

  return (position) => {
    const [lng, lat] = position;
    if (typeof lng !== 'number' || typeof lat !== 'number') {
      throw new Error(`Cannot project malformed position: ${JSON.stringify(position)}`);
    }
    const [easting, northing] = converter.forward([lng, lat]);
    return [easting, northing];
  };
}

/** Identity projector, for formats that stay in WGS 84. */
export function identityProjector(): Projector {
  return (position) => [position[0] as number, position[1] as number];
}

/** EPSG code of the source data as it leaves the feature service. */
export const SOURCE_WKID = WGS84_WKID;
