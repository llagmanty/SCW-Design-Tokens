import { definePreset } from '@primeuix/themes';
import type { Preset } from '@primeuix/themes';
import Aura from '@primeuix/themes/aura';

/**
 * SCW Design System — PrimeNG theme preset.
 *
 * Token architecture follows a three-tier model that mirrors the Figma
 * variable collections used by design:
 *
 *  ┌────────────┬──────────────────────────────────────────────────────────┐
 *  │ Tier       │ Purpose                                                  │
 *  ├────────────┼──────────────────────────────────────────────────────────┤
 *  │ primitive  │ Global / raw values. Brand color ramps, spacing scale,   │
 *  │ (Global)   │ radius scale, elevation scale. Never referenced directly │
 *  │            │ by components.                                           │
 *  │ semantic   │ Alias tokens. Map primitives to intent: primary, focus   │
 *  │ (Alias)    │ ring, form-field metrics, text/surface roles.            │
 *  │ components │ Component tokens. Per-component overrides that resolve   │
 *  │ (Component)│ through the alias tier (button, card, inputtext…).       │
 *  └────────────┴──────────────────────────────────────────────────────────┘
 *
 * Every token below is emitted as a CSS custom property with the `--p-`
 * prefix (e.g. `{shadow.md}` → `var(--p-shadow-md)`), so application code
 * and wrapper components can consume the same source of truth.
 *
 * Dark mode: @primeuix/themes v3 resolves color-scheme pairs with the CSS
 * `light-dark()` function; the `darkModeSelector` configured in
 * `providePrimeNG` toggles the scheme (see app.config.ts).
 */
// `Aura as Preset` widens the primitive/semantic tiers to generic token
// sections so the custom `brand`, `space` and `shadow` groups type-check;
// component tokens remain strictly typed. At runtime definePreset is a deep
// merge, and every primitive group is emitted as CSS variables.
export const ScwPreset = definePreset(Aura as Preset, {
  // ── Tier 1: Global (primitive) tokens ─────────────────────────────────
  primitive: {
    // Brand ramp — the only place raw brand hex values may live.
    brand: {
      50: '#eef5ff',
      100: '#d9e8ff',
      200: '#bcd7ff',
      300: '#8ebdff',
      400: '#5998ff',
      500: '#3272fc',
      600: '#1b51f1',
      700: '#143dde',
      800: '#1733b4',
      900: '#19308d',
      950: '#141f56',
    },
    // Radius scale (overrides Aura's defaults so the whole theme sharpens
    // or softens from one place).
    borderRadius: {
      none: '0',
      xs: '2px',
      sm: '4px',
      md: '6px',
      lg: '8px',
      xl: '12px',
    },
    // Spacing scale — consumed by component tokens and app layout code as
    // var(--p-space-*). Matches the Figma "Spacing" variable collection.
    space: {
      '2xs': '0.25rem',
      xs: '0.5rem',
      sm: '0.75rem',
      md: '1rem',
      lg: '1.5rem',
      xl: '2rem',
      '2xl': '3rem',
    },
    // Elevation scale — consumed as var(--p-shadow-*).
    shadow: {
      none: 'none',
      xs: '0 1px 2px 0 rgba(15, 23, 42, 0.06)',
      sm: '0 1px 3px 0 rgba(15, 23, 42, 0.10), 0 1px 2px -1px rgba(15, 23, 42, 0.10)',
      md: '0 4px 6px -1px rgba(15, 23, 42, 0.10), 0 2px 4px -2px rgba(15, 23, 42, 0.10)',
      lg: '0 10px 15px -3px rgba(15, 23, 42, 0.10), 0 4px 6px -4px rgba(15, 23, 42, 0.10)',
      xl: '0 20px 25px -5px rgba(15, 23, 42, 0.12), 0 8px 10px -6px rgba(15, 23, 42, 0.12)',
    },
  },

  // ── Tier 2: Alias (semantic) tokens ───────────────────────────────────
  semantic: {
    // Primary intent resolves through the brand ramp — swapping the brand
    // ramp re-skins every PrimeNG component at once.
    primary: {
      50: '{brand.50}',
      100: '{brand.100}',
      200: '{brand.200}',
      300: '{brand.300}',
      400: '{brand.400}',
      500: '{brand.500}',
      600: '{brand.600}',
      700: '{brand.700}',
      800: '{brand.800}',
      900: '{brand.900}',
      950: '{brand.950}',
      // WCAG AA: brand.600 on white ≈ 5.9:1, white on brand.600 passes for
      // normal text; hover/active darken for persistent contrast.
      color: 'light-dark({primary.600}, {primary.300})',
      contrastColor: 'light-dark(#ffffff, {surface.900})',
      hoverColor: 'light-dark({primary.700}, {primary.200})',
      activeColor: 'light-dark({primary.800}, {primary.100})',
    },
    // Visible, offset focus indicator on every interactive component
    // (WCAG 2.4.7 / 2.4.11).
    focusRing: {
      width: '2px',
      style: 'solid',
      color: '{primary.color}',
      offset: '2px',
    },
    typography: {
      fontFamily:
        "'Inter', 'Segoe UI', system-ui, -apple-system, 'Helvetica Neue', Arial, sans-serif",
      fontSize: '0.875rem',
      fontWeight: '400',
      lineHeight: '1.5',
    },
    // Shared metrics for all form fields (inputtext, select, textarea…).
    formField: {
      paddingX: '{space.sm}',
      paddingY: '0.5rem',
      borderRadius: '{border.radius.md}',
      focusRing: {
        width: '{focus.ring.width}',
        style: '{focus.ring.style}',
        color: '{focus.ring.color}',
        offset: '{focus.ring.offset}',
        shadow: 'none',
      },
    },
    disabledOpacity: '0.6',
  },

  // ── Tier 3: Component tokens ──────────────────────────────────────────
  components: {
    button: {
      root: {
        borderRadius: '{border.radius.md}',
        gap: '{space.xs}',
        paddingX: '{space.md}',
        paddingY: '0.5625rem',
        label: {
          fontWeight: '600',
        },
        sm: {
          fontSize: '0.8125rem',
          paddingX: '{space.sm}',
          paddingY: '0.375rem',
        },
        lg: {
          fontSize: '1rem',
          paddingX: '{space.lg}',
          paddingY: '0.75rem',
        },
        raisedShadow: '{shadow.sm}',
      },
    },
    inputtext: {
      root: {
        shadow: 'none',
      },
    },
    card: {
      root: {
        borderRadius: '{border.radius.xl}',
        shadow: '{shadow.sm}',
      },
      body: {
        padding: '{space.lg}',
        gap: '{space.sm}',
      },
      title: {
        fontSize: '1.125rem',
        fontWeight: '600',
      },
      subtitle: {
        color: '{text.muted.color}',
        fontSize: '0.875rem',
        fontWeight: '400',
      },
    },
  },
});

/**
 * Shared PrimeNG theme options. Used by both the application bootstrap
 * (app.config.ts) and the Storybook preview so the canvas renders with the
 * exact same theme configuration as the product.
 */
export const scwThemeOptions = {
  // Opt-in dark mode: add the `scw-dark` class to <html> (or any ancestor).
  darkModeSelector: '.scw-dark',
  cssLayer: {
    name: 'primeng',
    order: 'app-reset, primeng, app',
  },
} as const;
