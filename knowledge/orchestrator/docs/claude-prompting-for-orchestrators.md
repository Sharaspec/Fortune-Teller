# Claude prompting guidance for orchestrators

- **Source:** <https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices>
- **Retrieved:** 2026-12-15

## Quoted guidance
- "Claude's latest models orchestrate subagents natively."
- Sample guidance (quoted): "Use subagents when tasks can run in parallel, require isolated context, or involve independent workstreams that don't need to share state. For simple tasks, sequential operations, single-file edits, or tasks where you need to maintain context across steps, work directly rather than delegating."
- Parallel calls (quoted): "If you intend to call multiple tools and there are no dependencies between the tool calls, make all of the independent tool calls in parallel … However, if some tool calls depend on previous calls … call them sequentially."
- Safety (quoted): "for actions that are hard to reverse, affect shared systems, or could be destructive, ask the user before proceeding."


## Also quoted from the same page
- "Think of Claude as a brilliant but new employee who lacks context on your norms and workflows. The more precisely you explain what you want, the better the result." → every expert brief names the goal, files, decisions and the check that proves "done".
- "Providing context or motivation behind your instructions … can give Claude more information about your goals." → briefs say *why* (e.g. "Bored has no CORS, so it must go through the function").
- Over-engineering sample: "Only make changes that are directly requested or clearly necessary." → briefs keep scope tight.
