# Bored API by App Brewery

- **Source:** <https://bored-api.appbrewery.com/> (official docs page)
- **Retrieved:** 2026-12-15, plus live calls the same day (marked **live**)

## Limits (quoted)
"This is a teaching tool for students of the App Brewery. API Requests are rate limited to 100 requests every 15 minutes."
**Live headers:** `ratelimit-limit: 100`, `ratelimit-remaining: 98`, `ratelimit-reset: 33` (seconds). Hosted on Heroku behind Cloudflare.

## Endpoints (from the docs)
| URL | Returns |
|---|---|
| `GET https://bored-api.appbrewery.com/random` | One random activity |
| `GET https://bored-api.appbrewery.com/filter?type=…&participants=…` | A list. `type` ∈ `education, recreational, social, charity, cooking, relaxation, busywork`; `participants` ∈ 1, 2, 3, 4, 5, 6, 8 |
| `GET https://bored-api.appbrewery.com/activity/{key}` | One activity by key |

## Response fields (docs example)
```json
{ "activity": "Learn Express.js", "availability": 0.25, "type": "education", "participants": 1,
  "price": 0.1, "accessibility": "Few to no challenges", "duration": "hours",
  "kidFriendly": true, "link": "https://expressjs.com/", "key": "3943506" }
```
`duration` values seen live: `minutes`, `hours`, `days`, `weeks`.

## CORS (live, important)
**No `Access-Control-Allow-Origin` header** on `GET` or on an `OPTIONS` preflight. Browsers block direct calls, so it **must** go through our Netlify Function `/api/quests`.

## Catalogue size (live)
- 181 unique activities across the 7 types: 105 `minutes`, 69 `hours`, 5 `days`, 2 `weeks`.
- `GET /filter?participants=1` returns every solo activity in **one call (~37 KB)**.
- 91 pass `duration === "minutes" && participants === 1 && kidFriendly && price <= 0.1`; about 70 remain after our key denylist.

## Why we cache
The limit is per client IP, and **our function's IP is shared by every visitor**. So `/api/quests` fetches the filtered catalogue about once a day, stores it in Netlify Blobs, serves it with CDN cache headers, and falls back to the last good copy or to `quests-backup.json`. The browser picks quests randomly from that list.
