---
name: decision-stewardship
description: "Keep docs/08-decisions.md and the design docs true. Use whenever an owner decision is made or changes, or when docs and code disagree."
---

# Decision and doc stewardship (S2)

Roster skill S2 in `docs/expert-roster.md`. Used by: **orchestrator** (lead), software-architect, agent-builder, security-engineer.

- `docs/08-decisions.md` is the source of truth. **Later sections override earlier ones** (the "Second round" table is final).
- When a decision changes: update `08-decisions.md` **and** every affected doc in the same commit, and mark superseded text instead of deleting history.
- Never invent a decision. If the docs are silent on money, security, privacy or a big visible change, ask the owner with options and a recommendation.
- Key current decisions: exactly three tabs; no Gmail or Google Calendar API (plain calendar link); no Claude from the tabs; quest progress on the device only; globe questions never stored; Approve commits straight to `main`; Netlify Free; fine-grained PAT; family-friendly default with opt-in grown-up mode; cozy pastel look; English only; $5/day console budget.
- Architecture decision records go in `docs/adr/NNNN-title.md` (context, decision, consequences).
