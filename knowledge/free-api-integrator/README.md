# Knowledge: free-api-integrator

Read every file here before answering, and prefer it over memory.

- `docs/advice-slip-api.md`: endpoints, live response quirks (`id` vs `slip_id`, HTTP-200 errors), 2 s cache, CORS
- `docs/useless-facts-api.md`: v2 endpoints, fields, live content problems
- `docs/bored-api.md`: endpoints, 100 req / 15 min limit, no CORS, catalogue size
- `docs/content-filtering-and-backups.md`: timeouts, filters, backup lists, caching, live filter results
- `examples/01-advice-with-timeout-and-fallback.ts`: fetch with timeout + fallback (live)
- `examples/02-fact-filter.ts`: family-friendly fact filter tested on real bad samples (live)
- `examples/03-quest-catalogue.ts`: the cached quest catalogue logic (live)

Run an example: `node knowledge/free-api-integrator/examples/<file>.ts`. In an environment that reaches the internet through an HTTPS proxy, add `NODE_USE_ENV_PROXY=1` so Node's `fetch` uses it.
