# Vaughan Building Footprint Viewer

A map viewer that previews every building footprint in the City of Vaughan and
exports the whole set — or a drawn subset — to GeoJSON, Esri Shapefile, AutoCAD
DXF or KML, entirely in the browser.

Route: `/` (the design-system showcase moved to `/design-system`).

---

## 1. Architecture at a glance

```
┌──────────────────────────────────────────────────────────────────────────┐
│  York Region ArcGIS REST — Building Footprint layer (~373k polygons)     │
│  where=MUNICIPALITY='Vaughan'  ·  f=geojson  ·  outSR=4326  ·  outFields=*│
└──────────────────────────────────┬───────────────────────────────────────┘
                                   │  paginated: resultOffset / resultRecordCount
                                   ▼
                    ┌──────────────────────────────┐
                    │  arcgis-loader.ts            │  framework-free ingest core
                    │  → one FeatureCollection     │
                    └──────────────┬───────────────┘
                                   ▼
                    ┌──────────────────────────────┐
                    │  FootprintStore (signals)    │  the in-memory pivot
                    │  footprints · selection      │
                    └───────┬──────────────┬───────┘
                            │              │
            ┌───────────────▼──┐        ┌──▼─────────────────────────┐
            │ FootprintMap     │        │ spatial-filter.ts          │
            │ MapLibre + WebGL │◀──────▶│ bbox prefilter → Turf      │
            │ geojson-vt tiles │  draw  │ exact intersects           │
            └──────────────────┘        └──┬─────────────────────────┘
                                           ▼
                          ┌────────────────────────────────────┐
                          │  export.worker.ts  (Web Worker)    │
                          │  ├ GeoJSON   JSON.stringify        │
                          │  ├ KML       tokml                 │
                          │  ├ Shapefile shp-write + dBase map │
                          │  └ DXF       proj4 → EPSG:26917    │
                          └────────────────┬───────────────────┘
                                           ▼
                                    Blob → download
```

### Where each concern lives

| Concern                              | Module                             |
| ------------------------------------ | ---------------------------------- |
| Endpoint + field configuration       | `data/footprint-source.config.ts`  |
| Query construction, pagination rules | `data/arcgis-query.ts`             |
| The paging loop (no framework)       | `data/arcgis-loader.ts`            |
| Angular surface over the loader      | `data/arcgis-footprint.service.ts` |
| Application state                    | `data/footprint-store.ts`          |
| WebGL map, draw interactions         | `map/footprint-map.component.ts`   |
| Layer paint, source tuning           | `map/footprint-layers.ts`          |
| Design tokens → map colours          | `map/map-palette.ts`               |
| MapLibre worker wiring               | `map/maplibre-setup.ts`            |
| Selection geometry                   | `selection/spatial-filter.ts`      |
| dBase-safe attribute schema          | `export/attribute-schema.ts`       |
| Format dispatch                      | `export/export-core.ts`            |
| Worker + download plumbing           | `export/export.service.ts`         |

---

## 2. Data acquisition

### The source

York Region publishes a regional **Building Footprint** layer through its ArcGIS
Hub open-data portal — every mapped structure in the region, attributed with the
lower-tier municipality. Vaughan's subset is obtained with a server-side `where`
clause rather than by downloading the region and filtering locally.

| Field              | Type          | Meaning                                    |
| ------------------ | ------------- | ------------------------------------------ |
| `BUILDINGID`       | Integer       | Stable identifier for the structure        |
| `YEAR_COLLECTED`   | Short Integer | Year the footprint was first digitised     |
| `YEAR_MODIFIED`    | Short Integer | Year geometry/attributes were last revised |
| `YEAR_DELETED`     | Short Integer | Year the structure was demolished, if any  |
| `STATUS`           | String        | Record status (`Unchanged`, `Deleted`, …)  |
| `MUNICIPALITY`     | String        | Lower-tier municipality                    |
| `Shape.STArea()`   | Double        | Polygon area, m²                           |
| `Shape.STLength()` | Double        | Polygon perimeter, m                       |

