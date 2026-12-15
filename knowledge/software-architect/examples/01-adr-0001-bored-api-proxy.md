# ADR-0001: Cached function proxy for the Bored API

**Status:** Accepted (2026-12-15)

## Context
The Micro Quests tab draws random quick quests from the Bored API by App Brewery. On 2026-12-15 we checked it live: it sends no `Access-Control-Allow-Origin` header (not on `GET`, not on an `OPTIONS` preflight), so browsers block direct calls. Its documentation says "API Requests are rate limited to 100 requests every 15 minutes", and the live `ratelimit-*` headers confirm a per-IP limit. Its whole catalogue is small: 181 activities, all solo ones returned by one `GET /filter?participants=1` (about 37 KB). The owner wants the public tabs to stay static and cheap, on the Netlify Free plan, with no Claude calls and no accounts. Advice Slip and Useless Facts both allow browser calls (`Access-Control-Allow-Origin: *`).

## Decision
We will add one small Netlify Function, `/api/quests`, that fetches the solo catalogue from the Bored API about once a day, filters it to quests that really take minutes (`duration === "minutes"`, `kidFriendly`, `price <= 0.1`, not denylisted), stores the result in Netlify Blobs, and serves it with CDN cache headers (`s-maxage=86400, stale-while-revalidate=604800`). The browser picks quests at random from that list. On any failure the function serves the last good copy, otherwise the bundled `quests-backup.json`. We will keep calling Advice Slip and Useless Facts directly from the browser.

## Consequences
- Quests work in every browser, and the shared function IP stays far below the 100 / 15 min limit (one upstream call per day instead of one per tap; measured: 51 requests → 1 upstream call in `knowledge/netlify-engineer/examples/01-quests-function.ts`).
- We now run one function in production, so it needs a rate limit (`config.rateLimit`), its own cache headers (Netlify custom headers don't apply to functions), and monitoring of upstream failures.
- Quests can be up to a day stale. That's fine for this content.
- The browser never calls `bored-api.appbrewery.com`, so it stays out of the CSP `connect-src`.
- If the Bored API adds CORS later, we keep the proxy anyway: it still protects the shared rate limit.
- Related: `docs/02-apis.md`, `docs/08-decisions.md` (Architecture row).
