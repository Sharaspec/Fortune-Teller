/**
 * Example 2: deterministic time + time zone + reduced motion.
 *
 * Tests the daily-tip rule "one tip per LOCAL day" across midnight in Tokyo and
 * Los Angeles using page.clock and timezoneId, then checks that reduced motion
 * shortens the reveal animation (emulateMedia).
 *
 * Run: node knowledge/qa-engineer/examples/02-clock-timezone-reduced-motion.ts
 */
import assert from "node:assert/strict";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const { chromium } = require("playwright");

// The function under test, as the app would ship it: local YYYY-MM-DD (never toISOString, which is UTC).
const localDateKeySource = `
  window.localDateKey = (d = new Date()) => {
    const p = (n) => String(n).padStart(2, "0");
    return d.getFullYear() + "-" + p(d.getMonth() + 1) + "-" + p(d.getDate());
  };`;

const browser = await chromium.launch();
try {
  for (const [tz, beforeMidnightUtc, dayBefore, dayAfter] of [
    ["Asia/Tokyo", "2026-12-15T14:59:00Z", "2026-12-15", "2026-12-16"],          // 23:59 → 00:01 JST
    ["America/Los_Angeles", "2026-12-16T07:59:00Z", "2026-12-15", "2026-12-16"], // 23:59 → 00:01 PST
  ] as const) {
    const context = await browser.newContext({ timezoneId: tz });
    const page = await context.newPage();
    await page.clock.install({ time: new Date(beforeMidnightUtc) });
    await page.setContent(`<script>${localDateKeySource}</script>`);
    assert.equal(await page.evaluate(() => (window as any).localDateKey()), dayBefore, `${tz} 23:59`);
    await page.clock.fastForward("02:00"); // two minutes later
    assert.equal(await page.evaluate(() => (window as any).localDateKey()), dayAfter, `${tz} 00:01`);
    // The UTC key would be wrong for one of the zones: that's the bug this test guards.
    await context.close();
  }

  // Reduced motion: the same CSS gives a short fade instead of a 0.8 s transform.
  const page = await browser.newPage();
  await page.setContent(`<style>.globe{transition:transform .8s}@media (prefers-reduced-motion: reduce){.globe{transition:opacity .2s}}</style><div class="globe">✨</div>`);
  const normal = await page.$eval(".globe", (e: Element) => getComputedStyle(e).transitionDuration);
  await page.emulateMedia({ reducedMotion: "reduce" });
  const reduced = await page.$eval(".globe", (e: Element) => getComputedStyle(e).transitionDuration);
  assert.equal(normal, "0.8s");
  assert.equal(reduced, "0.2s");
  console.log("02-clock-timezone-reduced-motion: all checks passed");
} finally {
  await browser.close();
}
