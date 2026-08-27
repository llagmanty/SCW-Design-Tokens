# SCW Design System

Production-ready, **token-driven design system** built on **Angular 22** (standalone components),
**PrimeNG 22** (custom theme preset, no legacy SCSS overrides) and **Storybook 10** (CSF 3).

Ships with a real consumer of the tokens: the
**[Vaughan Building Footprint Viewer](docs/footprint-viewer.md)** — a WebGL map that previews every
building footprint in the City of Vaughan and exports the set, or a drawn subset, to GeoJSON,
Esri Shapefile, AutoCAD DXF and KML entirely in the browser.

## Versions

| Package                               | Version                        | Notes                                                                         |
| ------------------------------------- | ------------------------------ | ----------------------------------------------------------------------------- |
| Angular (`@angular/core`, CLI)        | 22.0.7                         | Standalone components, signal `input()`/`output()`/`model()` APIs             |
| `@angular/cdk`                        | 22.0.5                         | PrimeNG peer dependency                                                       |
| PrimeNG                               | 22.0.0                         | Styled mode with custom preset via `providePrimeNG`                           |
| `@primeuix/themes`                    | 3.0.0                          | `definePreset` + Aura base; v3 resolves color schemes with CSS `light-dark()` |
| PrimeIcons                            | 7.0.0                          | Icon font (`pi pi-*`)                                                         |
| Storybook (`@storybook/angular-vite`) | 10.5.3                         | Vite-based Angular framework, CSF 3, docs/a11y/vitest addons                  |
| TypeScript                            | 6.0.3                          |                                                                               |
| RxJS / zone.js                        | 7.8.2 / 0.16.2                 |                                                                               |
| Vitest / Playwright                   | 4.1.10 / 1.61.1                | Unit tests + browser-mode story tests                                         |
| Node.js                               | ≥ 22.22.3 (24 LTS recommended) | Angular 22 minimum; CI runs on Node 24                                        |

Exact resolved versions live in `package-lock.json`; ranges in `package.json`.

```bash
npm install
npm start              # app → http://localhost:4200 (viewer at /, showcase at /design-system)
npm run storybook      # Storybook workshop     → http://localhost:6006
npm test               # every suite
npx vitest run --project=unit        # pure logic, no browser needed
npx vitest run --project=storybook   # every story rendered & asserted in Chromium
npm run build-storybook              # static Storybook → ./storybook-static
```

## Routes

| Route            | Screen                            |
| ---------------- | --------------------------------- |
| `/`              | Vaughan Building Footprint Viewer |
| `/design-system` | Component showcase                |

Both are lazily loaded — the viewer pulls in MapLibre and the export writers, which together dwarf
the rest of the bundle and have no business loading for someone who only wanted the gallery.

## Vaughan Building Footprint Viewer

Loads York Region's authoritative Building Footprint layer over the ArcGIS REST API, renders it on
a WebGL map, and serialises a selection to four industry formats on a worker thread.

- **Ingest** — server-side `where=MUNICIPALITY='Vaughan'`, `f=geojson`, `outSR=4326`, paginated
  with `resultOffset`/`resultRecordCount` past the layer's record cap.
- **Render** — MapLibre GL JS; the GeoJSON source is tiled with `geojson-vt` inside the renderer,
  so only viewport geometry ever reaches the GPU.
- **Select** — rectangle or lasso, filtered with a bounding-box prefilter ahead of Turf's exact
  `booleanIntersects`.
- **Export** — GeoJSON, Esri Shapefile (zipped, dBase-safe column names), AutoCAD DXF (reprojected
  to NAD83 / UTM 17N), KML. All in a Web Worker so the map stays interactive.

The map's colours are resolved from the same `--p-*` tokens as everything else, so it follows the
theme — including dark mode — without duplicating a single colour value. See
[`docs/footprint-viewer.md`](docs/footprint-viewer.md) for the full architecture, the data
provenance, and the format-specific gotchas each writer has to handle.

