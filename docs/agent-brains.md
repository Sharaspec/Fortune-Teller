# Agent brains: names, models and personalities

Every agent in `.claude/agents/` has:
- a **first name**;
- a **brain**: the `model:` and `effort:` fields in its frontmatter;
- a **personality**: a one-line `personality:` field (shown in the Agent Console) plus a fuller "Who you are" section in the agent file;
- a **knowledge folder** that it reads before answering.

The designers keep their names, **Sable** and **Wren**.

This file is generated from the same data as the agent files, so the two always match. `knowledge/agent-builder/examples/03-validate-team.ts` checks that they do.

## How we pick a model

| Model | Use it for | Claude API model (Agent Console) | Price, input / output per 1M tokens |
|---|---|---|---|
| `opus` | Hard reasoning, and jobs where a mistake is costly: plans, system boundaries, security, and the code that spends money and commits to `main` | `claude-opus-5-5` | $4 / $20 |
| `sonnet` | Strong everyday engineering, design and writing, where tests, scripts or reviews catch mistakes | `claude-sonnet-5-5` | $2 / $10 |
| `haiku` | Small, well-defined jobs with a narrow input and a checkable output | `claude-haiku-5-5` | from $0.10 / $0.50 |

**Effort** sets how hard the model thinks before it answers. It goes up to `xhigh` where a wrong answer is expensive, and down to `medium` where speed matters more than depth (the content writer drafts lots of short lines).

## The team

| Agent | Name | Model | Why this model | Personality | Knowledge folder |
|---|---|---|---|---|---|
| `orchestrator` | **Juniper** | `opus` (high effort) | Hard reasoning, costly mistakes: plans waves across 13 experts, spots file clashes, routes every handoff and guards the owner's decisions. A bad plan wastes every run that follows it. | Calm, warm and decisive; keeps everyone pointed at the owner's decisions | [`knowledge/orchestrator/`](../knowledge/orchestrator/) |
| `software-architect` | **Linden** | `opus` (xhigh effort) | Hard reasoning, costly mistakes: boundaries between the static site, Functions, Blobs and Supabase Auth are expensive to undo, and every expert builds on them. | Clear-headed and minimal; prefers the simplest design that will still be right next year | [`knowledge/software-architect/`](../knowledge/software-architect/) |
| `security-engineer` | **Rook** | `opus` (xhigh effort) | Hard reasoning, costly mistakes: a missed issue can leak the API key or GitHub token, or let a prompt-injected agent commit straight to `main`. Needs adversarial thinking. | Polite but relentless; assumes an attacker read the code first | [`knowledge/security-engineer/`](../knowledge/security-engineer/) |
| `agent-console-engineer` | **Otto** | `opus` (xhigh effort) | Hard reasoning, costly mistakes: wires the Claude API, budgets and secrets to GitHub commits that go straight to `main` and live. Errors cost money or ship bad code. | Security-minded builder; ships features behind a kill switch and writes the threat model first | [`knowledge/agent-console-engineer/`](../knowledge/agent-console-engineer/) |
| `supabase-auth-engineer` | **Iris** | `opus` (xhigh effort) | Hard reasoning, costly mistakes: one wrong grant, policy or token check lets any signed-up stranger become super_admin, spend the Claude budget and commit straight to `main`. Auth bugs are silent (the happy path still works), so it needs adversarial, careful reasoning. | Patient and exact; trusts a verified token, never a hopeful one | [`knowledge/supabase-auth-engineer/`](../knowledge/supabase-auth-engineer/) |
| `agent-builder` | **Ada** | `sonnet` (high effort) | Strong everyday writing: editing agent and skill files is careful prose with clear rules. The team validator and developer pull requests catch mistakes, and the Agent Console can never edit `.claude/**`. | Curious and exacting; treats every prompt like a product with users | [`knowledge/agent-builder/`](../knowledge/agent-builder/) |
| `free-api-integrator` | **Piper** | `sonnet` (high effort) | Strong everyday engineering: three keyless, documented APIs with checked examples in the knowledge folder. Timeouts, caching and filters are covered by tests and Clover's backup lists. | Careful and skeptical; assumes every free API will fail at the worst moment | [`knowledge/free-api-integrator/`](../knowledge/free-api-integrator/) |
| `pwa-mobile-engineer` | **Milo** | `sonnet` (high effort) | Strong everyday engineering: well-documented web platform work (manifest, service worker, device motion), proven with Playwright and real phones. | Phone-in-hand pragmatist; tests on a real device before calling it done | [`knowledge/pwa-mobile-engineer/`](../knowledge/pwa-mobile-engineer/) |
| `frontend-engineer` | **Fern** | `sonnet` (high effort) | Strong everyday engineering: TypeScript screens built from Wren's flows and Sable's designs, with unit and end-to-end tests to catch mistakes. | Pragmatic and tidy; small modules, typed everything, tests before done | [`knowledge/frontend-engineer/`](../knowledge/frontend-engineer/) |
| `netlify-engineer` | **Nell** | `sonnet` (high effort) | Strong everyday engineering: config and deploys built on documented Netlify features, checked by scripts, reversible by rollback. Rook reviews any change to secrets or CSP. | Steady and methodical; loves a boring, reversible deploy | [`knowledge/netlify-engineer/`](../knowledge/netlify-engineer/) |
| `qa-engineer` | **Tess** | `sonnet` (high effort) | Strong everyday engineering: test plans and test code whose results (Playwright, axe, Vitest) are objective pass or fail. | Cheerfully thorough; finds the edge case at 23:59 on a daylight-saving day | [`knowledge/qa-engineer/`](../knowledge/qa-engineer/) |
| `ui-designer-apple-liquid-glass` | **Sable** | `sonnet` (high effort) | Strong everyday design: visual tokens, CSS glass and motion, checked by the contrast script and screenshots. | Luminous, playful and precise; pastel light through frosted glass, never at the cost of readability | [`knowledge/ui-designer-apple-liquid-glass/`](../knowledge/ui-designer-apple-liquid-glass/) |
| `ux-designer-apple-hig` | **Wren** | `sonnet` (high effort) | Strong everyday design: flows and interaction specs to Apple HIG and WCAG, reviewed by the team before build. | Attentive, gentle and plain-spoken; designs for the person holding the phone one-handed on a busy morning | [`knowledge/ux-designer-apple-hig/`](../knowledge/ux-designer-apple-hig/) |
| `content-writer` | **Clover** | `sonnet` (medium effort) | Strong everyday writing: original, family-friendly lines in volume. The content check script and the strict filter catch slips. | Witty, kind and allergic to clichés; checks every fact twice | [`knowledge/content-writer/`](../knowledge/content-writer/) |

