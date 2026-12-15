---
name: supabase-login
description: "The single-admin Supabase login for the Agent Console, added in a later step: sign-ups off, password login, JWT checks in functions. Use when building or reviewing console auth."
user-invocable: false
---

# Supabase login (later step) (S27)

Roster skill S27 in `docs/expert-roster.md`. Used by: **security-engineer** (lead), agent-console-engineer, software-architect.

Supabase is used **only for login**, one super admin, added later. Until then `AGENT_CONSOLE_ENABLED=false`.
- Dashboard: turn **off "Allow new users to sign up"**; create the one admin user by hand; enable leaked-password protection and strong passwords. Login is **email + password only** (owner decision).
- Browser: `@supabase/supabase-js` with the **publishable key** (`sb_publishable_…`). The secret key is not needed and never goes to the browser.
- Requests send `Authorization: Bearer <access_token>` (no cookies, no tokens in URLs).
- Functions: `supabase.auth.getClaims(token)` (verifies the JWT against JWKS) → check `sub === ADMIN_USER_ID`, `aud === "authenticated"`, `exp`. **Approve also calls `getUser()`**, because `getClaims` does not see logouts or revoked sessions.
- Add MFA later by checking `aal === "aal2"`.
- Docs: <https://supabase.com/docs/reference/javascript/auth-getclaims>.
