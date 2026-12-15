---
name: netlify-functions
description: "How to write and configure Netlify Functions for this project, including limits, streaming, background functions and rate limits. Use when creating or changing anything in netlify/functions."
user-invocable: false
---

# Netlify Functions (S8)

Roster skill S8 in `docs/expert-roster.md`. Used by: **netlify-engineer** (lead), agent-console-engineer, free-api-integrator, software-architect, supabase-auth-engineer.

Source: <https://docs.netlify.com/build/functions/overview/> (check before big changes).
```ts
import type { Config, Context } from "@netlify/functions";
export default async (req: Request, context: Context) => Response.json({ ok: true });
export const config: Config = {
  path: "/api/quests", method: "GET",
  rateLimit: { windowLimit: 60, windowSize: 60, aggregateBy: ["ip", "domain"] },
};
```
| Limit | Value |
|---|---|
| Synchronous and streaming execution | **60 s** (streamed response up to 20 MB) |
| Background (`config.background = true`) | **15 min**; client gets an empty **202**; no streaming; payload **256 KB**; retried after 1 and 2 min on error, so make it **idempotent** |
| Buffered payload | 6 MB (≈ 4.5 MB binary) |
| Scheduled | 30 s |
- `rateLimit` goes in each function's `config` (window ≤ 180 s), **not** in `netlify.toml`.
- Secrets via `Netlify.env.get()` / `process.env`, read only inside functions. Never log them or return them. (On the Free plan env vars can't be limited to the Functions scope; see `netlify-platform`.)
- With a custom `path`, the function is not reachable at `/.netlify/functions/<name>`.