Nothing downstream assumes these names exist — the export schema is derived from
the features the service actually returns.

**Why not Statistics Canada's Open Database of Buildings, or Microsoft's
AI-generated footprints?** ODB aggregates 60+ portals on its own release cycle,
so it lags the upstream layer and drops anything under 10 m² — sheds and small
outbuildings that by-law and site-plan work still needs. Microsoft's dataset is
machine-extracted from imagery: high precision but ~72% recall, with generalised
vertices and no municipal metadata at all — no demolition status, no revision
year. For engineering and regulatory use the authoritative regional layer is the
one that can be relied on; the others are useful as a cross-check.

### Why the endpoint is configurable

ArcGIS Hub re-points a dataset's `FeatureServer` URL when the publisher
republishes it, and organisations mirror the same data behind their own proxies.
A viewer with the URL compiled in breaks silently and permanently the first time
that happens.

So the layer URL, municipality, municipality field and an optional extra `where`
predicate are all editable under **Settings** in the data-source panel, and
**Test connection** fetches the layer metadata to confirm the URL is a queryable
layer and report its real field names.

> **The default URL in `footprint-source.config.ts` has not been verified against
> the live service.** The build environment blocks outbound requests to
> `ws.gis.york.ca`, so it was written from the dataset's documentation, not
> confirmed by a request. Check it with **Test connection** on first run and
> correct it in Settings if it 404s. Everything downstream adapts to whatever the
> live layer reports.

### Pagination

ArcGIS caps a single response at the layer's `maxRecordCount` — commonly 1000 or
2000 — so a complete municipal extract means walking the layer with
`resultOffset`/`resultRecordCount` and concatenating pages.

The loop is deliberately defensive about how real services behave:

1. **Page size is negotiated against the layer's advertised cap.** Requesting
   more than the cap is not an error; the server just silently returns less. That
   makes "a short page means we're finished" unreliable, because _every_ page
   looks short. Clamping first keeps that test exact.
2. **Both termination signals are honoured.** Some services set
   `exceededTransferLimit`; some only return a short page. The loop continues
   while either says there is more.
3. **Feature identity is tracked across pages.** A service that ignores
   `resultOffset` replays page one forever, which the page-length test alone
   cannot distinguish from real data. If a page contributes nothing new the loop
   stops and flags the result `truncated`.
4. **Error documents are inspected.** ArcGIS returns errors with HTTP 200, so a
   body with an `error` member would otherwise parse as an empty page and look
   like a clean finish.
5. **A page ceiling bounds the worst case** (500 pages ≈ 1M features).

---

## 3. Rendering

### Why WebGL

Vaughan's footprints number in the tens of thousands. One SVG or DOM node per
polygon exhausts memory and collapses frame rate well before the data finishes
loading. MapLibre GL JS draws them on the GPU through a single `<canvas>`.

### Vector tiling is already inside MapLibre

The whole collection is handed to MapLibre as **one GeoJSON source**. That looks
naive and is not: MapLibre slices the collection into a tile pyramid with
`geojson-vt` on a worker thread, uploads only the tiles intersecting the viewport
to the GPU, and drops them as they leave. Wiring `geojson-vt` in separately would
duplicate machinery already running inside the renderer. The two knobs that
matter are set on the source in `footprint-layers.ts`:

- `tolerance: 0.375` — footprints are small and orthogonal; a looser tolerance
  rounds their corners at low zoom, which reads as bad data rather than as
  simplification.
- `maxzoom: 16` — past this a footprint fills much of a tile, so slicing further
  costs memory without adding visible detail. Overzoom renders identically.

### MapLibre's worker must be served

MapLibre loads its tiling worker from a **separate script at runtime**, and that
script imports a sibling chunk by relative path. If either file 404s, the failure
mode is brutal: no error, no warning — the source holds every feature, the layers
exist, and the map renders an empty canvas forever.