> The default feature-service URL in `src/app/features/footprint-viewer/data/footprint-source.config.ts`
> was written from the dataset's documentation and **has not been verified against the live
> service** — the build environment blocks outbound requests to it. Use **Test connection** in the
> viewer on first run, and correct the URL under **Settings** if it fails.

## Design token architecture

The theme lives in [`src/app/theme/scw.preset.ts`](src/app/theme/scw.preset.ts) and follows a
three-tier model that maps 1:1 onto Figma variable collections:

| Tier                   | Preset key   | Examples                                                               | Rule                                                                         |
| ---------------------- | ------------ | ---------------------------------------------------------------------- | ---------------------------------------------------------------------------- |
| **Global** (primitive) | `primitive`  | `brand.500`, `space.md`, `shadow.lg`, `borderRadius.md`                | The only place raw values live. Never consumed by components directly.       |
| **Alias** (semantic)   | `semantic`   | `primary.color`, `focusRing`, `formField.paddingX`, `text.muted.color` | Maps primitives to _intent_. Swap the brand ramp here to re-skin everything. |
| **Component**          | `components` | `button.root.borderRadius`, `card.body.padding`                        | Per-component overrides, resolved through the alias tier.                    |

Every token is emitted as a CSS custom property with the `--p-` prefix
(`{shadow.md}` → `var(--p-shadow-md)`, `{space.sm}` → `var(--p-space-sm)`), so application CSS and
wrapper components consume the same source of truth as PrimeNG itself.

### Figma token mapping

The preset is exported to [`design-tokens/figma.tokens.json`](design-tokens/figma.tokens.json) in
W3C Design Tokens (DTCG) format — the format Figma variable importers such as Tokens Studio
consume. The file is **generated** (`npm run tokens:figma`) and CI fails if it drifts from the
preset (`npm run tokens:check`), so code stays the single source of truth.

| Figma variable collection | Token set in the JSON | Preset tier                                                                | CSS output                                       |
| ------------------------- | --------------------- | -------------------------------------------------------------------------- | ------------------------------------------------ |
| **Primitives**            | `global`              | `primitive` (brand ramp, `space`, `shadow`, `borderRadius`, base palettes) | `--p-brand-500`, `--p-space-md`, …               |
| **Alias** — mode _Light_  | `alias/light`         | `semantic`, light side of `light-dark()`                                   | `--p-primary-color`, `--p-text-color`, …         |
| **Alias** — mode _Dark_   | `alias/dark`          | `semantic`, dark side of `light-dark()`                                    | same variables, dark scheme                      |
| **Component**             | `component`           | `components` (button, card, inputtext, …)                                  | `--p-button-border-radius`, `--p-card-shadow`, … |

Value translation rules: preset references become DTCG aliases (`{brand.500}` →
`{global.brand.500}`, `{focus.ring.width}` → `{alias.focusRing.width}`), and `light-dark(a, b)`
pairs split into the Light/Dark alias modes. Every alias in the generated document resolves —
round-trip safe for import.

Workflow: **code → Figma** — import `figma.tokens.json` into the Figma library (Tokens Studio or
the variables import API) whenever the preset changes. **Figma → code** — when design edits
variables in Figma, apply the change to `scw.preset.ts` and regenerate; the CI check guarantees
the two never silently diverge.

The preset is injected once in [`src/app/app.config.ts`](src/app/app.config.ts):

```ts
providePrimeNG({
  theme: { preset: ScwPreset, options: scwThemeOptions },
});
```

and mirrored in [`.storybook/preview.ts`](.storybook/preview.ts) so the Storybook canvas renders
with exactly the same theme as the product.

**Dark mode** — the preset uses CSS `light-dark()` color pairs; add the `scw-dark` class to
`<html>` to flip the scheme (see `scwThemeOptions.darkModeSelector`).

## Components

All components are standalone, `OnPush`, signal-based (`input()` / `output()` / `model()`), and
exported from the barrel [`src/app/design-system`](src/app/design-system/index.ts).

