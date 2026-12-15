---
name: release-and-deploy
description: "Ship Lucky Little Day safely on Netlify: release checklist, production deploys from main, smoke tests and rollback. Use when releasing or when a deploy goes wrong."
---

# Release and deploy (S31)

Roster skill S31 in `docs/expert-roster.md`. Used by: **netlify-engineer** (lead), qa-engineer, orchestrator.

- **Developer changes:** pull request → Deploy Preview → qa-engineer checklist → security-engineer review if Functions, headers, env or auth changed → merge to `main` → production deploy.
- **Agent Console changes:** Approve commits **straight to `main`** → production deploy at once (owner decision). Watch the deploy; smoke-test right after.
- **Smoke test (production):** all three tabs reveal; backup lists work offline (reload offline); install prompt or iOS hint appears; no console errors; `/api/quests` responds; `/api/agents` returns 404 while the console is off.
- **Rollback:** Netlify Deploys → pick the last good deploy → publish. Then fix forward.
- Record each release in `CHANGELOG.md` (date, what changed, who approved).
- Stay on the **Netlify Free plan**; report credit use if it gets close to the limit.