Both files are therefore copied to `/maplibre/` by the build (`assets` in
`angular.json`) and the URL set explicitly in `map/maplibre-setup.ts`, resolved
against `document.baseURI` so a sub-path deployment still works.

**If the map ever renders blank with data loaded, check for a 404 on
`/maplibre/maplibre-gl-worker.mjs` or `/maplibre/maplibre-gl-shared.mjs` first.**

### Design tokens on a WebGL canvas

MapLibre needs literal colours — it cannot resolve `var(--p-primary-400)`. But
reading a custom property with `getPropertyValue()` returns its _substituted
text_, and the SCW preset builds light/dark pairs with CSS `light-dark()`, so the
value comes back as `light-dark(#f1f5f9, #f4f4f5)` — which MapLibre rejects:

```
layers[0].paint.background-color: color expected, "light-dark(…)" found
```

`map/map-palette.ts` therefore assigns each token to a real property on a hidden
probe element and reads the _computed_ value back, letting the browser resolve
it to a plain `rgb(...)`. This works for any colour syntax the browser supports
rather than special-casing today's.

---

## 4. Selection

Exporting the whole city produces a file most people do not want. The rectangle
and lasso tools narrow the export to a subdivision or an intersection.

The filter is two-stage. `booleanIntersects` is exact but costs far more than a
numeric comparison, and running it over every footprint in Vaughan for each edit
of a drawn shape is what makes a selection tool feel sluggish. So each candidate
is rejected first on its bounding box — four comparisons, from an index built
once per load — and only survivors reach the exact predicate. The result is
identical: a shape whose bounding box misses the selection cannot intersect it.

**Intersects, not contains.** A building straddling the boundary of a study area
is part of it; requiring full containment would drop exactly the edge buildings a
site plan most needs.

---

## 5. Export

| Format                | Audience                            | Library                | The transformation that matters              |
| --------------------- | ----------------------------------- | ---------------------- | -------------------------------------------- |
| GeoJSON `.geojson`    | Web developers, data scientists     | `JSON.stringify`       | None. WGS 84, attributes verbatim.           |
| Esri Shapefile `.zip` | GIS analysts, cartographers         | `@crmackey/shp-write`  | Column names shortened to 8 chars, uniquely. |
| AutoCAD DXF `.dxf`    | Civil engineers, architects         | `dxf-writer` + `proj4` | Reprojected to NAD83 / UTM 17N metres.       |
| KML `.kml`            | Urban planners, public stakeholders | `tokml`                | None. KML is WGS 84 already.                 |

The in-memory `FeatureCollection` is the pivot, so the same selection exports
four ways without refetching.

### DXF: projection is not optional

GeoJSON from the service is WGS 84 — decimal degrees bounded by ±180 and ±90.
CAD is Cartesian and metric. Writing degrees straight into a DXF produces a
drawing about 0.02 units across, with north–south distances exaggerated against
east–west by roughly `1 / cos(latitude)` — near 1.4 at Vaughan. Every dimension
read off it is wrong.

Vertices are projected to **NAD83 / UTM zone 17N (EPSG:26917)** before writing.
Outlines go on layer `BLDG_FOOTPRINTS` (ACI cyan); interior rings — courtyards,
light wells — go on `BLDG_VOIDS` (magenta) rather than being dropped, because a
hole drawn as an outline reads as a building. A `999` comment block records the
coordinate system, the one thing that cannot be recovered from the geometry.

### Shapefile: the dBase column problem is worse than 10 characters

A shapefile stores attributes in a dBase III `.dbf` table whose header allocates
a fixed slot per column name. The commonly cited limit is 10 characters.

**Measured against the writer this app uses, the real limit is 8, and it
truncates silently:**

