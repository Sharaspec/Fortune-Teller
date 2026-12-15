# 2. The three free APIs

All three APIs need no key. We read each one's official docs and **called each one live on 2026-12-15** to check response shape, CORS headers and rate-limit headers. Summary:

| API | Used for | CORS for browsers | Documented limit | Call from | Backup |
|---|---|---|---|---|---|
| Advice Slip | Globe advice, daily tip | ✅ `access-control-allow-origin: *` | None stated; responses cached **2 s** | **Browser** | `src/content/advice-backup.json` |
| Useless Facts | Cookie fun fact | ✅ `access-control-allow-origin: *` | None stated | **Browser** | `src/content/facts-backup.json` |
| Bored API (App Brewery) | Quick quests | ❌ **no CORS header** (also none on `OPTIONS`) | **100 requests per 15 min**, per client IP (`ratelimit-*` headers) | **Netlify Function** (required) | `src/content/quests-backup.json` |

Every call uses a **timeout of 4 s** (`AbortController`). On timeout, error, bad JSON or a rejected result, the app uses the backup list. The user never sees an error, only a different (still good) result.

---

## 2.1 Advice Slip JSON API

Docs: <https://api.adviceslip.com/>

| Endpoint | Notes |
|---|---|
| `GET https://api.adviceslip.com/advice` | Random slip. *"Advice is cached for 2 seconds. Any repeat-request within 2 seconds will return the same piece of advice."* |
| `GET /advice/{id}` | By id. A missing id returns **HTTP 200** with `{"message":{"type":"error","text":"Advice slip not found."}}` (checked live). |
| `GET /advice/search/{query}` | Search. E.g. `luck` returns 1 slip. |
| `GET /daily_adviceslip.rss` | One random slip per day (RSS, `cache-control: max-age=60`, CORS allowed). |

**Live findings**
- The real response uses **`slip.id`**, not `slip_id` as the docs say: `{"slip": { "id": 95, "advice": "Good advice is something a man gives…"}}`. Parse both.
- Errors come back as **HTTP 200 with a `message` object**, so check the body, not only the status.
- Headers: `cache-control: max-age=2`, `access-control-allow-origin: *`, `access-control-allow-methods: GET, OPTIONS`.

**How we use it**
- **Globe:** call on each reveal. Because of the 2-second server cache, two fast shakes can return the same advice. If the new advice equals the last one, try once more after 2.1 s *or* use a backup item (preferred: instant).
- **Daily tip:** call once per local day and store the result (see [01-product-and-tabs.md](01-product-and-tabs.md)). We prefer this over the RSS feed because the RSS changes on the UTC day boundary, not the user's.
- Some old slips have dated wording. Run the same word filter as facts.
- Send the request with `cache: "no-store"` so the browser HTTP cache does not add to the repeat.

---

## 2.2 Useless Facts API

Docs: <https://uselessfacts.jsph.pl/>

| Endpoint | Notes |
|---|---|
| `GET /api/v2/facts/random?language=en` | Random fact |
| `GET /api/v2/facts/today?language=en` | Today's fact (same for everyone) |
| `Accept: application/json` (default) or `text/plain` | |
| API v1 | Deprecated. Returns 308 to v2. Use v2 only. |

**Live response:**
```json
{"id":"7b5755a7ba9e53048ae26bc77c8236f6",
 "text":"Kelsey Grammar sings and plays the piano for the theme song of Fraiser.",
 "source":"djtech.net",
 "source_url":"http://www.djtech.net/humor/useless_facts.htm",
 "language":"en",
 "permalink":"https://uselessfacts.jsph.pl/api/v2/facts/7b5755a7ba9e53048ae26bc77c8236f6"}
```

