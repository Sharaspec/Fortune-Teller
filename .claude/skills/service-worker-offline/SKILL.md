---
name: service-worker-offline
description: "The Lucky Little Day service worker: precache, runtime strategies, offline fallback and safe updates. Use when changing the service worker or anything it caches."
user-invocable: false
---

# Service worker and offline (S18)

Roster skill S18 in `docs/expert-roster.md`. Used by: **pwa-mobile-engineer** (lead), free-api-integrator, netlify-engineer, qa-engineer, supabase-auth-engineer.

- **Precache:** shell (HTML, CSS, JS), icons, fonts and **all** `src/content/*.json`, versioned by build hash.
- **Navigation:** network-first with a short timeout → cached `index.html` offline.
- **Advice Slip / Useless Facts:** network-first, 4 s timeout, no reuse of random results; the app falls back to backup lists.
- **`/api/quests`:** stale-while-revalidate.
- **Never cache** `/api/agents/*`, `/agents` data, any request with an `Authorization` header, any request to the Supabase project URL (`/auth/v1/*`, `/rest/v1/*`), or the auth callback page's URL with `code` / `token_hash` in it.
- **Updates:** new worker waits; show "New version ready, tap to refresh"; never reload during a reveal.
- `sw.js` served with `Cache-Control: no-cache`.
- Test: load once, go offline, reload, use all three tabs.
