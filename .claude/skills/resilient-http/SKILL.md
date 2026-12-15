---
name: resilient-http
description: "Call external HTTP APIs safely in this project: timeouts, validation, CORS realities, rate limits and silent fallbacks. Use when calling any external API from the browser or a function."
user-invocable: false
---

# Resilient HTTP integration (S14)

Roster skill S14 in `docs/expert-roster.md`. Used by: **free-api-integrator** (lead), agent-console-engineer, pwa-mobile-engineer, netlify-engineer.

```ts
export async function fetchJson<T>(url: string, guard: (x: unknown) => x is T, ms = 4000): Promise<T | null> {
  const ctl = new AbortController(); const t = setTimeout(() => ctl.abort(), ms);
  try {
    const r = await fetch(url, { signal: ctl.signal, cache: "no-store", headers: { Accept: "application/json" } });
    if (!r.ok) return null;
    const data: unknown = await r.json();
    return guard(data) ? data : null;
  } catch { return null; } finally { clearTimeout(t); }
}
```
- `null` means "use the backup list". **The user never sees an API error.**
- **Advice Slip:** CORS `*`; 2 s server cache (fast repeats return the same slip); `slip.id` (docs say `slip_id`, so accept both); errors are **HTTP 200** with a `message` object.
- **Useless Facts:** CORS `*`; v2 only; `?language=en`.
- **Bored:** **no CORS** (browser calls fail), **100 req / 15 min per IP**, so only through `/api/quests` with caching.
- **Claude and GitHub:** server-side only, with the SDK or REST client's own retries; never in the browser.
- Never send user input (globe questions, to-dos, habits) to any API.
