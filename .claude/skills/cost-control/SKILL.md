---
name: cost-control
description: "Keep Lucky Little Day cheap to run: Claude API spend, Netlify Free-plan credits and the free APIs' rate limits. Use when choosing models, adding calls, or designing anything that runs often."
user-invocable: false
---

# Cost control (S5)

Roster skill S5 in `docs/expert-roster.md`. Used by: **orchestrator** (lead), agent-console-engineer, netlify-engineer, free-api-integrator, agent-builder.

- **Claude API is never free.** Console caps per UTC day: **200 messages, 20 jobs, $5 estimated spend** (from `usage` tokens × price), plus a monthly limit in the Anthropic Console. Prices per 1M tokens (in/out): Opus 5.5 $4/$20, Sonnet 5.5 $2/$10, Haiku 5.5 $0.10/$0.50 (≤ 100K-token prompts), Fable 5.2 $8/$40.
- Cheaper model where quality holds; set `effort` deliberately (`low`/`medium` for chat); cache the system prompt and tools.
- **Netlify Free plan:** keep builds lean, avoid function calls the browser can make itself, and cache at the CDN. Flag anything likely to exceed the free credits to the orchestrator.
- **Bored API:** 100 requests / 15 min per IP, shared by all visitors through our function, so fetch the catalogue about once a day and cache it.
- The three public tabs must cost nothing per visit beyond static hosting and the cached quest list.
