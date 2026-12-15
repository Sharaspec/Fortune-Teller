/**
 * Example 3: an axe accessibility scan of the Globe fixture, before and after a reveal,
 * failing on serious/critical WCAG A/AA violations.
 *
 * In the project use `@playwright/test` + `@axe-core/playwright` (`new AxeBuilder({ page })
 * .withTags([...]).analyze()`). This example injects `axe-core` directly so it runs with the
 * pre-installed Playwright library. It needs the `axe-core` package:
 *   npm i -D axe-core        (or set NODE_PATH to a folder that has it)
 *
 * It also proves the gate works by scanning a deliberately broken page.
 *
 * Run: node knowledge/qa-engineer/examples/03-axe-scan.ts
 */
import assert from "node:assert/strict";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const { chromium } = require("playwright");
let axePath: string;
try { axePath = require.resolve("axe-core/axe.min.js", { paths: [process.cwd(), ...(process.env.NODE_PATH ?? "").split(":")] }); }
catch { console.error("axe-core not found: run `npm i -D axe-core` (or set NODE_PATH)"); process.exit(2); }

const TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];
async function scan(page: any) {
  await page.addScriptTag({ path: axePath });
  const res = await page.evaluate(async (tags: string[]) => (window as any).axe.run(document, { runOnly: { type: "tag", values: tags } }), TAGS);
  return (res.violations as { id: string; impact: string }[]).filter((v) => v.impact === "serious" || v.impact === "critical");
}

const browser = await chromium.launch();
try {
  const page = await browser.newPage();
  await page.route("https://api.adviceslip.com/**", (r: any) => r.fulfill({ json: { slip: { id: 1, advice: "Drink some water." } } }));
  await page.goto(new URL("./fixtures/globe.html", import.meta.url).href);
  await page.emulateMedia({ reducedMotion: "reduce" });
  assert.deepEqual(await scan(page), [], "before reveal");
  await page.click("#reveal");
  await page.waitForFunction(() => document.getElementById("answer")!.textContent !== "");
  assert.deepEqual(await scan(page), [], "after reveal (axe scans the page in its current state)");

  // The gate must catch real problems: unlabeled input + low-contrast text + image without alt.
  await page.setContent(`<html lang="en"><body><main><h1>x</h1><input type="text"><p style="color:#eee;background:#fff">faint</p><img src="data:image/gif;base64,R0lGODlhAQABAAAAACw="></main></body></html>`);
  const bad = await scan(page);
  const ids = bad.map((v) => v.id).sort();
  assert.ok(ids.includes("label") && ids.includes("color-contrast") && ids.includes("image-alt"), `caught: ${ids}`);
  console.log(`03-axe-scan: fixture clean before and after reveal; broken page caught: ${ids.join(", ")}`);
} finally {
  await browser.close();
}
