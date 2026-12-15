/**
 * Example 1: e2e test of a Globe reveal with mocked APIs and screen-reader checks.
 *
 * Uses the plain Playwright library (pre-installed) so it runs with `node`. In the
 * project, the same steps live in a `@playwright/test` spec with `expect`.
 *
 * Covers: page.route mocks (ok, 500, slow > 4 s), iPhone emulation, the polite live
 * region text after the animation, aria-busy during the reveal, the question field
 * cleared (never stored), and that no request ever leaves for a real API.
 *
 * Run: node knowledge/qa-engineer/examples/01-mock-apis-and-live-region.ts
 */
import assert from "node:assert/strict";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const { chromium, devices } = require("playwright");
const page_url = new URL("./fixtures/globe.html", import.meta.url).href;

type Mode = "ok" | "500" | "slow";
async function revealWith(browser: any, mode: Mode) {
  const context = await browser.newContext({ ...devices["iPhone 13"] });
  const page = await context.newPage();
  const leaked: string[] = [];
  page.on("request", (r: any) => { if (/^https?:/.test(r.url()) && !r.url().includes("api.adviceslip.com")) leaked.push(r.url()); });
  await page.route("https://api.adviceslip.com/**", async (route: any) => {
    if (mode === "ok") return route.fulfill({ json: { slip: { id: 7, advice: "Drink some water." } } });
    if (mode === "500") return route.fulfill({ status: 500, body: "oops" });
    await new Promise((r) => setTimeout(r, 6000)); // slower than our 4 s timeout
    return route.fulfill({ json: { slip: { id: 8, advice: "Too late." } } }).catch(() => {});
  });
  await page.goto(page_url);
  await page.fill("#q", "Will today be good?");
  await page.click("#reveal");
  assert.equal(await page.getAttribute("#globe", "aria-busy"), "true", "busy while swirling");
  await page.waitForFunction(() => document.getElementById("status")!.textContent !== "", null, { timeout: 15000 });
  const result = {
    status: await page.textContent("#status"),
    question: await page.inputValue("#q"),
    busy: await page.getAttribute("#globe", "aria-busy"),
    live: await page.getAttribute("#status", "aria-live"),
    leaked,
  };
  await context.close();
  return result;
}

const browser = await chromium.launch();
try {
  const ok = await revealWith(browser, "ok");
  assert.equal(ok.status, "The globe says: The stars are giggling: yes. Advice: Drink some water.");
  assert.equal(ok.live, "polite");
  assert.equal(ok.busy, "false");
  assert.equal(ok.question, "", "the question is cleared and never kept");
  assert.deepEqual(ok.leaked, [], "no other network calls");

  const failed = await revealWith(browser, "500");
  assert.match(failed.status!, /Advice: Pick the smallest next step and take it\.$/, "500 → backup advice, no error shown");

  const slow = await revealWith(browser, "slow");
  assert.match(slow.status!, /Advice: Pick the smallest next step/, "slow API → 4 s timeout → backup");
  console.log("01-mock-apis-and-live-region: all checks passed (ok, 500, slow)");
} finally {
  await browser.close();
}
