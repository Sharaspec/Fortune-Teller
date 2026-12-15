# Advice Slip JSON API

- **Source:** <https://api.adviceslip.com/> (official docs page)
- **Retrieved:** 2026-12-15, plus live calls the same day (marked **live**)

## Endpoints (from the docs)
| Method + URL | Returns |
|---|---|
| `GET https://api.adviceslip.com/advice` | A random slip object |
| `GET https://api.adviceslip.com/advice/{slip_id}` | One slip by id |
| `GET https://api.adviceslip.com/advice/search/{query}` | A search object with `total_results`, `query`, `slips[]` |
| `GET https://api.adviceslip.com/daily_adviceslip.rss` | "a single piece of advice, chosen at random daily, in a simple RSS 2.0 format" |
All JSON endpoints accept `?callback=name` for JSONP (we don't use it).

## Caching (quoted)
"Advice is cached for 2 seconds. Any repeat-request within 2 seconds will return the same piece of advice."
**Live:** response headers `cache-control: max-age=2` and `expires` 5 s ahead; the RSS feed has `cache-control: max-age=60`.

## Response fields
Docs: slip object = `slip_id` (integer) + `advice` (string); message object = `{ "message": { "type": "notice"|"warning"|"error", "text": "…" } }`.

**Live response (differs from the docs):**
```json
{"slip": { "id": 95, "advice": "Good advice is something a man gives when he is too old to set a bad example."}}
```
- The id field is **`id`**, not `slip_id`. Parse both.
- An unknown id returns **HTTP 200** with `{"message": {"type": "error", "text": "Advice slip not found."}}`. Check the body, not only the status.
- Search returns string counts: `{"total_results": "1", "query": "luck", "slips": [{"id":16,"advice":"It's unlucky to be superstitious.","date":"2017-01-25"}]}`.

## CORS and limits (live)
- `access-control-allow-origin: *`, `access-control-allow-methods: GET, OPTIONS` → **call from the browser**.
- No rate limit is documented. The docs say it "gives out over 10 million pieces of advice every year". Be polite: one call per reveal and one per day for the daily tip.

## How Lucky Little Day uses it
- **Globe advice:** one call per reveal, 4 s timeout, `cache: "no-store"`. If the advice equals the last one (2 s cache), use a backup item instead of waiting.
- **Daily tip:** one call per **local** day, stored as `tip:YYYY-MM-DD`. Offline or failure: pick from `advice-backup.json` with a deterministic hash of the date.
- Run the word filter on advice too (some slips have dated wording).
