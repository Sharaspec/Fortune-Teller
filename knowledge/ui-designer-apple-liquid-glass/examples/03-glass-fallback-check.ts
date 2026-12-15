/**
 * Example 3: render the glass tab bar in Chromium and prove:
 * - glass is applied by default (backdrop-filter set, translucent background)
 * - the in-app "Reduce transparency" toggle makes it solid (no backdrop-filter, opaque)
 * - every tab is at least 44×44 CSS px (HIG default control size)
 * - Reduce Motion shortens the reveal duration token from 1800 ms to 200 ms
 * It also saves two screenshots next to this file's scratch output for visual review.
 *
 * Run: node knowledge/ui-designer-apple-liquid-glass/examples/03-glass-fallback-check.ts [outDir]
 */
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import os from "node:os";

const require = createRequire(import.meta.url);
const { chromium, devices } = require("playwright");
const outDir = process.argv[2] ?? os.tmpdir();
const url = new URL("./02-glass-tab-bar.html", import.meta.url).href;

const browser = await chromium.launch();
try {
  const page = await (await browser.newContext({ ...devices["iPhone 13"] })).newPage();
  await page.goto(url);
  const glass = await page.$eval(".tabbar", (e: Element) => {
    const s = getComputedStyle(e);
    return { filter: s.backdropFilter || (s as any).webkitBackdropFilter, bg: s.backgroundColor };
  });
  assert.match(glass.filter, /blur\(18px\)/, "glass blur applied");
  assert.match(glass.bg, /oklab|rgba|color\(/, `translucent background (${glass.bg})`);
  await page.screenshot({ path: `${outDir}/glass-tabbar-default.png` });

  const sizes = await page.$$eval(".tab", (els: Element[]) => els.map((e) => { const r = e.getBoundingClientRect(); return [r.width, r.height]; }));
  for (const [w, h] of sizes) assert.ok(w >= 44 && h >= 44, `tab ${w}×${h} must be ≥ 44×44`);

  await page.evaluate(() => document.documentElement.setAttribute("data-reduce-transparency", ""));
  const solid = await page.$eval(".tabbar", (e: Element) => { const s = getComputedStyle(e); return { filter: s.backdropFilter, bg: s.backgroundColor }; });
  assert.equal(solid.filter, "none", "toggle removes blur");
  assert.equal(solid.bg, "rgb(220, 211, 245)", "solid lavender fallback");
  await page.screenshot({ path: `${outDir}/glass-tabbar-reduced-transparency.png` });

  const dur = async () => page.$eval(".stardust", (e: Element) => getComputedStyle(e).transitionDuration.split(",")[0].trim());
  assert.equal(await dur(), "1.8s");
  await page.emulateMedia({ reducedMotion: "reduce" });
  assert.equal(await dur(), "0.2s");
  console.log(`tabs: ${sizes.map(([w, h]) => `${Math.round(w)}×${Math.round(h)}`).join(", ")}; screenshots in ${outDir}`);
  console.log("03-glass-fallback-check: all checks passed");
} finally {
  await browser.close();
}
