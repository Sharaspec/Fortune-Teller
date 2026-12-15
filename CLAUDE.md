# Lucky Little Day: team guide and house rules

Lucky Little Day is a cozy, dark-and-warm ("before sunrise"), installable web app (PWA) on Netlify with **exactly three tabs**: **Stardust Globe**, **Fortune Cookie** and **Micro Quests**. A separate **Agent Console** at `/agents` is for the `super_admin` role only. The architecture is a static front end, Netlify Functions for the Claude and GitHub calls (plus a small cached proxy for the Bored API), and, in Phase 2 (postponed), **Supabase Auth** for optional accounts (Continue with Google only) and the `super_admin` role. The tabs never need an account. Phase 1, the three tabs, is what ships now: see `docs/10-build-plan.md`.

## Start here
- `docs/08-decisions.md`: the owner's decisions. **They override everything else**; later rounds override earlier ones (the "Third round" table, on accounts, is the latest).
- `docs/agent-brains.md`: each agent's name, model, why, personality and knowledge folder.
- `docs/expert-roster.md`: the 14 agents, their jobs, the 33 skills and who shares them.
- `docs/10-build-plan.md`: milestones, owners and the checks that prove each one done.
- `docs/README.md`: index of the design docs (product, APIs, PWA, architecture, Agent Console, testing).
- `knowledge/<agent>/`: each agent's own reference shelf: `docs/` (notes from official documentation, each with its source link and retrieval date) and `examples/` (small worked examples that were run and pass). Every agent's "Before you answer" section tells it to read its whole folder first and prefer it over memory.

## The team
Fourteen project subagents live in `.claude/agents/`. Each one preloads its skills from `.claude/skills/<skill>/SKILL.md` through the `skills:` field, and reads its `knowledge/<agent>/` folder before answering. Each agent has a first name, a model chosen for its job (opus for hard reasoning and costly mistakes, sonnet for everyday engineering, design and writing, haiku for small well-defined jobs) and a personality: see `docs/agent-brains.md`.

| Agent | Name | Model | Job |
|---|---|---|---|
| `orchestrator` | **Juniper** | `opus` | Runs the team: plans, starts the experts, routes handoffs, signs off |
| `agent-builder` | **Ada** | `sonnet` | The meta agent: builds and improves the agents and skills |
| `software-architect` | **Linden** | `opus` | System design and boundaries; leads the build phase |
| `free-api-integrator` | **Piper** | `sonnet` | Advice Slip, Useless Facts, Bored API: caching, filtering, backups |
| `pwa-mobile-engineer` | **Milo** | `sonnet` | Installability, offline mode, shake detection |
| `frontend-engineer` | **Fern** | `sonnet` | Builds the three tabs, storage, sharing, calendar link |
| `ui-designer-apple-liquid-glass` | **Sable** | `sonnet` | Cozy "before sunrise" visual design (Liquid-Glass-inspired) and motion |
| `ux-designer-apple-hig` | **Wren** | `sonnet` | Flows, interaction and accessibility to Apple HIG standards; leads design |
| `content-writer` | **Clover** | `sonnet` | Original, family-friendly answers, fortunes, quests and backup lists |
| `agent-console-engineer` | **Otto** | `opus` | Claude API calls and GitHub commits from Netlify Functions |
| `supabase-auth-engineer` | **Iris** | `opus` | Phase 2: optional Google accounts with Supabase Auth, `profiles` + row level security, the token + `super_admin` check in functions |
| `netlify-engineer` | **Nell** | `sonnet` | Netlify config, Functions settings, env vars, headers, deploys; leads deploy |
| `security-engineer` | **Rook** | `opus` | Threat models, security tests and reviews; signs off the console |
| `qa-engineer` | **Tess** | `sonnet` | Tests, accessibility checks and release checks; leads test |

## How the team works
- **The orchestrator runs the experts, in parallel.** For any multi-step request, start with `orchestrator` (in a session, ask Claude to use it, or start Claude Code as it with `claude --agent orchestrator`). It splits the goal into waves and starts every independent expert in the same message, so they work at the same time. It never puts two experts on the same file in one wave.
- **Agents hand work to each other through the orchestrator.** Experts do not have the `Agent` tool and never start or message each other. Each expert finishes with a **handoff note** (Done / Checks / Needs / Risks). The orchestrator reads it, starts whoever is needed next, and passes along the context.
- **Phase leads:** design = Wren, build = `software-architect`, test = `qa-engineer`, deploy = `netlify-engineer`, running the Agent Console = `orchestrator`.
- `security-engineer` reviews anything touching secrets, auth, Functions, CSP or the allow-list before it merges.
- Questions about money, security, privacy or big visible changes go to the owner, with options and a recommendation.

## Always
- Exactly three tabs. They never call Claude, **never need an account** (signing in adds nothing to them, and they keep working if Supabase is down), and send no email (no Gmail API). Sign-in (Phase 2) is Google-only, so the app sends no auth emails either.
- Calendar reminders are a **plain "Add to Google Calendar" link** (no Calendar API).
- Quest progress is saved **on the device only**, even when signed in. **Globe questions are never stored**, not even on the device.
- "For entertainment only" appears wherever fortunes and answers appear. Default content is family-friendly; grown-up mode is opt-in only.
- All globe answers and fortunes are **our own original writing**. Nothing from the Magic 8 Ball (name, look or answers), and no Apple-only assets.
- Every API call has a 4 s timeout and a bundled backup list. The user never sees an API error.
- Render user, API and content text with `textContent`, never `innerHTML`.
- Every animation has a reduced-motion version; shaking always has a tap alternative.
- Secrets (`ANTHROPIC_API_KEY`, `GITHUB_TOKEN`) live only in Netlify environment variables set in the Netlify UI, and are read only inside functions. On the Free plan they cannot be limited to the Functions scope, so they are also visible to builds: never prefix them with `VITE_`, never print them, and scan `dist/` for secrets after every build. The GitHub token is a fine-grained PAT for this repo only.
- **Supabase keys:** only the project URL and the **publishable** key (`sb_publishable_…`), in the browser and in functions. **Never use the Supabase secret key (`sb_secret_…`) or the `service_role` key**, anywhere.
- **Only `super_admin` may open `/agents`, chat, run jobs or Approve.** Every Netlify Function that calls Claude or GitHub verifies the Supabase access token and reads the caller's role from `public.profiles` on **every request**, failing closed before any Claude or GitHub call; the page check is cosmetic. Users can read only their own profile row and can never change their role; only the owner grants `super_admin`, by SQL in the Supabase dashboard.
- The Agent Console stays off (`AGENT_CONSOLE_ENABLED=false`) until Supabase Auth and the `super_admin` check work end to end and `security-engineer` signs off. When it is on, **Approve commits straight to `main`** and deploys at once; Netlify rollback is the undo.
- Stay on the Netlify Free plan for now.

## Working style
- Small, reviewable steps, each with passing tests (`npm test`, `npm run e2e -- --trace off`).
- If a decision changes, update `docs/08-decisions.md` and the affected doc in the same change.
- Never weaken or skip a test to get green.
- Use the current official docs (MDN, Netlify, Supabase, GitHub, Claude API, Claude Code) instead of memory for APIs that change.
- Agent and skill files change only through `agent-builder` and developer pull requests (the Agent Console cannot edit `.claude/**`).
