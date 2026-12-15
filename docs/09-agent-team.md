# 9. The agent team (first draft)

> **Superseded by [expert-roster.md](expert-roster.md).** `.claude/agents/` now holds the 13 roster agents. This page is kept for history only; its table and diagram describe the old nine-agent draft.

Nine expert agents live in `.claude/agents/`. Each file has the standard Claude Code subagent frontmatter (`name`, `description`, `tools`, `model`, `effort`, `color`) plus our own **`personality:`** line for the Agent Console. Claude Code's docs say it "ignores a field it doesn't recognize without reporting an error", so the extra field is safe (checked 2026-12-15 in [Create custom subagents](https://code.claude.com/docs/en/sub-agents)).

| Agent | Model | Effort | Personality | Owns |
|---|---|---|---|---|
| `product-lead` | opus | high | Calm, warm and decisive | Plans, delegation, decisions, definition of done |
| `ux-visual-designer` | sonnet | high | Gentle, playful, detail-obsessed | Pastel design system, icons, glitter and cookie animations, reduced motion |
| `frontend-engineer` | opus | high | Pragmatic and tidy | App shell, three tabs, shake + tap, sharing, calendar/.ics, grown-up mode, on-device storage |
| `content-writer` | sonnet | medium | Witty, kind, allergic to clichés | All lists in `src/content/`, checked facts, microcopy, disclaimers |
| `api-integration-engineer` | opus | high | Careful and skeptical | API clients, filters, `/api/quests` function, contract test |
| `pwa-platform-engineer` | opus | high | Steady and methodical | Scaffold, manifest, service worker, `netlify.toml`, headers/CSP, deploys |
| `agent-console-engineer` | opus | xhigh | Security-minded builder | `/agents` page and functions, Claude + GitHub + Supabase + Blobs |
| `security-reviewer` | opus | xhigh | Polite but relentless | Read-only reviews; sign-off before the console is enabled |
| `qa-accessibility-engineer` | sonnet | high | Cheerfully thorough | Unit, e2e and axe tests; manual checklist |

**Model choice.** The owner's default is Opus 5.5 for agents that name no model. We set `opus` for engineering and security work, and `sonnet` (half the price) for design, writing and testing, where it is strong enough. In Claude Code the aliases resolve to the current models. In the Agent Console they map to API IDs in `netlify/functions/_shared/models.ts`: `opus` → `claude-opus-5-5`, `sonnet` → `claude-sonnet-5-5`, `haiku` → `claude-haiku-5-5`, `fable` → `claude-fable-5-2`. Change a model by editing one agent's `model:` line.

## How they work together

```
owner ──► product-lead ──plan──► ux-visual-designer ─┐
                │                frontend-engineer ──┤
                │                content-writer ─────┼──► qa-accessibility-engineer ──► product-lead review
                │                api-integration ────┤
                │                pwa-platform ───────┘
                └──► agent-console-engineer ──► security-reviewer (must sign off) ──► owner turns console on
```

Suggested build order (from `product-lead`): scaffold → design tokens and shell → content + API clients in parallel → Globe → Cookie → Micro Quests → PWA/offline → accessibility pass → Agent Console (off) → security review → Supabase login → console on.

## Two places the agents run
1. **Claude Code** (developer sessions): the agents have the tools listed in their frontmatter and edit files directly, through normal commits and pull requests.
2. **The deployed Agent Console** (`/agents`): the same system prompts, but the only tools are `list_files`, `read_file` and `propose_change`. Proposals respect the path allow-list in [05-agent-console.md](05-agent-console.md) §5.4, so `netlify/**`, config, package files, `.github/**`, `.claude/**` and `src/agents-console/**` can only change through developer pull requests. Each agent's prompt says which of its files are reachable from the console.

## Editing the team
- Add an agent by adding `.claude/agents/<name>.md` with `name`, `description`, `model` and `personality`. The console's build step picks it up on the next deploy.
- Keep each description specific about **when** to use the agent, because Claude Code uses it to decide delegation.
- Agents cannot edit `.claude/**` from the console (by design). Team changes go through a developer pull request.
