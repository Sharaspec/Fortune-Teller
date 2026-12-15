/**
 * Example 1: check the cozy pastel palette against WCAG AA (the values Apple's
 * Accessibility Inspector uses: 4.5:1 for text up to 17 pt, 3:1 for 18 pt+ or bold,
 * and 3:1 for icons / focus rings / non-text UI).
 *
 * Contrast formula: WCAG 2.x relative luminance.
 * Also checks the "glass" case: plum text over a 55% lavender tint composited on
 * the cream background and on a busy, saturated background (worst case).
 *
 * Run: node knowledge/ui-designer-apple-liquid-glass/examples/01-contrast-check.ts
 */
import assert from "node:assert/strict";

const T = { cream: "#FFF8F1", peach: "#FFD8C2", mint: "#CDEFE3", lavender: "#DCD3F5", plum: "#3B2A4A", gold: "#C9963A" };

type RGB = [number, number, number];
const hex = (h: string): RGB => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)) as RGB;
const lin = (c: number) => { const s = c / 255; return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4; };
const lum = ([r, g, b]: RGB) => 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
export const contrast = (a: RGB, b: RGB) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
const mix = (top: RGB, bottom: RGB, alpha: number): RGB => top.map((t, i) => Math.round(t * alpha + bottom[i] * (1 - alpha))) as RGB;

const rows: [string, number, number][] = [];
function check(label: string, fg: RGB, bg: RGB, min: number) {
  const c = contrast(fg, bg);
  rows.push([label, c, min]);
  assert.ok(c >= min, `${label}: ${c.toFixed(2)} < ${min}`);
}

// Body text: plum on every surface
for (const s of ["cream", "peach", "mint", "lavender"] as const) check(`plum text on ${s}`, hex(T.plum), hex(T[s]), 4.5);
// Glass: 55% lavender over cream, and over a saturated hot-pink photo pixel (worst case behind the tab bar)
check("plum on lavender glass over cream", hex(T.plum), mix(hex(T.lavender), hex(T.cream), 0.55), 4.5);
check("plum on lavender glass over busy content", hex(T.plum), mix(hex(T.lavender), hex("#E0457B"), 0.55), 4.5);
// Gold is decoration only: confirm it FAILS as text, so the rule "never text" is justified.
const goldOnCream = contrast(hex(T.gold), hex(T.cream));
assert.ok(goldOnCream < 4.5, "gold must not be used for text");
// Focus ring (non-text, 3:1): plum ring on cream
check("plum focus ring on cream", hex(T.plum), hex(T.cream), 3);

for (const [label, c, min] of rows) console.log(`${c.toFixed(2).padStart(6)} : 1  (min ${min})  ${label}`);
console.log(`  ${goldOnCream.toFixed(2)} : 1  gold on cream → decoration only, never text`);
console.log("01-contrast-check: all checks passed");
