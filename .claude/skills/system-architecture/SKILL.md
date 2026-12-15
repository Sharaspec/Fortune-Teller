---
name: system-architecture
description: "The Lucky Little Day system design and its boundaries: static PWA, Netlify Functions, Netlify Blobs, later Supabase login. Use before building anything that crosses those boundaries or adds a component."
user-invocable: false
---

# System architecture (S6)

Roster skill S6 in `docs/expert-roster.md`. Used by: **software-architect** (lead), netlify-engineer, agent-console-engineer, security-engineer.

```
Browser PWA (3 tabs, localStorage) ──► Advice Slip, Useless Facts (direct, CORS *)
        └──► /api/quests (Function, cached in Blobs + CDN) ──► Bored API (~1/day)
Admin /agents page ──► /api/agents/* Functions ──► Claude API, GitHub REST, Blobs
                                    └── Supabase JWT check (login added later)
push to main ──► Netlify continuous deployment
```
- **Public tabs:** exactly three; no account, no email, **no Claude**, progress on the device only, globe questions never stored.
- **Functions** only for Claude and GitHub (Agent Console) and the Bored proxy. No other server code without an ADR.
- **Blobs:** quest cache, console transcripts, proposals, jobs, budget counters, audit log.
- **Limits that shape design:** 60 s sync/streaming, 15 min background (202, 256 KB payload, retries), 6 MB buffered.
- Every external call: timeout, validation, fallback. Every secret: server-side Netlify env vars only (Free plan: no Functions-only scope, so scan `dist/` for leaks).
- Details: `docs/04-architecture.md`. Record changes as ADRs in `docs/adr/`.
