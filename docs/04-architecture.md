# 4. Architecture: static Netlify site plus Netlify Functions

## 4.1 Shape of the system

```
                        ┌──────────────────────── Netlify ────────────────────────┐
 Phone / browser        │                                                          │
 ┌──────────────────┐   │  CDN: static files (dist/)                               │
 │ PWA shell        │◄──┼──  index.html, JS, CSS, icons, manifest, sw.js,          │
 │  Tab 1 Globe     │   │    content JSON (backup lists)                           │
 │  Tab 2 Cookie    │   │                                                          │
 │  Tab 3 Quests    │──►│  Function  /api/quests  ── cache ──► Netlify Blobs       │
 │  localStorage    │   │                 └──► bored-api.appbrewery.com (≈1/day)   │
 └──────┬───────────┘   │                                                          │
        │ direct (CORS) │  /agents page (static, not in tab bar)                   │
        ├──► api.adviceslip.com                                                    │
        └──► uselessfacts.jsph.pl                                                  │
                        │  Agent Console functions (admin only, see doc 05):       │
 Admin browser ────────►│   /api/agents/*  ──► api.anthropic.com (key in env var)  │
   (Supabase login)     │                  ──► api.github.com   (token in env var) │
                        │                  ──► Netlify Blobs (jobs, proposals,     │
                        │                      rate-limit counters)                │
                        └──────────────────────────────────────────────────────────┘
 GitHub repo main ── push ──► Netlify continuous deployment ──► new deploy
```

**Key properties**
- The three public tabs work with **zero functions** except `/api/quests`, and even that has an offline fallback.
- **No secrets in the browser.** The only browser-visible key is the Supabase *publishable* key (`sb_publishable_…`), which Supabase designs to be public. The Anthropic key, GitHub token and Supabase *secret* key exist **only** as Netlify environment variables with the **Functions** scope.
- The public tabs never call the Agent Console functions, and those functions reject anyone who is not the single admin.

## 4.2 Recommended stack

| Concern | Recommendation | Why |
|---|---|---|
| Build | **Vite** + **TypeScript** | Fast, tiny output, first-class Netlify support |
| UI | Vanilla TS with small modules (or Preact if the team prefers components) | The app is small, so keep the bundle well under 100 KB gzipped |
| Styling | Plain CSS with custom properties; `prefers-reduced-motion` and `prefers-color-scheme` | No runtime cost |
| Animation | CSS + `<canvas>` for the glitter (requestAnimationFrame, ~150 particles, capped DPR) | Smooth on mid-range phones |
| PWA | `vite-plugin-pwa` (Workbox) or a hand-written `sw.js` | See [03-pwa-installability.md](03-pwa-installability.md) |
| Functions | Netlify Functions, modern syntax (`export default async (req: Request, context: Context) => Response`, `export const config = { path, method, rateLimit }`) in `netlify/functions/*.mts` | Matches current Netlify docs |
| Storage (server) | **Netlify Blobs** (`@netlify/blobs`, `getStore`) | Key-value, no database to run |
| Claude | `@anthropic-ai/sdk` (official TypeScript SDK) | See [05-agent-console.md](05-agent-console.md) |
| GitHub | `fetch` to the REST API (or `@octokit/rest`) | Only a few endpoints |
| Auth (later step) | `@supabase/supabase-js` in the browser; JWT checks in functions | See doc 05 |
| Tests | Vitest (unit), Playwright (e2e), `@axe-core/playwright` (a11y) | See [06-testing-and-accessibility.md](06-testing-and-accessibility.md) |

## 4.3 Proposed repository layout

```
/
├─ index.html                 # PWA shell with 3 tabs
├─ agents/index.html          # Agent Console page (separate entry, not in tab bar)
├─ public/
│  ├─ manifest.webmanifest, icons/, screens/
│  ├─ _headers                # security headers, sw.js no-cache
│  └─ _redirects              # optional
├─ src/
│  ├─ app/                    # router, tab bar, storage, a11y helpers
│  ├─ tabs/globe/, tabs/cookie/, tabs/quests/
│  ├─ lib/api/                # adviceslip.ts, uselessfacts.ts, quests.ts (+ filters)
│  ├─ content/                # *.json backup lists and filter data (agent-editable)
│  └─ agents-console/         # console UI (only loaded on /agents)
├─ netlify/functions/
│  ├─ quests.mts              # Bored proxy + cache
│  ├─ agents-list.mts         # GET  /api/agents
│  ├─ agent-chat.mts          # POST /api/agents/chat (streams, ≤ 60 s)
│  ├─ agent-job.mts           # POST /api/agents/jobs (background: true, ≤ 15 min)
│  ├─ agent-job-status.mts    # GET  /api/agents/jobs/:id
│  ├─ proposal-approve.mts    # POST /api/agents/proposals/:id/approve
│  ├─ proposal-reject.mts     # POST /api/agents/proposals/:id/reject
│  └─ _shared/                # auth.ts, allowlist.ts, github.ts, claude.ts, ratelimit.ts
├─ scripts/build-agents-manifest.ts   # reads .claude/agents/*.md → agents.json (bundled into functions)
├─ .claude/agents/*.md        # the expert agents (built next)
├─ tests/ (unit, e2e)
├─ netlify.toml
└─ docs/
```

## 4.4 `netlify.toml` (sketch)

