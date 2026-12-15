# Content filtering, caching and backup lists

- **Sources:** the three API docs above (retrieved 2026-12-15), live samples taken 2026-12-15, the project's own decisions in [docs/08-decisions.md](../../../docs/08-decisions.md), and MDN [AbortController](https://developer.mozilla.org/en-US/docs/Web/API/AbortController) and [Request.cache](https://developer.mozilla.org/en-US/docs/Web/API/Request/cache) (retrieved 2026-12-15).
- **Retrieved:** 2026-12-15

## Call rules (all three APIs)
- Timeout **4 s** via `AbortController` (MDN: "The `AbortController` interface represents a controller object that allows you to abort one or more Web requests as and when desired.").
- `cache: "no-store"` on random endpoints (MDN `Request.cache`: "no-store — The browser fetches the resource from the remote server without first looking in the cache, and will not update the cache with the downloaded resource.").
- Validate the JSON shape before use. On any failure return `null` and use the backup list. **The user never sees an API error.**
- Never send user input (globe questions, to-dos, habits) to any API.

## Filter pipeline (facts; advice uses steps 1–2)
1. Shape: 20–220 characters, `language === "en"`, no URL, balanced quotes and backticks.
2. Word/topic denylist (`src/content/fact-denylist.json`, whole word, case-insensitive).
3. Blocked ids (`src/content/fact-blocked-ids.json`) for known myths.
4. Retry up to 2 times, then use `facts-backup.json`.
5. Label API facts "Fun fact (just for fun, not checked)"; only backup facts get "Fun fact ✓".

## Quest filter (Bored)
`duration === "minutes"`, `participants === 1`, `kidFriendly === true`, `price <= 0.1`, `key` not in `quest-denied-keys.json`; reword with `quest-overrides.json` (time-boxed: "Tidy one drawer for 5 minutes").

## Backup lists (bundled, precached by the service worker)
| File | Target size |
|---|---|
| `advice-backup.json` | 60–100 |
| `facts-backup.json` | 60–100, each with `sourceUrl` and `checkedOn` |
| `quests-backup.json` | 60+ |
| `globe-answers.json` / `fortunes.json` | 60–100 / 150–250 (our own, not API) |

## Caching summary
| Data | Policy |
|---|---|
| Advice, facts | Network-first, never reuse a random result |
| `/api/quests` | Blobs (≤ 24 h) + `Netlify-CDN-Cache-Control: public, s-maxage=86400, stale-while-revalidate=604800` + `Cache-Control: public, max-age=3600` |
| Daily tip | `localStorage` per local date |

## Live check of the filter (2026-12-15, `examples/02-fact-filter.ts`)
8 live facts: 7 passed, 1 rejected (too long). One fact that **passed** is a well-known myth: "When you sneeze, all your bodily functions stop even your heart." A word filter cannot catch myths. That is why API facts are labeled "not checked", why reviewers add myth ids to `fact-blocked-ids.json`, and why only `facts-backup.json` facts (with a source) get "Fun fact ✓".

The same day, `examples/03-quest-catalogue.ts` built a live catalogue of **71 quests** from one Bored API call (rate limit remaining: 96 of 100).
