---
name: on-device-storage
description: "How Lucky Little Day saves progress on the phone only: versioned localStorage, local-date keys, rollover, pruning and persistence. Use when storing or reading user data."
user-invocable: false
---

# On-device storage (S16)

Roster skill S16 in `docs/expert-roster.md`. Used by: **frontend-engineer** (lead), pwa-mobile-engineer, qa-engineer, security-engineer, supabase-auth-engineer.

- **Device only** (owner decision): no server, no account needed, no sync, **even when the person is signed in**. **Globe questions are never stored**, not even locally.
- The Supabase session (`sb-<project-ref>-auth-token`) is written by supabase-js and owned by `supabase-auth-engineer`; never read, copy or export it from app code, and keep it out of the `lld:` keys.
- One versioned wrapper: `{ v: 1, ...data }` under a `lld:` prefix; a migration function per version bump.
- Keys use the **local** date `YYYY-MM-DD` (from `Intl`/`Date` local parts, not `toISOString()`): `tip:<date>`, `habits:log:<date>`, `quests:log:<date>`.
- No midnight job: a new date simply means a new key. Re-check the date on `visibilitychange`.
- Habits ≤ 7; Done/Skip/Undo (5 s); gentle stats ("4 of the last 7 days"); **never streaks**.
- Prune logs older than 60 days. Call `navigator.storage.persist()` after the first saved item.
- iOS may clear site storage after 7 days without use in Safari, but not for Home Screen apps; the install hint says so.
- Grown-up mode flag stored here; turning it off clears grown-up items from recent-history memory.