**Quality warning:** in a 40-call sample, all facts came from one humor site, and several were adult, false or garbled. The filter pipeline and labeling are in [01-product-and-tabs.md §1.3](01-product-and-tabs.md#keeping-fun-facts-true-and-family-friendly). Note also that the sample text itself has typos ("Grammar" for Grammer, "Fraiser").

No rate limit is documented. Keep it to **one call per cookie crack** (plus at most 2 retries after filtering).

---

## 2.3 Bored API by App Brewery

Docs: <https://bored-api.appbrewery.com/>. *"This is a teaching tool for students of the App Brewery. API Requests are rate limited to 100 requests every 15 minutes."*

| Endpoint | Notes |
|---|---|
| `GET /random` | One random activity |
| `GET /filter?type=…&participants=…` | List. `type` ∈ education, recreational, social, charity, cooking, relaxation, busywork. `participants` ∈ 1,2,3,4,5,6,8 |
| `GET /activity/{key}` | By key |

Activity shape (live): `activity, availability, type, participants, price, accessibility, duration ("minutes"|"hours"|"days"|"weeks"), kidFriendly, link, key`.

**Live findings (2026-12-15)**
- **No `Access-Control-Allow-Origin` header** on `GET` or on an `OPTIONS` preflight, so **browsers block direct calls**. We must proxy through a Netlify Function.
- Headers `ratelimit-limit: 100`, `ratelimit-remaining`, `ratelimit-reset` (seconds). Hosted on Heroku behind Cloudflare.
- The whole catalogue is small: **181 unique activities** across the 7 types. 105 are `minutes`, 69 `hours`, 5 `days`, 2 `weeks`. `GET /filter?participants=1` returns all solo ones in **one call (~37 KB)**.
- **The rate limit is per client IP, and our function's egress IPs are shared by every visitor.** Calling Bored once per user tap would hit 100/15 min quickly.

**Design: cache the catalogue, pick randomly on the client**

```
Browser ── GET /api/quests ──► Netlify Function "quests"
                                 │ 1. read Netlify Blobs "quests/catalogue" (≤ 24 h old)? return it
                                 │ 2. else GET bored-api…/filter?participants=1 (4 s timeout)
                                 │    → filter (minutes, kidFriendly, price ≤ 0.1, not in denylist)
                                 │    → apply our overrides (time-boxed wording)
                                 │    → save to Blobs, return
                                 │ 3. on any error: return last good Blobs copy, else bundled backup
                                 ▼
          Response JSON (≈ 70 quests) + Cache-Control: public, max-age=3600
          + Netlify-CDN-Cache-Control: public, s-maxage=86400, stale-while-revalidate=604800
```

The browser stores the list and draws random quests locally, avoiding the last 10 shown. Result: **about 1 Bored request per day for the whole site**, far under the limit, and quests still work offline.

---

## 2.4 Browser vs. Netlify Function: decision

| | Advice Slip | Useless Facts | Bored |
|---|---|---|---|
| CORS OK? | Yes | Yes | **No** |
| Need a secret? | No | No | No |
| Shared-IP rate limit risk if proxied? | n/a | n/a | Yes, so cache |
| **Decision** | Browser direct | Browser direct | Function + cache |

Calling the CORS-friendly APIs directly keeps the site static, cheap and fast, and avoids putting every visitor's traffic behind one IP. If either API later removes CORS, the same proxy-and-cache pattern can be added in an hour.

**Content-Security-Policy** must allow them: `connect-src 'self' https://api.adviceslip.com https://uselessfacts.jsph.pl` (plus Supabase once added, see [05-agent-console.md](05-agent-console.md)).

**Service worker:** use network-first with the 4 s timeout for these two APIs. Do **not** cache their random responses for reuse, because cached randomness looks broken. The backup lists are precached with the app shell, so offline still works.

---

## 2.5 Backup lists (required for every API)

| File | Size target | Rules |
|---|---|---|
| `src/content/globe-answers.json` | 60–100 | Original. 3 moods. ≤ 60 chars |
| `src/content/fortunes.json` | 150–250 | Original. ≤ 120 chars |
| `src/content/advice-backup.json` | 60–100 | Original or public-domain. Family-friendly. Used for globe advice **and** daily tip |
| `src/content/facts-backup.json` | 60–100 | Each with `sourceUrl` checked by a person |
| `src/content/quests-backup.json` | 60+ | 1–10 min, solo, free, kid-safe |
| `src/content/quest-overrides.json` | as needed | Bored `key` → shorter, time-boxed wording |
| `src/content/fact-denylist.json`, `fact-blocked-ids.json`, `quest-denied-keys.json` | as needed | Reviewable filter data |

All content files are **plain JSON in the repo**. They are good targets for content agents to edit through the Agent Console, because they are on the path allow-list (see [05-agent-console.md](05-agent-console.md)).

---

## Sources
- Advice Slip API docs, <https://api.adviceslip.com/>
- Useless Facts docs, <https://uselessfacts.jsph.pl/>
- Bored API docs, <https://bored-api.appbrewery.com/>
- Live calls by the research agent on 2026-12-15 (`curl -D -` with an `Origin` header; 40 random facts sampled; the full Bored catalogue fetched by type)
- Netlify, [Caching overview](https://docs.netlify.com/build/caching/caching-overview/) and [Netlify Blobs](https://docs.netlify.com/build/data-and-storage/netlify-blobs/)
