# Knowledge: netlify-engineer

Read every file here before answering, and prefer it over memory.

- `docs/functions-limits-and-api.md`: handler shape, limits table, streaming, `rateLimit`, background functions
- `docs/environment-variables-and-secrets.md`: scopes (**Pro+ only, so not on our Free plan**), Secrets Controller, deploy contexts
- `docs/netlify-blobs.md`: consistency, conditional writes (`onlyIfMatch`, `onlyIfNew`), limits, our stores
- `docs/headers-and-rate-limiting.md`: `_headers` / `netlify.toml` syntax, headers functions must set themselves, rate limits on all plans
- `examples/01-quests-function.ts`: the cached `/api/quests` function, run locally
- `examples/02-netlify.toml` + `examples/02-check-headers-and-toml.py`: a correct config and its validator
- `examples/03-idempotent-job-with-blobs.ts`: compare-and-set so retries and double clicks run a job once

Run: `node knowledge/netlify-engineer/examples/01-quests-function.ts`, `python3 knowledge/netlify-engineer/examples/02-check-headers-and-toml.py`, `node knowledge/netlify-engineer/examples/03-idempotent-job-with-blobs.ts`.