| Source field       | Writer's own output | Result                                |
| ------------------ | ------------------- | ------------------------------------- |
| `BUILDINGID`       | `BUILDING`          | fine                                  |
| `YEAR_COLLECTED`   | `YEAR_COL`          | fine                                  |
| `Shape.STArea()`   | `Shape.ST`          | **collides** — and `.` is not a legal |
| `Shape.STLength()` | `Shape.ST`          | dBase name character                  |

Two distinct measurements land in one column and the table silently loses a
field. `export/attribute-schema.ts` therefore derives the schema _before_ the
writer sees the data, guaranteeing names that are ≤8 characters, `[A-Z][A-Z0-9_]*`,
and unique — disambiguating collisions with a numeric suffix. The renames are
reported back in the UI so nobody has to guess what a column was.

Column **types** are decided by scanning every feature, not the first. A field
that is `null` in record one and numeric afterwards would otherwise be written as
a 254-character text column for the whole table.

Only polygons are passed to the writer: it emits one archive per geometry type
and concatenates them into a single `Blob`, so a mixed collection yields several
zip files glued end to end — something most tools will not open.

### Why exports run in a Web Worker

Serialising a municipal extract means iterating tens of thousands of multi-vertex
polygons, running a trigonometric projection per vertex for DXF, writing binary
`DataView`s for the shapefile, and DEFLATE-compressing the result. On the main
thread that blocks rendering and input for seconds: the map freezes and the
spinner meant to reassure the user stops animating, at exactly the moment the app
is working hardest.

`export.worker.ts` does the work; the main thread stays responsive, animates real
progress, and triggers the download — the one step a worker cannot do.

**`@crmackey/shp-write` cannot be imported in a worker as shipped.** Its bundle
inlines an old FileSaver.js that dereferences `document` in an IIFE at
module-evaluation time, so the import throws before any of the library's own code
runs and takes the worker down with it. `writers/worker-dom-shim.ts` installs a
minimal stand-in first, and the library is imported dynamically so the shim is
guaranteed to be in place — a static import would be hoisted above it. The
download path it is protecting is never used; the pipeline calls `zip()` and
returns a `Blob`.

---

## 6. Basemap

No basemap ships with the viewer. Two options are offered:

- **None** — a flat canvas painted from the design tokens. No third-party
  requests, works offline, and is the honest default for a tool whose subject is
  the footprints themselves.
- **Street map** — OpenStreetMap raster tiles for context when reviewing a site.

OSM's tile servers run on donated capacity and their
[usage policy](https://operations.osmfoundation.org/policies/tiles/) asks that
production applications not point at them directly. A real deployment should pass
its own tile URL to `rasterStyle()` in `map/map-style.ts` — any XYZ raster
endpoint works.

---

## 7. Running it

```bash
npm install
npm start          # http://localhost:4200
npm test           # unit + Storybook suites
npm run build      # production bundle
```

Requires Node ≥ 22.22.3 (Angular 22's floor).

### First run

1. Open the viewer and press **Test connection**. If it reports an error, open
   **Settings** and correct the layer URL — see the caveat in §2.
2. Press **Load footprints** and watch the count climb.
3. Draw a rectangle or lasso to narrow the scope, then export.

### CORS

The feature service must send `Access-Control-Allow-Origin` for the app's origin.
Requests go straight from the browser to ArcGIS — there is no backend — which
keeps the deployment to static hosting but means a service without CORS headers
needs a thin proxy in front of it.

---

## 8. Testing

```bash
npx vitest run --project unit        # pure logic, node
npm test                            # everything
```

The pure core is deliberately framework-free so it can be tested without a
TestBed: query construction, the pagination termination rules, attribute
aliasing, projection, the writers, and the spatial filter are all plain functions
over plain data. The ingestion loop is tested against a mocked `fetch` that
reproduces the awkward service behaviours described in §2 — short pages,
`exceededTransferLimit`, a capped `maxRecordCount`, an ignored `resultOffset`,
and an error document served with HTTP 200.
