---
name: system-architecture
description: "The Lucky Little Day system design and its boundaries: static PWA, Netlify Functions, Netlify Blobs, Supabase Auth for optional accounts and the super_admin role. Use before building anything that crosses those boundaries or adds a component."
user-invocable: false
---

# System architecture (S6)

Roster skill S6 in `docs/expert-roster.md`. Used by: **software-architect** (lead), netlify-engineer, agent-console-engineer, security-engineer, supabase-auth-engineer.

```
Browser PWA (3 tabs, localStorage) ──► Advice Slip, Useless Facts (direct, CORS *)
        └──► /api/quests (Function, cached in Blobs + CDN) ──► Bored API (~1/day)
Optional account sheet ──► Supabase Auth (publishable key; email+password, Google)
/agents page (super_admin) ──► /api/agents/* Functions ──► Claude API, GitHub REST, Blobs
                 every request: getClaims(token) + own profiles row (role) under RLS
push to main ──► Netlify continuous deployment
```
- **Public tabs:** exactly three; **never need an account** (signing in adds nothing to them), no email, **no Claude**, progress on the device only, globe questions never stored.
- **Supabase:** Auth plus one table, `public.profiles` (role `user` | `super_admin`, RLS: read own row only). Project URL and **publishable key only**; the secret key is never used. See ADR-0003.
- **Functions** only for Claude and GitHub (Agent Console) and the Bored proxy. No other server code without an ADR.
- **Blobs:** quest cache, console transcripts, proposals, jobs, budget counters, audit log.
- **Limits that shape design:** 60 s sync/streaming, 15 min background (202, 256 KB payload, retries), 6 MB buffered.
- Every external call: timeout, validation, fallback. Every secret: server-side Netlify env vars only (Free plan: no Functions-only scope, so scan `dist/` for leaks).
- Details: `docs/04-architecture.md`. Record changes as ADRs in `docs/adr/`.
