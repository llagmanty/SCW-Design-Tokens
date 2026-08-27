import { setWorkerUrl } from 'maplibre-gl';

/**
 * Points MapLibre at its tiling worker.
 *
 * ## Why this is needed
 *
 * MapLibre does its heavy lifting — slicing the GeoJSON source into a tile
 * pyramid with `geojson-vt`, and building the vertex buffers the GPU draws —
 * on a worker thread, loaded at runtime from a separate script file.
 *
 * The default URL is derived from the library's own module location, which
 * survives neither the dev server's dependency prebundling nor a hashed
 * production bundle: the request 404s, the worker never starts, and the map
 * renders an empty canvas. Nothing errors loudly — the source holds all its
 * features and the layers exist, they simply never produce a tile.
 *
 * The worker is therefore copied to a stable path by the build (see the
 * `assets` entry in `angular.json`) and its URL set explicitly here. Resolving
 * against `document.baseURI` keeps it correct when the app is deployed under a
 * sub-path rather than a domain root.
 *
 * The worker script imports a sibling chunk by relative path, so both files are
 * copied into the same folder — serving the worker alone gets a 200 for the
 * worker and a 404 for its dependency, which fails in exactly the same silent
 * way as not serving it at all.
 */

/**
 * Path of the worker relative to the app's base href.
 *
 * Must match the `output` of the maplibre assets entry in `angular.json`, and
 * `maplibre-gl-shared.mjs` must sit beside it.
 */
const WORKER_FILE = 'maplibre/maplibre-gl-worker.mjs';

let configured = false;

/**
 * Configures MapLibre's worker URL. Idempotent, and safe to call before any map
 * is constructed — which is the only time it takes effect.
 */
export function configureMapLibreWorker(): void {
  if (configured || typeof document === 'undefined') {
    return;
  }
  configured = true;
  setWorkerUrl(new URL(WORKER_FILE, document.baseURI).href);
}
