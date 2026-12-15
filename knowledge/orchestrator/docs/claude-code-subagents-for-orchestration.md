# Claude Code subagents: what the orchestrator needs to know

- **Source:** <https://code.claude.com/docs/en/sub-agents>
- **Retrieved:** 2026-12-15

## What subagents are (quoted)
- "Subagents are specialized AI assistants that handle specific types of tasks. Use one when a side task would flood your main conversation with search results, logs, or file contents you won't reference again: the subagent does that work in its own context and returns only the summary."
- "Each subagent runs in its own context window with a custom system prompt, specific tool access, and your permission rules. It also sends its own requests, which count toward the same usage limits as your main conversation."

## Delegation (quoted)
- "Claude automatically delegates tasks based on the task description in your request, the `description` field in subagent configurations, and current context."
- "Keep descriptions brief: Claude Code shows a startup warning when your subagents' combined descriptions pass the 15,000-token limit."

## Restricting who can spawn whom (quoted)
- "To restrict which subagent types it can spawn, use `Agent(agent_type)` syntax in the `tools` field." Example: `tools: Agent(worker, researcher), Read, Bash`.
- "If you omit `Agent` from the `tools` list entirely, the agent can't spawn any subagents with the Agent tool."
- "The `Agent(agent_type)` allowlist syntax applies only to an agent running as the main thread with `claude --agent`. In a subagent definition, listing `Agent` in `tools` lets that subagent spawn subagents of its own while the depth limit allows it, but any type list inside the parentheses is ignored."
→ Our setup: **only the orchestrator has `Agent(...)`**; experts have no `Agent`, so all handoffs go through the orchestrator. Start a session as the orchestrator with `claude --agent orchestrator`.

## Nesting and parallel work (quoted)
- "By default, a subagent can spawn subagents of its own, up to three layers below the main conversation."
- "Nested subagents suit a delegated task that itself splits into parallel subtasks."
- "Subagents can run in the foreground or the background … Background subagents run concurrently while you continue working." "With nothing configured, a subagent … that Claude spawns from your main conversation starts in the background."
- "Subagents work within a single session. To run many independent sessions in parallel … see background agents … For a coordinated team of sessions Claude spawns and supervises, see agent teams."

## Preloaded skills (quoted)
"Use the `skills` field to inject skill content into a subagent's context at startup … The full content of each listed skill is injected … up to the first 32 distinct names."

See also [claude-prompting-for-orchestrators.md](claude-prompting-for-orchestrators.md) for Anthropic's prompting guidance on subagents and parallel work.

## How we apply it
1. Plan in **waves**: all steps with no unmet dependency go in one wave and start in **one message** (parallel Agent calls).
2. **No two experts edit the same file in one wave.** File ownership comes from each agent's "You own" list.
3. Experts return a **handoff note**; the orchestrator starts whoever is needed next.
4. Don't delegate trivial work: a one-file fix can be done directly.
5. Ask the owner before anything hard to reverse (pushing to `main` from the console, deleting, spending money).
