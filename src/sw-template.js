/* Lucky Little Day service worker (generated at build time from src/sw-template.js). */
const VERSION = "__VERSION__";
const CACHE = `lld-${VERSION}`;
const PRECACHE = __PRECACHE__;

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => Promise.all(PRECACHE.map((u) => c.add(u).catch(() => undefined)))));
});
self.addEventListener("activate", (e) => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k.startsWith("lld-") && k !== CACHE && k !== "lld-runtime") await caches.delete(k);
    await self.clients.claim();
  })());
});
self.addEventListener("message", (e) => { if (e.data === "skip-waiting") self.skipWaiting(); });

/** Never cache: other origins (the app handles API fallbacks itself), anything authorized, console endpoints, non-GET. */
function neverCache(req, url) {
  return req.method !== "GET" || url.origin !== self.location.origin || req.headers.has("authorization") ||
    url.pathname.startsWith("/api/agents") || url.pathname.startsWith("/.netlify/");
}

self.addEventListener("fetch", (e) => {
  const req = e.request;
  const url = new URL(req.url);
  if (neverCache(req, url)) return;
  if (req.mode === "navigate") { e.respondWith(networkFirstPage(req, url)); return; }
  if (url.pathname === "/api/quests") { e.respondWith(staleWhileRevalidate(req)); return; }
  e.respondWith(caches.match(req).then((hit) => hit || fetch(req).then((res) => {
    if (res.ok && res.type === "basic") { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(req, copy)); }
    return res;
  })));
});

async function networkFirstPage(req, url) {
  try {
    const res = await fetch(req, { signal: AbortSignal.timeout(4000) });
    if (res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(url.pathname, copy)); }
    return res;
  } catch {
    return (await caches.match(url.pathname)) || (await caches.match(url.pathname + "/")) || (await caches.match("/"));
  }
}
async function staleWhileRevalidate(req) {
  const cache = await caches.open("lld-runtime");
  const hit = await cache.match(req);
  const net = fetch(req).then((res) => { if (res.ok) cache.put(req, res.clone()); return res; }).catch(() => null);
  return hit || (await net) || new Response(JSON.stringify({ quests: [] }), { headers: { "content-type": "application/json" } });
}
