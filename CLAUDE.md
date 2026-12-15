# Lucky Little Day: house rules for Claude Code

A cozy-pastel, installable web app (PWA) on Netlify with three tabs (**Stardust Globe**, **Fortune Cookie**, **Micro Quests**) and an admin-only **Agent Console** at `/agents`.

## Start here
- `docs/08-decisions.md`: the owner's decisions. **They override everything else.**
- `docs/README.md`: index of the design docs (product, APIs, PWA, architecture, Agent Console, testing).
- `docs/expert-roster.md`: who does what (13 agents, skills, phase leads). The agents are in `.claude/agents/`. Start multi-step work with `orchestrator`.

## Always
- The public tabs never call Claude, need no account, send no email, and keep progress on the device.
- "For entertainment only" appears wherever fortunes and answers appear.
- All globe answers and fortunes are **our own original writing**. Nothing from the Magic 8 Ball (name, look or answers).
- Every API call has a 4 s timeout and a bundled backup list. The user never sees an API error.
- Render user, API and content text with `textContent`, never `innerHTML`.
- Every animation has a reduced-motion version; shaking always has a tap alternative.
- Secrets (`ANTHROPIC_API_KEY`, `GITHUB_TOKEN`) live only in Netlify Functions-scoped environment variables. Never in code, tests, logs, commits or `VITE_` variables.
- The Agent Console stays off (`AGENT_CONSOLE_ENABLED=false`) until Supabase login works and `security-engineer` signs off.

## Working style
- Small, reviewable steps, each with passing tests (`npm test`, `npm run e2e -- --trace off`).
- If a decision changes, update `docs/08-decisions.md` and the affected doc in the same change.
- Never weaken or skip a test to get green.
- Use the current official docs (MDN, Netlify, Supabase, GitHub, Claude API) instead of memory for APIs that change.
