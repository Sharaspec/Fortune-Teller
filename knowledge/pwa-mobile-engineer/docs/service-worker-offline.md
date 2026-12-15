# Service workers and offline operation

- **Sources:**
  - MDN, [Using Service Workers](https://developer.mozilla.org/en-US/docs/Web/API/Service_Worker_API/Using_Service_Workers) (modified 2026-09-25)
  - MDN, [Offline and background operation](https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps/Guides/Offline_and_background_operation) (modified 2026-09-13)
- **Retrieved:** 2026-12-15

## Key points (quoted)
- "A service worker functions like a proxy server, allowing you to modify requests and responses replacing them with items from its own cache."
- "You'll need to serve your code via HTTPS — Service workers are restricted to running across HTTPS for security reasons … `localhost` is considered a secure origin by browsers as well."
- Lifecycle: "An `install` event is always the first one sent to a service worker (this can be used to start the process of populating an IndexedDB, and caching site assets)." Then `activate`; "Existing documents will have to be reloaded to actually be controlled … a service worker can call `clients.claim()`."
- Updates: "When installation completes successfully, the new version waits while the old version is still controlling clients." The primary use of `activate` "is to clean up resources used in previous versions of the service worker, such as the old cache." "The new service worker can call `skipWaiting()` to ask to be activated without waiting for open pages to be closed."
- Fetch interception: "whenever the app requests a resource … the browser fires an event called `fetch` in the service worker's global scope … `respondWith()` method to send a response."
- MDN's "cache-first" strategy: "If the requested resource exists in the cache, get the resource from the cache … If the requested resource does not exist in the cache, try to fetch the resource from the network … If the resource could not be fetched, return some default fallback resource."

## Our strategy (from docs/03-pwa-installability.md)
| Request | Strategy |
|---|---|
| App shell + all `src/content/*.json` backups | Precache in `install`, versioned cache name; delete old caches in `activate` |
| Navigations | Network-first with a short timeout → cached `index.html` |
| Advice Slip, Useless Facts | Network-first, 4 s timeout, **no reuse of random results** (the app falls back to backups) |
| `/api/quests` | Stale-while-revalidate |
| `/api/agents/*`, anything with `Authorization` | **Never cached** |
- Don't call `skipWaiting()` blindly: show "New version ready, tap to refresh" and never reload during a reveal.
- Serve `sw.js` with `Cache-Control: no-cache` so updates are found.

Runnable proof (real Chromium, goes offline and reloads): [../examples/03-offline-service-worker.ts](../examples/03-offline-service-worker.ts).
