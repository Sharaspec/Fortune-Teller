# Claude Code subagent files

- **Source:** <https://code.claude.com/docs/en/sub-agents>
- **Retrieved:** 2026-12-15

## File format (quoted)
"Subagent files use YAML frontmatter for configuration, followed by the system prompt in Markdown." "The body becomes the system prompt that guides the subagent's behavior. Subagents receive this system prompt plus basic environment details like the working directory, not the Claude Code system prompt."
"Claude Code watches `~/.claude/agents/` and `.claude/agents/` … the next delegation uses the updated definition, with no restart needed."

## Frontmatter fields we use (quoted from the reference table)
| Field | Rule (quoted) |
|---|---|
| `name` | Required. "Unique identifier of at most 256 characters … Names can't contain `:`" |
| `description` | Required. "When Claude should delegate to this subagent" |
| `tools` | "Tools the subagent can use … Inherits every tool available to subagents if omitted." |
| `model` | "`sonnet`, `opus`, `haiku`, `fable`, a full model ID such as `claude-opus-5-5`, or `inherit`." |
| `effort` | "`low`, `medium`, `high`, `xhigh`, `max`; available levels depend on the model." |
| `skills` | "Skills to preload into the subagent's context at startup. The full skill content is injected." |
| `color` | "`red`, `blue`, `green`, `yellow`, `purple`, `orange`, `pink`, or `cyan`" |
- "Multi-word field names use camelCase … Claude Code ignores a field it doesn't recognize without reporting an error." → our `personality:` line is safe.
- Preloading: "up to the first 32 distinct names in the list." "You can't preload skills that set `disable-model-invocation: true`."
- Spawning: "If you omit `Agent` from the `tools` list entirely, the agent can't spawn any subagents."
- Budget: "When the combined descriptions of your subagents … exceed 15,000 tokens, Claude Code shows a warning … Trim the `description` fields … and move detail into each subagent's system prompt."

## Model order (quoted)
"1. The per-invocation `model` parameter … 2. The `model` field in the subagent's definition … 3. The `CLAUDE_CODE_SUBAGENT_MODEL` environment variable 4. The main conversation's model."

## Our team rules (from the roster and CLAUDE.md)
- 14 agents (since the third round), names exactly as in `docs/expert-roster.md`.
- Only `orchestrator` has `Agent(...)`; everyone else hands off through it.
- Every agent has a first name and model chosen per `docs/agent-brains.md` (`opus` only for orchestrator, software-architect, security-engineer, agent-console-engineer; `sonnet` for everyday engineering, design and writing; `haiku` for small, well-defined jobs), a "Who you are" section, `personality: "<Name> - …"`, `skills`, a "Before you answer" section (read `knowledge/<agent>/`), "Handoffs" and "In the Agent Console".
- Validate after every change: [../examples/03-validate-team.ts](../examples/03-validate-team.ts).
