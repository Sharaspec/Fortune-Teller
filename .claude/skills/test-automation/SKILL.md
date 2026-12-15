---
name: test-automation
description: "How Lucky Little Day is tested: Vitest unit tests, Playwright e2e on emulated phones, API mocks, offline, synthetic shakes, axe accessibility gates. Use when writing or running tests."
user-invocable: false
---

# Test automation (S30)

Roster skill S30 in `docs/expert-roster.md`. Used by: **qa-engineer** (lead), frontend-engineer, free-api-integrator, pwa-mobile-engineer, agent-console-engineer, supabase-auth-engineer.

- **Unit (Vitest):** filters with real bad samples, advice parser quirks, quest filter on the saved catalogue, to-do parser, local-date keys across time zones and DST, habits/undo/stats, calendar link, shake detector, grown-up mode, content JSON schemas (sizes, lengths, unique ids, `sourceUrl`, no Magic 8 Ball phrases), agent and skill frontmatter, allow-list, JWT + role guard, RLS tests for `profiles` (PGlite or `supabase test db`).
- **E2E (Playwright):** `iPhone 15` and `Pixel 7`; mock APIs with `page.route()` (ok, slow > 4 s, 500, bad JSON, bad content); offline after first load; synthetic `DeviceMotionEvent`s and stubbed `requestPermission`; `emulateMedia({ reducedMotion: "reduce" })`; live-region text; focus and `aria-current`; manifest and SW. Console: kill switch 404, no token 401, signed-in `user` 403, `super_admin` 200, double-click Approve → exactly one commit (mocked GitHub). Accounts: all three tabs pass with no account and with Supabase unreachable; sign-in errors never reveal whether an email exists.
- **Accessibility:** `@axe-core/playwright` on every tab; zero serious/critical violations is a CI gate.
- **Nightly contract test** against the real APIs (shape; Bored still lacks CORS).
- Deterministic: seed randomness, freeze time (`page.clock`), no real APIs except nightly.
- Run Playwright with `--trace off` by default. **Never skip or weaken a test to get green.**