### `<scw-button>` — wraps `p-button`

```html
<scw-button label="Save" icon="pi pi-check" [loading]="saving()" (clicked)="save()" />
<scw-button label="Cancel" variant="text" />
<scw-button label="Delete" variant="outlined" severity="danger" />
```

Inputs: `variant` (`primary | secondary | outlined | text`), `severity`
(`primary | success | info | warn | danger | contrast`), `size` (`sm | md | lg`), `disabled`,
`loading`, `icon`, `iconPos`, `rounded`, `fluid`, `type`, `ariaLabel`.
Outputs: `clicked`, `focused`, `blurred`.

### `<scw-input-text>` — wraps `pInputText`, implements `ControlValueAccessor`

```html
<scw-input-text
  label="Work email"
  type="email"
  autocomplete="email"
  helperText="We'll never share it."
  [required]="true"
  [invalid]="form.controls.email.invalid"
  errorText="Enter a valid email."
  formControlName="email"
/>
```

Works with `[(ngModel)]`, `[(value)]` and reactive forms. Label/helper/error are wired with
`for`/`id`, `aria-describedby`, `aria-invalid`, `aria-errormessage` and `role="alert"`.

### `<scw-card>` — wraps `p-card` with slots + tokenized elevation

```html
<scw-card title="Quarterly report" subtitle="Q2 2026" elevation="md">
  <img scwCardHeader src="hero.png" alt="" />
  <!-- header slot (media) -->
  <p>Body content…</p>
  <!-- default slot -->
  <div scwCardFooter>
    <!-- footer slot (actions) -->
    <scw-button label="Open" />
  </div>
</scw-card>
```

`elevation` (`none | xs | sm | md | lg | xl`) re-binds the `--p-card-shadow` component token to the
global `--p-shadow-*` scale; `bordered` adds a token-colored 1px border for flat layouts.

## Storybook

- **Published workshop**: every push to `main` deploys the static Storybook to GitHub Pages at
  <https://llagmanty.github.io/SCW-Design-Tokens/> (`.github/workflows/deploy-storybook.yml`;
  also triggerable manually via _Actions → Deploy Storybook_). PR builds are attached to each CI
  run as the `storybook-static` artifact.
- CSF 3 stories with typed `Meta` / `StoryObj`, interactive controls and autodocs live next to each
  component (`*.stories.ts`).
- **Foundations/Design Tokens** renders the live color ramps, spacing, radii and elevation scales
  straight from the emitted CSS variables.
- The a11y addon (axe) runs on every story; the Vitest addon
  (`npx vitest run --project=storybook`) renders every story headlessly in Chromium as a test.

## Accessibility

- WCAG AA color contrast: filled primary buttons use `brand.600` on white (≈ 5.9:1); text/muted
  text roles resolve to AA-compliant surface steps.
- Visible 2px offset focus ring on every interactive element (semantic `focusRing` token).
- Native `<button>`/`<input>` semantics, label association, live error announcements, and
  `ariaLabel` enforcement for icon-only buttons.

## Project structure

```
src/app/
├── theme/scw.preset.ts            # 3-tier token preset + shared theme options
├── design-system/
│   ├── index.ts                   # public barrel
│   ├── button/                    # scw-button + stories
│   ├── input-text/                # scw-input-text (CVA) + stories
│   ├── card/                      # scw-card + slot directives + stories
│   └── foundations/               # live design-token reference stories
├── app.config.ts                  # providePrimeNG({ theme: { preset } })
└── app.*                          # showcase page (npm start)
```

## Extending the system

1. **New tokens** — add primitives, alias them in `semantic`, consume via `{token.path}` or
   `var(--p-token-path)`. Never hard-code values in components.
2. **New components** — wrap the PrimeNG primitive in a standalone `scw-*` component with a narrow,
   typed API; style exclusively through preset `components` tokens; ship a `*.stories.ts` with at
   least Default / variants / disabled states.