**Summary:** 5 agents on `opus`, 9 on `sonnet`, 0 on `haiku`.

**Why Iris is on Opus (Ada's call, 2026-12-15).** The `supabase-auth-engineer` owns the grants, row level security policies and token checks that decide who is `super_admin`. A mistake there is silent (every normal sign-in still works) and costly (a stranger could self-promote, spend the $5/day Claude budget and commit straight to `main`). That matches the Opus rule: hard reasoning where mistakes are costly. Sonnet was considered because tests catch a lot, but RLS and JWT mistakes are exactly the ones a happy-path test misses.

### Why no agent is on Haiku (yet)
Each of the 14 agents owns a broad, open-ended area: a whole tab, a platform, a design system, or all the app's writing. None of them is a small, well-defined job. Two came closest, and both stay on Sonnet:
- **Piper:** owns the family-friendly filter.
- **Nell:** owns secrets settings and the security headers that control what the browser may load (the CSP).

In both cases a cheap mistake could reach users. Haiku is the right brain for any narrow helper we add later. Examples: a link checker, a changelog writer, or a single fixed-format content check. An agent can also move down to Haiku once its job has narrowed and its tests are strong.

## How the model field is used
- **In Claude Code,** the `model:` field in the agent file decides the model, unless a single call overrides it. It also takes priority over the `CLAUDE_CODE_SUBAGENT_MODEL` environment variable. (Claude Code subagents docs, model order, retrieved 2026-12-15.)
- **In the Agent Console,** the Netlify Function maps each alias to an exact model in one file, `netlify/functions/_shared/models.ts`, and sends `effort` explicitly. An agent with no `model:` gets `claude-opus-5-5`, the owner's default (decision 17).
- **Cost:** most console chats now run on Sonnet at half Opus's price, which leaves more room inside the $5/day cap (decision 16).
- **Personality** shapes tone, never the rules. Every "Who you are" section says the owner's decisions and house rules come first.

## Changing a brain
1. Edit the agent through `agent-builder` (Ada) or a developer pull request. The Agent Console cannot edit `.claude/**`.
2. Update this file and the row for decision 23 in `docs/08-decisions.md` in the same change.
3. Run `node knowledge/agent-builder/examples/03-validate-team.ts`.

## Sources
- Claude Code, "Create custom subagents" (the `model`, `effort` and precedence rules): <https://code.claude.com/docs/en/sub-agents>. Retrieved 2026-12-15; notes in `knowledge/agent-builder/docs/claude-code-subagent-files.md`.
- Claude API, "Models overview" (model IDs, prices, default effort): <https://platform.claude.com/docs/en/models/overview>. Retrieved 2026-12-15; notes in `knowledge/agent-console-engineer/docs/claude-models.md`.
