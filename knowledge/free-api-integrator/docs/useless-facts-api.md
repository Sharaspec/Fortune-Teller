# Useless Facts API (v2)

- **Source:** <https://uselessfacts.jsph.pl/> (official docs page)
- **Retrieved:** 2026-12-15, plus live calls the same day (marked **live**)

## Endpoints (quoted from "Usage")
- "`GET /api/v2/facts/random` get random useless fact"
- "`GET /api/v2/facts/today` get today's useless fact"
- Language: "Append `?language=en` or `?language=de` … Currently supported languages are `en` and `de`."
- Content type: "Using the `Accept` header, you can request a specific format. Currently supported are `application/json` (default) and `text/plain`."
- "APIv1 is no longer supported. The server will respond with a `308` status code and the target URL in the `Location` header." → use v2 only.

## Response fields (live)
```json
{"id":"7b5755a7ba9e53048ae26bc77c8236f6",
 "text":"Kelsey Grammar sings and plays the piano for the theme song of Fraiser.",
 "source":"djtech.net",
 "source_url":"http://www.djtech.net/humor/useless_facts.htm",
 "language":"en",
 "permalink":"https://uselessfacts.jsph.pl/api/v2/facts/7b5755a7ba9e53048ae26bc77c8236f6"}
```
`id` is a stable 32-hex string; `permalink` returns the same fact again.

## CORS and limits (live)
- `access-control-allow-origin: *` → **call from the browser**.
- No rate limit documented. One call per cookie crack plus at most 2 retries.

## Content quality (live sample of 40 random facts, 2026-12-15)
All 40 came from `djtech.net` (a humor list). Problems seen:
- **Adult:** "'Venus observa' is the technical term for the 'missionary position.'"; "In medieval France, unfaithful wives were made to chase a chicken through town naked."
- **Myths / likely false:** "Ninety percent of all species that have become extinct have been birds."; "On a Canadian two dollar bill, the flag … is an American flag."; "It takes more calories to eat a piece of celery than the celery has in it to begin with."
- **Garbled:** "…only 10% of the brain is used it not true…"; "Most Egyptians died by the time they were 30 about 300 years ago,"
- **Risky:** "Nutmeg is extremely poisonous if injected intravenously."

→ Every API fact goes through the filter (see `content-filtering-and-backups.md`) and is labeled "Fun fact (just for fun, not checked)". Grown-up mode does **not** loosen the filter.
