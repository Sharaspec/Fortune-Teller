---
name: postgres-rls
description: "Row level security, grants and triggers for the Supabase profiles table: read-own-row only, role never changeable by users, profile created by a security definer trigger, super_admin granted only by the owner in SQL. Use when writing or reviewing SQL migrations, policies or RLS tests."
user-invocable: false
---

# Postgres row level security and roles (S32)

Roster skill S32 in `docs/expert-roster.md`. Used by: **supabase-auth-engineer** (lead), security-engineer, software-architect, qa-engineer.

Source: Supabase "Row Level Security", "Column Level Security" and "User management" guides (notes in `knowledge/supabase-auth-engineer/docs/`).
- **Grants first, then policies.** Supabase grants new `public` tables to `anon` and `authenticated` by default, and "adding policies doesn't take those grants back". So every table: `enable row level security` **and** `revoke all … from anon, authenticated`, then grant only what the app needs.
- **`public.profiles`:** `id uuid primary key references auth.users (id) on delete cascade`, `role text not null default 'user' check (role in ('user','super_admin'))`, `created_at timestamptz not null default now()`. `authenticated` gets **SELECT only**; one policy `using ((select auth.uid()) = id)`. **No insert, update or delete grant or policy** for `anon`/`authenticated`.
- **Belt and braces:** a `before insert or update` trigger raises if a non-owner role (`anon`, `authenticated`) tries to set or change `role`, so a future mistaken grant still cannot self-promote.
- **New users:** `after insert on auth.users` trigger → `public.handle_new_user()` `security definer set search_path = ''`, inserting `(id)` only (role takes the default). Schema-qualify every name; a failing trigger blocks every sign-up. Revoke `execute` on it from `public, anon, authenticated`.
- **super_admin** is set only by the owner in the dashboard SQL editor. Never from the app, a function, user metadata (`raw_user_meta_data` is user-editable) or the console.
- **Tests:** prove allow *and* deny for `select/insert/update/delete` as `anon` and `authenticated` (own row and another user's row); use `returning` to prove an allowed write really wrote. Our checked example runs in PGlite: `knowledge/supabase-auth-engineer/examples/01-profiles-rls.test.ts`.
- Views bypass RLS unless `security_invoker`; don't add views over `profiles`.
