# 11. Build log: Lucky Little Day, Phase 1 (2026-12-15)

Kept by Juniper (`orchestrator`). This is the real record of what happened, in order.

## Read this first: how the work was actually done
The orchestrator session that ran this build **did not have the `Agent` tool**. Its only tools were file, shell and web tools. So **no expert subagent was started in this session.** Juniper carried out every expert's step **herself**, one after another, and followed each expert's agent file: their rules, owned files, skills and knowledge folder. The waves below show the plan as it would run with the team: which steps are independent and could run in parallel, and which wait for another step's output. "Ran in parallel" therefore means **"independent; planned as parallel"**, not "executed by separate agents at the same time". The handoffs are the real data passed between steps (for example, Clover's lists feed Fern's tabs), but Juniper wrote both sides. The peer reviews were real checks against screenshots and test results, done by Juniper wearing each reviewer's checklist. They were **not** independent reviews by other agents.

To get truly parallel experts and independent reviews, start Claude Code as the orchestrator in a session where the `Agent` tool is available (`claude --agent orchestrator`). The agent files are wired for that.

## Timeline of owner changes
| When (UTC) | Change | Effect on the plan |
|---|---|---|
| ~21:30 | Original brief: add Supabase Auth (email+password and Google) + the `supabase-auth-engineer` agent | Wave 1 (Ada) done and committed as WIP `a80d40f` |
| ~22:00 | **New brief:** build the complete app; Third-round decisions (Google-only accounts, title header, on-screen Shake button) | Re-planned as a full build |
| ~22:05 | **Owner change 1 mid-build:** the Stardust Globe must look like a real snow globe (dome, scene, base, glitter inside the dome only, answer inside the globe) | Passed to the Sable / Wren / Fern / Milo / Tess steps |
| ~22:08 | **Owner change 2 mid-build:** the Fortune Cookie must be a real cookie that breaks open; slip front = fortune, back = fun fact **and** lucky number | Passed to the Sable / Wren / Fern / Clover / Tess steps; lucky number moved to the back |
| ~22:10 | **Re-scope:** Phase 1 only (tabs, APIs, pages, PWA, tests, README) | All auth and console code removed from the build |
| ~22:15 | **Phase 2 cancelled** for now: the owner needs a working app for a graded live demo | Agents page listed as future work in `docs/10-build-plan.md` |

## Wave 1: agent team change (before the re-scope)
| Expert (done by Juniper) | What | Files |
|---|---|---|
| Ada (`agent-builder`) | Added Iris (`supabase-auth-engineer`, opus/xhigh) with skills `supabase-auth` (S27, renamed from `supabase-login`), `postgres-rls` (S32) and `google-sign-in` (S33). Edited the generator scripts and regenerated 14 agents and 33 skills | `.claude/agents/*`, `.claude/skills/*`, `docs/expert-roster.md`, `docs/agent-brains.md`, `CLAUDE.md`, the validator's OPUS set |

Handoff: Ada → Juniper: "Iris's knowledge folder is missing, so the team validator fails until it exists." **Still open** (Phase 2 was cancelled). See "Not done".

## Phase 1 waves
### Wave A: foundations (independent, planned parallel)
| Expert (done by Juniper) | What | Files |
|---|---|---|
| Linden (`software-architect`) + Nell (`netlify-engineer`) | Scaffold: Vite 8 multi-page build, strict TypeScript, build-time service-worker plugin, `netlify.toml` with CSP and security headers, post-build secret scan | `package.json`, `package-lock.json`, `tsconfig.json`, `vite.config.ts`, `netlify.toml`, `.gitignore`, `.env.example`, `scripts/scan-dist-secrets.ts` |
| Clover (`content-writer`) | Original lists: **62** globe answers (3 moods), **64** fortunes, **45** backup quests, 30 advice, 31 tips, 22 backup facts with sources, plus opt-in grown-up lists (15 + 20). Content check script | `src/content/*.json`, `scripts/check-content.ts` |
| Wren (`ux-designer-apple-hig`) | Flow: title header (not a tab) → three-tab bottom bar; Shake button always visible; question never stored; Done/Skip/Undo; habits reset daily with gentle counts; settings in the menu; How it works / Resources in the footer and menu | Structure of `index.html` |

Handoffs:
- Clover → Fern: list file names and shapes (`id`, `text`, `mood`, `minutes`, `sourceUrl`).
- Wren → Sable and Fern: the screen structure and states.

