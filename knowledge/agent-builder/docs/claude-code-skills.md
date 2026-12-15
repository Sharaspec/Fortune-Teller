# Claude Code skills

- **Source:** <https://code.claude.com/docs/en/skills>
- **Retrieved:** 2026-12-15

## Format (quoted)
- "Configure a skill with YAML frontmatter between `---` markers at the top of `SKILL.md`, and write the skill's instructions as Markdown after the closing `---`."
- "All fields are optional. Only `description` is recommended so Claude knows when to use the skill … Claude Code ignores a field it doesn't recognize without reporting an error."
- "Claude Code reads the frontmatter only when the opening `---` is the file's first line."
- "If the YAML between the markers doesn't parse, the skill still loads with no fields set." → so always validate the YAML ourselves.

## Fields we use (quoted)
| Field | Meaning |
|---|---|
| `name` | "Command name shown in the `/` menu. Defaults to the directory name." |
| `description` | "What the skill does and when to use it … Put the key use case first: the combined `description` and `when_to_use` text is truncated at 1,536 characters in the skill listing." |
| `user-invocable` | "Set to `false` when only Claude should invoke the skill … Use for background knowledge users shouldn't invoke directly." |
| `disable-model-invocation` | "Set to `true` to prevent Claude from automatically loading this skill … Also prevents the skill from being preloaded into subagents." → **never set it on our preloaded skills.** |

## Size and lifecycle (quoted)
- "Keep `SKILL.md` under 500 lines. Move detailed reference material to separate files."
- "When you or Claude invoke a skill, the rendered `SKILL.md` content enters the conversation as a single message and stays there across later turns … write guidance that should apply throughout a task as standing instructions rather than one-time steps."
- After compaction, re-attached skills keep "the first 5,000 tokens of each" within "a combined budget of 25,000 tokens". → Put the most important rules at the top.

## Where they live (quoted)
"Claude Code loads project skills from `.claude/skills/` in the directory where you start it and in every parent directory up to the repository root."

## Our conventions
- One folder per roster skill: `.claude/skills/<name>/SKILL.md`, 15–40 lines, the lead and sharers named at the top.
- Knowledge skills use `user-invocable: false`; workflow skills (team-orchestration, decision-stewardship, agent-authoring, release-and-deploy) stay invocable with `/name`.
- Names avoid clashing with bundled skills (we use `claude-api-console`, not `claude-api`).
