/**
 * Example 3: a minimal service worker that precaches the shell and backup lists,
 * then a real Chromium run that goes OFFLINE and reloads to prove the app still works.
 *
 * Shows: versioned precache in `install`, old-cache cleanup in `activate`,
 * network-first navigations with cache fallback, never caching /api/agents/*.
 *
 * Run: node knowledge/pwa-mobile-engineer/examples/03-offline-service-worker.ts
 */
import assert from "node:assert/strict";
import http from "node:http";
import { createRequire } from "node:module";
import type { AddressInfo } from "node:net";

const require = createRequire(import.meta.url);
const { chromium } = require("playwright");

const SW = `
const CACHE = "lld-shell-v1";
const SHELL = ["/", "/app.js", "/content/fortunes.json"];
self.addEventListener("install", (e) => e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL))));
self.addEventListener("activate", (e) => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k !== CACHE) await caches.delete(k);
  await self.clients.claim();
})()));
self.addEventListener("fetch", (e) => {
  const url = new URL(e.request.url);
  if (url.pathname.startsWith("/api/agents/") || e.request.headers.has("Authorization")) return; // never cache
  if (e.request.mode === "navigate") {
    e.respondWith(fetch(e.request).catch(() => caches.match("/")));
    return;
  }
  e.respondWith(caches.match(e.request).then((hit) => hit || fetch(e.request)));
});`;
const HTML = `<!doctype html><html lang="en"><head><link rel="manifest" href="/manifest.webmanifest"></head>
<body><h1>Lucky Little Day</h1><p id="fortune">…</p><script src="/app.js"></script></body></html>`;
const APP = `
navigator.serviceWorker.register("/sw.js");
fetch("/content/fortunes.json").then((r) => r.json()).then((list) => {
  document.getElementById("fortune").textContent = list[0].text; // textContent, never innerHTML
});`;
const FORTUNES = JSON.stringify([{ id: "fortune-0001", text: "A small kindness you forgot about is still traveling." }]);

const server = http.createServer((req, res) => {
  const map: Record<string, [string, string]> = {
    "/": ["text/html", HTML], "/app.js": ["text/javascript", APP], "/sw.js": ["text/javascript", SW],
    "/content/fortunes.json": ["application/json", FORTUNES], "/manifest.webmanifest": ["application/manifest+json", "{}"],
  };
  const hit = map[req.url ?? ""];
  if (!hit) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { "content-type": hit[0], "cache-control": req.url === "/sw.js" ? "no-cache" : "no-store" });
  res.end(hit[1]);
});
await new Promise<void>((r) => server.listen(0, "127.0.0.1", r));
const origin = `http://localhost:${(server.address() as AddressInfo).port}`; // localhost is a secure context

const browser = await chromium.launch();
try {
  const context = await browser.newContext();
  const page = await context.newPage();
  await page.goto(origin + "/");
  await page.waitForFunction(() => navigator.serviceWorker.controller !== null || navigator.serviceWorker.ready.then(() => true));
  await page.evaluate(() => navigator.serviceWorker.ready);
  await page.reload(); // now controlled by the service worker
  await page.waitForFunction(() => navigator.serviceWorker.controller !== null);
  assert.equal(await page.textContent("#fortune"), "A small kindness you forgot about is still traveling.");

  await context.setOffline(true);
  await page.reload();
  await page.waitForFunction(() => document.getElementById("fortune")?.textContent !== "…");
  assert.equal(await page.textContent("h1"), "Lucky Little Day", "shell served from cache while offline");
  assert.equal(await page.textContent("#fortune"), "A small kindness you forgot about is still traveling.", "backup list served from cache");
  const cached = await page.evaluate(async () => (await caches.keys()));
  assert.deepEqual(cached, ["lld-shell-v1"]);
  console.log("03-offline-service-worker: all checks passed (worked offline after first visit)");
} finally {
  await browser.close();
  server.close();
}
