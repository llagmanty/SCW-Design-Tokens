/**
 * Generates `design-tokens/figma.tokens.json` from the theme preset
 * (src/app/theme/scw.preset.ts) in W3C Design Tokens (DTCG) format, the
 * format understood by Figma variable importers (e.g. Tokens Studio).
 *
 * The preset is the single source of truth — this file is generated.
 *
 *   node scripts/generate-figma-tokens.mjs           # write the file
 *   node scripts/generate-figma-tokens.mjs --check   # fail if out of date (CI)
 *
 * Mapping (Figma variable collection ← token set here ← preset tier):
 *   Global / Primitives   ← "global"      ← preset.primitive
 *   Alias (mode: Light)   ← "alias/light" ← preset.semantic (light side)
 *   Alias (mode: Dark)    ← "alias/dark"  ← preset.semantic (dark side)
 *   Component             ← "component/*" ← preset.components
 *
 * Value translation:
 *   {brand.500}        → {global.brand.500}          (DTCG alias)
 *   light-dark(a, b)   → a in alias/light, b in alias/dark
 *   #rrggbb / rem / px → literal $value with inferred $type
 */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const repoRoot = join(dirname(fileURLToPath(import.meta.url)), '..');
const { ScwPreset } = await import(join(repoRoot, 'src/app/theme/scw.preset.ts'));

const OUT_FILE = join(repoRoot, 'design-tokens', 'figma.tokens.json');

// ── helpers ─────────────────────────────────────────────────────────────

const LIGHT_DARK = /^light-dark\((.*)\)$/s;

/** Split "a, b" at the top-level comma (values may contain nested parens). */
function splitTopLevel(input) {
  let depth = 0;
  for (let i = 0; i < input.length; i++) {
    const ch = input[i];
    if (ch === '(') depth++;
    else if (ch === ')') depth--;
    else if (ch === ',' && depth === 0) {
      return [input.slice(0, i).trim(), input.slice(i + 1).trim()];
    }
  }
  return [input.trim(), input.trim()];
}

/** Preset tiers that DTCG aliases resolve into, in lookup order. */
const REF_ROOTS = [
  { set: 'global', tree: () => ScwPreset.primitive },
  { set: 'alias', tree: () => ScwPreset.semantic },
  { set: 'component', tree: () => ScwPreset.components },
];

/**
 * PrimeNG refs use dotted forms of camelCase keys ({focus.ring.width} →
 * focusRing.width, {border.radius.md} → borderRadius.md). Greedily join
 * consecutive segments (longest first) to find the real key path.
 */
function resolveSegments(tree, segs) {
  if (segs.length === 0) return [];
  if (tree == null || typeof tree !== 'object') return undefined;
  for (let take = segs.length; take >= 1; take--) {
    const head = segs
      .slice(0, take)
      .map((s, i) => (i === 0 ? s : s[0].toUpperCase() + s.slice(1)))
      .join('');
    if (head in tree) {
      const rest = resolveSegments(tree[head], segs.slice(take));
      if (rest !== undefined) return [head, ...rest];
    }
  }
  return undefined;
}

/** `{brand.500}` → `{global.brand.500}`; `{focus.ring.width}` → `{alias.focusRing.width}`. */
function toDtcgRef(ref) {
  const segs = ref.slice(1, -1).split('.');
  for (const root of REF_ROOTS) {
    // Component refs elide the "root" level ({datatable.border.color} →
    // datatable.root.borderColor), so try both shapes.
    const candidates = [segs, [segs[0], 'root', ...segs.slice(1)]];
    for (const candidate of candidates) {
      const match = resolveSegments(root.tree(), candidate);
      if (match !== undefined) return `{${root.set}.${match.join('.')}}`;
    }
  }
  // Reference into a token this preset doesn't define — keep the raw path
  // so the intent stays visible in Figma even without a resolvable target.
  return `{${segs.join('.')}}`;
}

/** Translate one preset value into { light, dark } DTCG values. */
function translate(value) {
  const str = String(value).trim();
  const ld = str.match(LIGHT_DARK);
  if (ld) {
    const [light, dark] = splitTopLevel(ld[1]);
    return { light: translateSide(light), dark: translateSide(dark) };
  }
  const both = translateSide(str);
  return { light: both, dark: both };
}

function translateSide(str) {
  return str.replace(/\{([^}]+)\}/g, (m) => toDtcgRef(m));
}

function inferType(pathKeys, value) {
  const str = String(value);
  const leaf = pathKeys[pathKeys.length - 1].toLowerCase();
  if (pathKeys.includes('shadow') || leaf === 'shadow' || leaf === 'raisedshadow') return 'shadow';
  if (/^#([0-9a-f]{3,8})$/i.test(str) || /(^|\.)(color|background)$/i.test(leaf)) return 'color';
  if (str.startsWith('{')) {
    // Alias: inherit the referenced token's type; color for color-ish paths.
    return /color|brand|primary|surface|red|green|text/i.test(str) ? 'color' : 'dimension';
  }
  if (/^-?[\d.]+(px|rem|em)$/.test(str)) return 'dimension';
  if (/fontfamily/i.test(leaf)) return 'fontFamily';
  if (/fontweight/i.test(leaf)) return 'fontWeight';
  if (/^-?[\d.]+$/.test(str)) return 'number';
  return 'string';
}

/**
 * Recursively convert a preset subtree into a pair of DTCG groups.
 * Returns { light, dark }; identical objects when no light-dark() is used.
 */
function convertTree(tree, pathKeys = []) {
  const light = {};
  const dark = {};
  for (const [key, value] of Object.entries(tree)) {
    const path = [...pathKeys, key];
    if (value !== null && typeof value === 'object') {
      const child = convertTree(value, path);
      light[key] = child.light;
      dark[key] = child.dark;
    } else {
      const { light: lv, dark: dv } = translate(value);
      const $type = inferType(path, lv);
      light[key] = { $type, $value: lv };
      dark[key] = { $type, $value: dv };
    }
  }
  return { light, dark };
}

// ── build the document ──────────────────────────────────────────────────

const primitives = convertTree(ScwPreset.primitive).light; // primitives are mode-less
const semantic = convertTree(ScwPreset.semantic);
const components = convertTree(ScwPreset.components).light; // component tokens alias into semantic

const document = {
  $description:
    'GENERATED from src/app/theme/scw.preset.ts by scripts/generate-figma-tokens.mjs — do not edit by hand. ' +
    'Token sets map to Figma variable collections: global → Primitives, alias/* → Alias collection modes (Light/Dark), component/* → Component collection.',
  global: primitives,
  'alias/light': semantic.light,
  'alias/dark': semantic.dark,
  component: components,
  $metadata: {
    tokenSetOrder: ['global', 'alias/light', 'alias/dark', 'component'],
  },
};

const json = JSON.stringify(document, null, 2) + '\n';

if (process.argv.includes('--check')) {
  let current = null;
  try {
    current = readFileSync(OUT_FILE, 'utf8');
  } catch {
    // missing counts as stale
  }
  if (current !== json) {
    console.error(
      `${OUT_FILE} is out of date with src/app/theme/scw.preset.ts.\n` +
        'Run: npm run tokens:figma',
    );
    process.exit(1);
  }
  console.log('figma.tokens.json is up to date.');
} else {
  mkdirSync(dirname(OUT_FILE), { recursive: true });
  writeFileSync(OUT_FILE, json);
  console.log(`Wrote ${OUT_FILE}`);
}
