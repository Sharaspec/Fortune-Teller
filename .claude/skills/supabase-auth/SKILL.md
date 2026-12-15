---
name: supabase-auth
description: "Supabase Auth for Lucky Little Day: optional email+password and Google accounts (sign up, log in, log out, forgot password), sessions, redirect URLs and PKCE, and the server-side token + role check that guards every Claude or GitHub function. Use when building or reviewing anything about accounts or the super_admin gate."
user-invocable: false
---

# Supabase Auth: optional accounts and the super_admin gate (S27)

Roster skill S27 in `docs/expert-roster.md`. Used by: **supabase-auth-engineer** (lead), security-engineer, agent-console-engineer, software-architect, frontend-engineer, qa-engineer.

Owner decisions (third round): accounts are **optional and public**; the three tabs never need one. Only `super_admin` may open `/agents`, chat, run jobs or Approve.
- **Keys:** project URL + **publishable key** (`sb_publishable_…`) only, in the browser *and* in functions. The **secret key (`sb_secret_…`) / `service_role` is never used anywhere.**
- **Browser client:** `createClient(VITE_SUPABASE_URL, VITE_SUPABASE_PUBLISHABLE_KEY, { auth: { flowType: "pkce", detectSessionInUrl: true, persistSession: true, autoRefreshToken: true } })`, loaded **only** when the person opens the account sheet or `/agents` (lazy import), so the tabs stay light and work with no account.
- **Flows:** `signUp({ email, password, options: { emailRedirectTo } })` · `signInWithPassword` · `signOut({ scope: "local" })` (the default scope is **global**) · `resetPasswordForEmail(email, { redirectTo })` then `updateUser({ password })` on `PASSWORD_RECOVERY` · `signInWithOAuth({ provider: "google", options: { redirectTo } })`.
- **Redirects:** only fixed paths on our own origin (`/account/callback`, `/account/new-password`), each listed exactly in Supabase **URL Configuration**; Site URL = production URL. Never build `redirectTo` from user input or the query string.
- **No account enumeration:** one message for every sign-in failure; "If an account exists, we sent a link" for sign-up and reset.
- **Server gate (every Claude/GitHub function):** `Authorization: Bearer <access token>` → `auth.getClaims(token)` (verifies signature + `exp` against JWKS) → **we** check `iss === SUPABASE_URL + "/auth/v1"`, `aud` includes `authenticated`, `role === "authenticated"`, `sub` is a UUID → select **own** `profiles.role` with a client that carries the caller's token (RLS) → `super_admin` or **403**. Approve also calls `auth.getUser(token)`. Any failure stops before Claude or GitHub (401/403; 503 if Supabase is unreachable).
- **Sessions:** 1-hour access tokens (default); single-use refresh tokens; `getClaims` does not see sign-outs, so sensitive actions use `getUser`.
- Docs: `knowledge/supabase-auth-engineer/`, ADR-0003, `docs/05-agent-console.md` §5.6.
