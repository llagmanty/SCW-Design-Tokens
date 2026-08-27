/**
 * Lets `@crmackey/shp-write` be imported inside a Web Worker.
 *
 * ## The problem
 *
 * The package's bundle inlines an old copy of FileSaver.js, and that copy runs
 * its feature detection in an IIFE at module-evaluation time:
 *
 * ```js
 * var saveAs = saveAs || (function (view) {
 *   var doc = view.document,
 *     save_link = doc.createElementNS('http://www.w3.org/1999/xhtml', 'a');
 *   …
 * })(self);
 * ```
 *
 * A worker has `self` but no `self.document`, so the import throws
 * `Cannot read properties of undefined (reading 'createElementNS')` before any
 * of the library's own code runs — and takes the worker down with it. Nothing
 * in the shapefile writer itself touches the DOM; the crash is entirely in
 * dead vendored download code.
 *
 * ## The fix
 *
 * Install the smallest object that lets the detection run to completion, then
 * import the library. The stub only has to survive construction: the export
 * pipeline calls `zip()` and returns a `Blob` to the main thread, so
 * FileSaver's download path is never invoked.
 *
 * The stub is installed only where `document` is genuinely absent, so the main
 * thread and the test environment are untouched.
 */

/**
 * Installs a stand-in `document` when running somewhere without one.
 *
 * Idempotent by inspection rather than by a "have I run?" flag: the condition
 * that matters is whether a `document` exists right now, and a latched flag
 * would skip the install in any context where one disappears between calls.
 * A no-op wherever a real DOM is present.
 */
export function installWorkerDomShim(): void {
  const global = globalThis as { document?: unknown };
  if (global.document !== undefined) {
    return;
  }

  global.document = {
    /**
     * Returns a detached, plain object. FileSaver assigns `href`/`download` to
     * it and tests `'download' in link`; both work on an object literal, and
     * the result is never attached to anything.
     */
    createElementNS: (_namespace: string, _tagName: string) => ({
      href: '',
      download: '',
      rel: '',
      target: '',
      style: {},
      dispatchEvent: () => true,
      addEventListener: () => undefined,
      removeEventListener: () => undefined,
      click: () => undefined,
    }),
    createEvent: () => ({
      initEvent: () => undefined,
    }),
  };
}
