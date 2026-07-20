# SCW Design System

Production-ready, **token-driven design system** built on **Angular 22** (standalone components),
**PrimeNG 22** (custom theme preset, no legacy SCSS overrides) and **Storybook 10** (CSF 3).

```bash
npm install
npm start              # component showcase app → http://localhost:4200
npm run storybook      # Storybook workshop     → http://localhost:6006
npm test               # unit tests (Vitest)
npx vitest run --project=storybook   # every story rendered & asserted in Chromium
npm run build-storybook              # static Storybook → ./storybook-static
```

## Design token architecture

The theme lives in [`src/app/theme/scw.preset.ts`](src/app/theme/scw.preset.ts) and follows a
three-tier model that maps 1:1 onto Figma variable collections:

| Tier | Preset key | Examples | Rule |
| --- | --- | --- | --- |
| **Global** (primitive) | `primitive` | `brand.500`, `space.md`, `shadow.lg`, `borderRadius.md` | The only place raw values live. Never consumed by components directly. |
| **Alias** (semantic) | `semantic` | `primary.color`, `focusRing`, `formField.paddingX`, `text.muted.color` | Maps primitives to *intent*. Swap the brand ramp here to re-skin everything. |
| **Component** | `components` | `button.root.borderRadius`, `card.body.padding` | Per-component overrides, resolved through the alias tier. |

Every token is emitted as a CSS custom property with the `--p-` prefix
(`{shadow.md}` → `var(--p-shadow-md)`, `{space.sm}` → `var(--p-space-sm)`), so application CSS and
wrapper components consume the same source of truth as PrimeNG itself.

The preset is injected once in [`src/app/app.config.ts`](src/app/app.config.ts):

```ts
providePrimeNG({
  theme: { preset: ScwPreset, options: scwThemeOptions },
})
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
  label="Work email" type="email" autocomplete="email"
  helperText="We'll never share it." [required]="true"
  [invalid]="form.controls.email.invalid" errorText="Enter a valid email."
  formControlName="email" />
```

Works with `[(ngModel)]`, `[(value)]` and reactive forms. Label/helper/error are wired with
`for`/`id`, `aria-describedby`, `aria-invalid`, `aria-errormessage` and `role="alert"`.

### `<scw-card>` — wraps `p-card` with slots + tokenized elevation

```html
<scw-card title="Quarterly report" subtitle="Q2 2026" elevation="md">
  <img scwCardHeader src="hero.png" alt="" />   <!-- header slot (media) -->
  <p>Body content…</p>                          <!-- default slot -->
  <div scwCardFooter>                           <!-- footer slot (actions) -->
    <scw-button label="Open" />
  </div>
</scw-card>
```

`elevation` (`none | xs | sm | md | lg | xl`) re-binds the `--p-card-shadow` component token to the
global `--p-shadow-*` scale; `bordered` adds a token-colored 1px border for flat layouts.

## Storybook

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
