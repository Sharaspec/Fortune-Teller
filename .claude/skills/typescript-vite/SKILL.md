---
name: typescript-vite
description: "Coding standards for this repo's Vite + TypeScript code (front end and Netlify Functions). Use whenever writing or reviewing TypeScript here."
user-invocable: false
---

# TypeScript and Vite (S7)

Roster skill S7 in `docs/expert-roster.md`. Used by: **software-architect** (lead), frontend-engineer, free-api-integrator, pwa-mobile-engineer, agent-console-engineer, netlify-engineer, qa-engineer, supabase-auth-engineer.

- TypeScript `strict: true`; no `any` without a comment saying why; shared types in `src/types/`.
- ES modules; small files with one job; no framework unless an ADR approves one. Main bundle **< 100 KB gzipped**.
- Validate all external data at the boundary (API responses, tool inputs, JSON content) with typed guards or a small schema library.
- Render text with `textContent`, never `innerHTML`.
- Functions: modern Netlify syntax, `export default async (req: Request, context: Context) => Response` plus `export const config`. Files end in `.mts`.
- Scripts: `npm run dev`, `npm run build`, `npm test` (Vitest), `npm run e2e -- --trace off` (Playwright), `npm run lint`.
- Format and lint before handing off; no unused exports; no console noise in production.