```toml
[build]
  command = "npm run build"        # runs build-agents-manifest + vite build
  publish = "dist"

[functions]
  directory = "netlify/functions"
  node_bundler = "esbuild"
  included_files = ["netlify/functions/_generated/agents.json"]

[[headers]]
  for = "/sw.js"
  [headers.values]
    Cache-Control = "no-cache"

[[headers]]
  for = "/*"
  [headers.values]
    Content-Security-Policy = "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; connect-src 'self' https://api.adviceslip.com https://uselessfacts.jsph.pl https://<project>.supabase.co; frame-ancestors 'none'; base-uri 'self'; form-action 'self'"
    X-Content-Type-Options = "nosniff"
    Referrer-Policy = "strict-origin-when-cross-origin"
    Permissions-Policy = "camera=(), microphone=(), geolocation=()"
```

Note: rate limits for functions **cannot** be set in `netlify.toml`. They go in each function's `config.rateLimit` (Netlify docs).

## 4.5 Netlify limits that shape the design

From [Configuration for functions](https://docs.netlify.com/build/functions/configuration/) and [Background Functions](https://docs.netlify.com/build/functions/background-functions/):

| Setting | Default | Configurable? | Impact |
|---|---|---|---|
| **Synchronous execution limit** | **60 s** | No | Chat replies must finish in under 60 s |
| **Streaming functions** | **60 s** limit, **20 MB** response | No | Stream chat tokens. Still capped at 60 s |
| Buffered request/response payload | 6 MB (≈4.5 MB binary) | No | Fine |
| **Background execution limit** | **15 min** | No | Long agent jobs run here |
| Background request/response payload | **256 KB** | No | Send a job id, not big context; results go to Blobs |
| Background retries | On error: retry after 1 min, then 2 min | No | Jobs must be **idempotent** |
| Background responses | Client gets an **empty `202`** immediately; **no streaming** | | Client polls status from Blobs |
| Scheduled functions | 30 s | No | Optional daily cache warm |
| Memory | 1024 MB | Yes | Fine |
| Region | `cmh` (US East, Ohio) | Yes | Fine |

Background functions are available on **credit-based plans including Free, Personal and Pro**, and on Enterprise (Netlify docs, checked 2026-12-15). Confirm your account's plan.

**Netlify Server** (a newer, separate product) allows requests of **30 min (2 h on Pro and above)** with SSE and background work ([Server limits](https://docs.netlify.com/build/server/limits/)). It is a possible later upgrade if 15-minute jobs are not enough. Not needed for v1.

## 4.6 Environment variables (Netlify UI → Site configuration → Environment variables)

> **Free-plan finding (2026-12-15):** Netlify's docs say env-var **scopes are available on Pro and Enterprise plans** only. On the Free plan (owner decision) these variables can't be limited to the Functions scope, so they are also present during builds. Compensating controls: never `VITE_`-prefix a secret; never print env in build scripts; run a secret scan of `dist/` after `vite build` and fail the build on a hit; flag secrets as "Contains secret values" if the UI offers it (Netlify's smart secret detection is Personal+). Upgrading to Pro would allow Functions-only scope.


| Name | Used by | Secret? |
|---|---|---|
| `ANTHROPIC_API_KEY` | Claude calls | **Yes**. Mark as secret (Secrets Controller) |
| `GITHUB_TOKEN` | Commit approved changes | **Yes** |
| `GITHUB_OWNER`, `GITHUB_REPO`, `GITHUB_BRANCH` | Commit target | No |
| `SUPABASE_URL` | JWT verification | No |
| `SUPABASE_PUBLISHABLE_KEY` | Browser login (also exposed at build) | No (public by design) |
| `ADMIN_USER_ID` | The one super admin's Supabase user id (`sub`) | Not secret, but keep it server-side |
| `AGENT_CONSOLE_ENABLED` | Kill switch, `"false"` until Supabase is wired in | No |
| `AGENT_DAILY_MESSAGE_LIMIT`, `AGENT_DAILY_JOB_LIMIT`, `AGENT_MAX_COST_USD_PER_DAY` | Budget guards | No |

On Pro and above, the Netlify docs describe the **Functions** scope as the way to "securely provide sensitive values for your functions to use while they run – values such as API keys and tokens" ([Environment variables overview](https://docs.netlify.com/build/environment-variables/overview/)). On Pro, never give these variables the **Builds** scope. On any plan, never prefix them for the bundler (e.g. `VITE_`), which would inline them into public JS.

## 4.7 Deploys

- Connect the GitHub repo to Netlify with **continuous deployment from `main`**. Any commit to `main`, including an approved agent change, triggers a new production deploy. No build hook is needed.
- Deploy Previews for PRs come for free. **Owner decision:** an approved agent change is committed **straight to `main`** and deploys to production at once; Netlify instant rollback is the undo (see [05-agent-console.md](05-agent-console.md) and [08-decisions.md](08-decisions.md)).
- **Hosting (owner decision):** Netlify **Free** plan, free `*.netlify.app` address, no analytics.
- Netlify keeps old deploys, so **instant rollback** is available if an approved change breaks something.

## Sources
- Netlify, [Functions overview](https://docs.netlify.com/build/functions/overview/), [Configuration](https://docs.netlify.com/build/functions/configuration/), [Functions API](https://docs.netlify.com/build/functions/api/), [Background Functions](https://docs.netlify.com/build/functions/background-functions/), [Rate limiting](https://docs.netlify.com/manage/security/secure-access-to-sites/rate-limiting/), [Environment variables](https://docs.netlify.com/build/environment-variables/overview/), [Secrets Controller](https://docs.netlify.com/build/environment-variables/secrets-controller/), [Netlify Blobs](https://docs.netlify.com/build/data-and-storage/netlify-blobs/), [Server limits](https://docs.netlify.com/build/server/limits/). All read 2026-12-15.
