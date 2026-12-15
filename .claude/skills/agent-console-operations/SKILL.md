---
name: agent-console-operations
description: "Run the deployed Agent Console day to day: kill switch, budgets, reviewing and approving proposals that go straight to main, rollback, token rotation and learning from transcripts. Use when operating or troubleshooting the console."
user-invocable: false
---

# Agent Console operations (S28)

Roster skill S28 in `docs/expert-roster.md`. Used by: **orchestrator** (lead), agent-console-engineer, agent-builder, security-engineer, netlify-engineer.

- **Switch on only when:** Supabase Auth and the `super_admin` role check work end to end in every console function **and** security-engineer has signed off. Kill switch: `AGENT_CONSOLE_ENABLED`.
- **super_admin** is granted only by the owner, by SQL in the Supabase dashboard (`update public.profiles set role = 'super_admin' where id = '<user uuid>';`), never through the app or the console.
- **Before Approve** (it commits **straight to `main`** and deploys to production): read every file's diff; check the risk badge (green = content/docs, amber = UI code); amber needs "I checked the diff"; reject anything touching unexpected files.
- **If a deploy breaks:** use Netlify's instant rollback, then fix forward with a new proposal or a developer pull request.
- **Budgets:** 200 messages, 20 jobs, $5 per UTC day, plus the Anthropic Console monthly limit. If a cap is hit, the console pauses until tomorrow; do not raise caps without the owner.
- **Token rotation:** renew the fine-grained token before it expires (≤ 90 days); update `GITHUB_TOKEN` in Netlify.
- **Improving agents:** agent-builder reads transcripts and proposes prompt changes. Agent files change only through developer pull requests (`.claude/**` is blocked in the console).
- Weekly: check the audit log, spend, failed jobs and conflicts.
