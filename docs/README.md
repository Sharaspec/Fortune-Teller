# Lucky Little Day: research and design docs

Context for the team of expert agents that will build **Lucky Little Day**: an installable, mobile-first web app (PWA) on Netlify with three tabs (**Stardust Globe**, **Fortune Cookie**, **Micro Quests**) and an admin-only **Agent Console**.

**Status:** Phase 1 (the three tabs, pages, PWA, tests) is built; see [10-build-plan.md](10-build-plan.md). The Agents page is future work. Research done on 2026-12-15 from the official docs listed in each file, plus live calls to the three APIs.

## Index

| # | File | What it covers |
|---|---|---|
| 1 | [01-product-and-tabs.md](01-product-and-tabs.md) | Use case; design of each tab; fun without pressure; filtering facts; picking minute-sized quests; daily tip; calendar link; to-do and habits; name check |
| 2 | [02-apis.md](02-apis.md) | Advice Slip, Useless Facts and Bored API: endpoints, live findings, limits, CORS, browser vs. function, backup lists |
| 3 | [03-pwa-installability.md](03-pwa-installability.md) | What makes it installable on iPhone and Android; manifest; service worker; iOS motion permission; when Capacitor would be needed |
| 4 | [04-architecture.md](04-architecture.md) | Static Netlify site + Functions; stack; repo layout; Netlify limits; environment variables; deploys |
| 5 | [05-agent-console.md](05-agent-console.md) | Agent list, chat, code proposals with Approve, path allow-list, GitHub token, Supabase admin login, rate limits, long jobs, threat model |
| 6 | [06-testing-and-accessibility.md](06-testing-and-accessibility.md) | Tap alternative to shaking, reduced motion, screen reader announcements, unit/e2e/a11y test plan |
| 7 | [07-open-questions.md](07-open-questions.md) | Questions for the owner, each with a default (now answered) |
| 8 | [08-decisions.md](08-decisions.md) | **Owner decisions.** These override earlier defaults |
| 9 | [09-agent-team.md](09-agent-team.md) | First draft: the nine agents in `.claude/agents/`: roles, models, personalities, how they work together |
| 10 | [10-build-plan.md](10-build-plan.md) | **Build plan:** Phase 1 (the app, shipped) and Phase 2 (Agents page, future work) |
| 11 | [11-build-log.md](11-build-log.md) | **Build log:** waves, handoffs, reviews and checks for the Phase 1 build; [screenshots](screenshots/) of the globe and cookie |
| ★ | [../knowledge/](../knowledge/) | **Agent knowledge folders:** one per agent, with official-doc notes (source link + retrieval date) and checked worked examples; each folder's `README.md` says how to run them |
| ★ | [agent-brains.md](agent-brains.md) | **Agent brains:** each agent's first name, model, why that model, personality and knowledge folder |
| ★ | [expert-roster.md](expert-roster.md) | **Expert roster (current):** 13 agents incl. orchestrator, agent-builder, Sable and Wren; one-line jobs; 31 skills and which agents share them. Built as `.claude/agents/` and `.claude/skills/`; team rules in `/CLAUDE.md` |

## Key decisions at a glance

Owner choices: filtered and labeled facts; family mode plus an opt-in grown-up mode; cozy pastel look; English only; lucky number and gentle habit stats; calendar link only (no `.ics`); Approve commits straight to `main`; exactly three tabs; no Gmail or Calendar API (plain calendar link); globe questions never stored; agents may edit content, docs and UI; $5/day budget; Opus 5.5 default; `personality:` field; password-only admin login; fine-grained token; 15-minute jobs; Netlify Free on `*.netlify.app`. Details in [08-decisions.md](08-decisions.md).

1. **The public tabs never call Claude, need no account and send no email.** All progress stays on the device (`localStorage`, per-local-date keys).
2. **Entertainment only.** A disclaimer appears on every reveal and on the About screen. Globe answers and fortunes are **our own original lists**, with nothing from the Magic 8 Ball (name, look or stock answers).
3. **API calls:** Advice Slip and Useless Facts are called **directly from the browser** (both send `Access-Control-Allow-Origin: *`). The **Bored API has no CORS header and a 100 requests / 15 min per-IP limit**, so it goes through one Netlify Function that **caches the whole catalogue** (181 activities, ~70 quick solo ones after filtering) for a day.
4. **Every API has a bundled backup list**, a 4 s timeout, and silent fallback.
5. **Useless Facts content is risky** (adult, false and garbled items were found live), so it runs through a filter, is labeled "not checked", and falls back to our checked facts.
6. **PWA, not native.** The manifest, icons, HTTPS and service worker cover both platforms. iOS needs a "Share → Add to Home Screen" hint and a tap-triggered motion permission. Capacitor only if app-store presence or native reminders become goals.
7. **Agent Console** (`/agents`): admin-only (one Supabase user, sign-ups off). Claude is called only from Functions, with keys in server-side Netlify env vars (see the Free-plan note in doc 04). Agents **propose**; a person **approves**, which makes one atomic commit **straight to `main`** and triggers the production deploy (Netlify rollback is the undo). A strict path allow-list keeps `netlify/**`, config, workflows, package files and `.claude/**` out of reach. Rate limits and spend caps come in layers. Chat streams within the **60 s** sync limit; bigger jobs run in **15-minute background functions** with progress in Netlify Blobs.
8. **Until Supabase login exists, all agent endpoints are switched off** (`AGENT_CONSOLE_ENABLED=false`).
9. **Accessibility:** shaking always has a tap or keyboard alternative (WCAG 2.5.4), reduced motion swaps animations for fades, and reveals are announced through a polite live region.

## Doc conventions for agents
- Treat these docs as the current agreed design. If you change a decision, update the relevant file in the same change and note why.
- Facts marked "live finding" were observed on 2026-12-15 and may drift. The nightly contract test (doc 06) is how we notice.
- Never put secrets in docs, code or commits.
