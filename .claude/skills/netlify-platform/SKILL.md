---
name: netlify-platform
description: "netlify.toml, headers, environment variables, Netlify Blobs, CDN caching and deploys for this project on the Netlify Free plan. Use when touching build config, headers, env vars, Blobs or deploy settings."
user-invocable: false
---

# Netlify platform (S9)

Roster skill S9 in `docs/expert-roster.md`. Used by: **netlify-engineer** (lead), security-engineer, agent-console-engineer, free-api-integrator, pwa-mobile-engineer, supabase-auth-engineer.

- **Plan:** Netlify **Free**, site on `*.netlify.app`, no analytics.
- **Build:** `npm run build` → publish `dist`; functions in `netlify/functions`; `included_files` for the generated agent manifest.
- **Free-plan limit:** env-var **scopes are a Pro/Enterprise feature**, so on Free every variable is also present during builds. Controls: never `VITE_`-prefix a secret, never print env in build scripts, scan `dist/` for secrets after the build and fail on a hit, flag secrets as "Contains secret values" if the UI offers it. Netlify's automatic smart secret detection is Personal+ only.
- **Env vars (set in the UI/CLI/API, never in `netlify.toml`, secrets flagged secret):** `ANTHROPIC_API_KEY`, `GITHUB_TOKEN`, `GITHUB_OWNER`, `GITHUB_REPO`, `GITHUB_BRANCH=main`, `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY` (functions), `VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY` (browser; public by design), `AGENT_CONSOLE_ENABLED=false`, budget limits, `JOB_SIGNING_SECRET`. Never prefix secrets with `VITE_`. **No Supabase secret key (`sb_secret_…`) or `service_role` key is ever set.**
- **Headers:** CSP (`default-src 'self'`; `connect-src 'self' https://api.adviceslip.com https://uselessfacts.jsph.pl` plus `https://<project-ref>.supabase.co`; `frame-ancestors 'none'`), `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy` that **does not** block accelerometer or gyroscope, `Cache-Control: no-cache` on `sw.js`, long caching for hashed assets.
- **Blobs:** `getStore("<name>")` from `@netlify/blobs`; stores: `quests`, `conversations`, `proposals`, `jobs`, `budget`, `audit`. Eventually consistent by default.
- **CDN caching:** `Netlify-CDN-Cache-Control: public, s-maxage=86400, stale-while-revalidate=604800` for `/api/quests`.
- **Deploys:** continuous deployment from `main`; approved agent changes land on `main` and deploy at once; instant rollback from the Deploys page.
