import type { MapPalette } from './footprint-layers';

/**
 * Bridges the design tokens into the map.
 *
 * MapLibre paints on a WebGL canvas, so it cannot resolve `var(--p-primary-500)`
 * the way a DOM element can — every colour must reach it as a literal. Reading
 * the tokens at runtime keeps the map on the same palette as the rest of the
 * app, including through a theme switch, without duplicating colour values.
 *
 * ## Why the tokens are resolved through a probe element
 *
 * Reading a custom property with `getComputedStyle(...).getPropertyValue()`
 * returns its *substituted* text, not a resolved colour. The SCW preset builds
 * its light/dark pairs with CSS `light-dark()`, so that text comes back as
 * `light-dark(#f1f5f9, #f4f4f5)` — which MapLibre's style parser rejects
 * outright:
 *
 * ```
 * layers[0].paint.background-color: color expected, "light-dark(…)" found
 * ```
 *
 * Assigning the token to a real property on a real element and reading *that*
 * back makes the browser do the resolution, and it answers with a plain
 * `rgb(...)`. This works for any colour syntax the browser supports —
 * `light-dark()`, `color-mix()`, relative colours — rather than special-casing
 * the ones in use today.
 */

/** Fallbacks used before styles are attached, or in a non-DOM environment. */
const FALLBACK: MapPalette = {
  canvasBackground: '#eef2f7',
  footprintFill: '#3272fc',
  footprintLine: '#143dde',
  selectionFill: '#f59e0b',
  selectionLine: '#b45309',
  drawLine: '#1b51f1',
  hoverLine: '#19308d',
};

/**
 * Resolves the map palette from the current theme.
 *
 * Each colour comes from the token whose role matches its job on the map: the
 * primary ramp for the data, a contrasting warm hue for the selection so it
 * separates from the buildings underneath it at a glance.
 */
export function resolveMapPalette(): MapPalette {
  const probe = createProbe();
  if (!probe) {
    return FALLBACK;
  }

  try {
    const read = (token: string, fallback: string) => resolveColor(probe, token, fallback);

    return {
      // A neutral surface, so footprints read against it. Painting the canvas
      // with the footprint colour leaves the buildings invisible on their own
      // background.
      canvasBackground: read('--p-content-background', FALLBACK.canvasBackground),
      footprintFill: read('--p-primary-400', FALLBACK.footprintFill),
      footprintLine: read('--p-primary-700', FALLBACK.footprintLine),
      // Amber against the blue brand ramp: the selection has to be separable
      // from the footprints beneath it, not a lighter shade of them.
      selectionFill: read('--p-amber-500', FALLBACK.selectionFill),
      selectionLine: read('--p-amber-700', FALLBACK.selectionLine),
      drawLine: read('--p-primary-600', FALLBACK.drawLine),
      hoverLine: read('--p-primary-900', FALLBACK.hoverLine),
    };
  } finally {
    probe.remove();
  }
}

/**
 * Creates a hidden element the tokens can be resolved against.
 *
 * It has to be attached to the document — a detached element has no computed
 * style — and inherit the theme, so it goes on `<body>` where the dark-mode
 * class on `<html>` still applies.
 */
function createProbe(): HTMLElement | null {
  if (typeof document === 'undefined' || !document.body) {
    return null;
  }

  const probe = document.createElement('span');
  probe.setAttribute('aria-hidden', 'true');
  probe.style.position = 'absolute';
  probe.style.visibility = 'hidden';
  probe.style.pointerEvents = 'none';
  probe.style.width = '0';
  probe.style.height = '0';
  document.body.appendChild(probe);
  return probe;
}

/** Resolves one custom property to a concrete colour string. */
function resolveColor(probe: HTMLElement, token: string, fallback: string): string {
  probe.style.color = '';
  probe.style.color = `var(${token})`;

  // An undefined or non-colour token leaves `color` unset, and the computed
  // value falls back to whatever is inherited — which would silently paint the
  // map in the body text colour. Comparing against the inherited value first
  // tells the two cases apart.
  const resolved = getComputedStyle(probe).color;
  probe.style.color = '';
  const inherited = getComputedStyle(probe).color;

  return resolved && resolved !== inherited ? resolved : fallback;
}

/** The palette used when no document is available. */
export const FALLBACK_MAP_PALETTE = FALLBACK;