### Wave B: look and data (independent, planned parallel; needs wave A)
| Expert (done by Juniper) | What | Files |
|---|---|---|
| Sable (`ui-designer-apple-liquid-glass`) | Cozy pastel glass system. **Snow globe:** clear SVG dome with highlights, a snowy village scene, a wooden base with a "Stardust Globe" plate. **Fortune cookie:** golden SVG with two lobes and a centre fold, clipped along a jagged crack into two halves, with crumbs and a paper slip. Calm-motion and reduced-transparency fallbacks. Icons drawn in SVG, PNGs rendered from it | `src/styles/app.css`, SVG in `index.html`, `public/icons/*`, `scripts/make-icons.ts` |
| Piper (`free-api-integrator`) | 4 s timeouts; Advice Slip parser (handles `id`/`slip_id` and HTTP-200 errors); strict fact filter with the "not checked" label; `/api/quests` Netlify Function (Bored API, Blobs + CDN cache, rate limit, never fails) | `src/lib/api/*`, `netlify/functions/quests.mts`, `netlify/functions/_shared/quests-core.ts` |

Handoffs:
- Sable → Fern: the `wobble`, `open`, `animate-in` and `fade-in` class hooks, and the dome geometry (canvas at 10% / 8.33%, 80% × 66.7% of the globe box).
- Piper → Fern: `getAdvice()`, `getFact()` and `getQuestCatalogue()` never throw and always return content.

### Wave C: build (independent, planned parallel; needs wave B)
| Expert (done by Juniper) | What | Files |
|---|---|---|
| Fern (`frontend-engineer`) | Shell and tab routing with focus management; globe reveal (fits the answer on the frosted disc, with a "more" line for very long advice); cookie break → slip → flip → new cookie; write-and-share (Web Share, else copy); Micro Quests (daily tip, plain calendar link, quests, paste-a-list, habits, Undo toast); settings with the grown-up 18+ confirm | `src/app/*`, `src/tabs/*`, `src/lib/{dom,storage,random,settings,calendar,share,todo,habits}.ts` |
| Milo (`pwa-mobile-engineer`) | Shake detector (3 jolts in 800 ms, cooldown). The iOS motion permission is asked only from a tap on the settings switch. Manifest, service worker (precache, network-first pages, never caches other origins or authorized requests), update toast, install button and iOS hint | `src/lib/shake.ts`, `src/sw-template.js`, `src/app/sw-register.ts`, `public/manifest.webmanifest` |
| Clover (`content-writer`) | How it works page (entertainment-only note, how each tab works, privacy: what is stored where) and Resources page (the APIs, the GitHub repo, mcp-api.netlify.app, official docs) | `how-it-works/index.html`, `resources/index.html` |

### Wave D: one quick review round (planned parallel) and fixes
| Reviewer (done by Juniper) | Looked at | Findings | Fix |
|---|---|---|---|
| Sable + Wren | Phone screenshots of the globe and cookie (before, during, after) | 1. On an iPhone-sized screen the globe's base and plate sat behind the tab bar. 2. The first cookie shape read more like a dumpling or taco than a fortune cookie. 3. The open halves ran off-screen | 1. Globe sized from the viewport height. 2. Cookie redrawn with two pinched lobes and a centre fold. 3. Split distance and cookie width reduced. Re-checked with screenshots: both now read as the real objects |
| Fern (self-check) | Typecheck | `erasableSyntaxOnly` rejected two constructor parameter properties | Rewritten as plain fields |
| Wren | Tab bar | The `aria-current` toggle was wrong; the toast button kept the "Refresh" label | Fixed |
| Rook (`security-engineer`) | `netlify.toml` CSP, the function, `dist/` | CSP without inline scripts or styles; `connect-src` limited to our two APIs (Supabase removed in Phase 1); the function holds no secrets and its test overrides work only with `LLD_TEST_MODE=1`; secret scan 0 hits | None needed |
| Clover | Lists and pages | The content check passes. Backup fact sources could **not** be opened from this session (hosts blocked), so each fact is marked `verifiedLive: false` | Open item for a person before launch |
| Tess (`qa-engineer`) | Unit and e2e | See "Checks" | — |

## Checks (filled in as they ran)
See the summary at the end of this file.

## Not done / moved
- **Phase 2 (cancelled for now):** Agents page, Google sign-in, `profiles` SQL, the super_admin gate, chat, proposals, diffs and Approve. Any started auth and console code was **removed from the build** (no placeholder screens, no unfinished buttons). The design stays in docs 05, 08 and 10.
- **Iris's knowledge folder** (`knowledge/supabase-auth-engineer/`) is not written, so `node knowledge/agent-builder/examples/03-validate-team.ts` reports only that folder as missing.
- **Backup fact sources** need a human check (`verifiedLive: false`).
