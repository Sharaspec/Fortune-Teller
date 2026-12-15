---
name: caching-strategy
description: "What to cache where in Lucky Little Day (CDN, Netlify Blobs, service worker, localStorage) and what must never be cached. Use when adding caching or a new endpoint."
user-invocable: false
---

# Caching strategy (S15)

Roster skill S15 in `docs/expert-roster.md`. Used by: **free-api-integrator** (lead), pwa-mobile-engineer, netlify-engineer, security-engineer.

| Data | Where | Policy |
|---|---|---|
| App shell, icons, backup JSON | Service worker precache | Versioned by build hash |
| `/api/quests` catalogue | Blobs (≤ 24 h) + CDN (`s-maxage=86400, stale-while-revalidate=604800`) + SW stale-while-revalidate | Last good copy on failure |
| Advice Slip, Useless Facts | Network-first, 4 s timeout | **Never reuse a random result** (looks broken) |
| Daily tip | `localStorage` `tip:YYYY-MM-DD` (local date) | One per day |
| `/api/agents/*`, any request with `Authorization` | **Never cached** anywhere | `Cache-Control: no-store` |
| Supabase (`https://<project-ref>.supabase.co/auth/v1/*`, `/rest/v1/*`), auth callback URLs with `code`/`token_hash` | **Never cached** by the SW or CDN | Network only |
| `sw.js` | — | `Cache-Control: no-cache` |
