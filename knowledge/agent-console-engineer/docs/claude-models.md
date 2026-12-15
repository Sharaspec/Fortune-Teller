# Claude models: IDs, limits, prices

- **Source:** <https://platform.claude.com/docs/en/models/overview>
- **Retrieved:** 2026-12-15

## Current models (from the "Latest models" table)

| | Claude Fable 5.2 | Claude Opus 5.5 | Claude Sonnet 5.5 | Claude Haiku 5.5 |
|---|---|---|---|---|
| Claude API ID | `claude-fable-5-2` | `claude-opus-5-5` | `claude-sonnet-5-5` | `claude-haiku-5-5` |
| Use for | "demanding reasoning and long-horizon agentic work" | "long-running agentic coding and knowledge work" | "the best combination of speed and intelligence" | "high-volume, latency-sensitive tasks" |
| Price (input / output per MTok) | $8 / $40 | $4 / $20 | $2 / $10 | from $0.10 / from $0.50 |
| Thinking | Adaptive (always on) | Adaptive (always on) | Adaptive | Adaptive |
| Default effort | `high` | `medium` | `high` | `medium` |
| Context window | 1M tokens | 1M tokens | 1M tokens | 1M tokens |
| Max output | 128K tokens | 128K tokens | 128K tokens | 128K tokens |

The page says: "If you're unsure which model to use, start with Claude Opus 5.5 for most workloads."

## Notes quoted from the page
- "Every Claude model ID is a pinned snapshot, including the dateless IDs used from the 4.6 generation on." Use the IDs exactly; never add a date suffix.
- "Default effort: The effort parameter's default on the Claude API. Set effort explicitly to use a different level."
- "Batch API requests are 50% off; prompt cache reads cost 10% of the base input price (2.5% on Claude Fable 5.2 and Claude Fable 5.1, 5% on Claude Opus 5.5 and Claude Sonnet 5.5)."
- The Models API (`GET /v1/models`) returns `max_input_tokens`, `max_tokens` and a `capabilities` object per model. `capabilities.thinking.types.disabled.supported` is `false` when the model rejects `thinking: {type: "disabled"}` with a 400.

## What this means for the Agent Console
- Map agent `model:` aliases to these IDs in one file (`netlify/functions/_shared/models.ts`): `opus` → `claude-opus-5-5` (owner default), `sonnet` → `claude-sonnet-5-5`, `haiku` → `claude-haiku-5-5`, `fable` → `claude-fable-5-2`.
- On Opus 5.5 thinking is "Adaptive (always on)", so do not send `thinking: {type: "disabled"}`. Control depth with `output_config.effort`, and set it explicitly because the Opus 5.5 default is `medium`.
- Budget math for the $5/day cap uses these prices: `cost = input_tokens × in_price / 1e6 + output_tokens × out_price / 1e6` (cache reads are cheaper, so this is a safe upper estimate).
