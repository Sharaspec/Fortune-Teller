---
name: team-orchestration
description: "Plan Lucky Little Day work and run the expert agents: split a goal into small steps, assign each to one owner, run independent experts in parallel, collect their handoff notes and route follow-ups. Use for any multi-step request."
---

# Team orchestration (S1)

Roster skill S1 in `docs/expert-roster.md`. Used by: **orchestrator** (lead), software-architect, agent-builder.

## The rule of the team
- **Only the orchestrator starts expert agents.** Experts never call each other. When an expert needs someone else, it ends its turn with a **handoff note**, and the orchestrator routes it.
- **Run independent work in parallel:** start every expert whose step has no unmet dependency in the **same message** (several Agent calls at once). Wait for all of them, then start the next wave.
- **No two experts edit the same file in the same wave.** Use file ownership from each agent's "You own" section. If two steps touch one file, run them in sequence.

## Planning template
```
Goal: <one sentence>
Wave 1 (parallel): <agent> → <task> → files → done when <check>
Wave 2 (parallel, after wave 1): ...
Reviews: security-engineer for secrets/auth/functions/CSP/allow-list; qa-engineer for tests
Owner questions: <only money, security, privacy or big visible changes>
```

## Brief each expert with
Goal, exact scope (files), relevant decisions from `docs/08-decisions.md`, inputs from earlier waves (paste the handoff notes they need), the check that proves "done", and "return a handoff note".

## Handoff note format (what every expert returns)
```
Done: <what changed, files>
Checks: <tests run and results>
Needs: <agent> → <request>   (or "none")
Risks/open questions: <...>
```

## Phase leads
Design: ux-designer-apple-hig · Build: software-architect · Test: qa-engineer · Deploy: netlify-engineer · Agent Console operations: orchestrator.
