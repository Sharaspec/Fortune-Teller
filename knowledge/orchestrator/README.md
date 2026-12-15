# Knowledge: orchestrator

Read every file here before answering, and prefer it over memory.

- `docs/claude-code-subagents-for-orchestration.md`: delegation, `Agent(...)` allowlists, nesting, background runs, preloaded skills
- `docs/claude-prompting-for-orchestrators.md`: Anthropic's guidance on subagents, parallel calls, clear briefs and safety
- `examples/01-wave-plan.json`: the first milestone planned in four parallel waves
- `examples/02-check-wave-plan.ts`: validates a plan (owners exist, no file clashes in a wave, deps, security review, QA last)
- `examples/03-handoff-routing.md`: one round of handoff notes and how they become the next briefs

Run: `node knowledge/orchestrator/examples/02-check-wave-plan.ts`.
