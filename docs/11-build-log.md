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

## Checks (Tess, Nell and Rook's checklists, run by Juniper)
| Check | Result |
|---|---|
| `npm run build` (typecheck + Vite build + `dist/` secret scan) | ✅ 0 type errors; 15.8 KB gzipped app JS; **0 secrets in 14 files** |
| `npm test` (Vitest) | ✅ **17/17** (storage and dates across DST, tip of the day, lucky number 1–99, Advice Slip parser, fact filter, quest filter, calendar link, list parser, gentle habit stats, shake detector, secret scan, content rules) |
| `npm run check:content` | ✅ 62 globe answers, 64 fortunes, 45 quests, 30 advice, 31 tips, 22 facts, 15 + 20 grown-up |
| `npm run e2e -- --trace off` (Playwright Chromium, emulated iPhone 13, Pixel 7 and a 1280×800 laptop) | ✅ **39/39** (13 tests × 3 devices): title header and exactly three tabs, no sideways scroll, no console errors; axe (WCAG 2.2 AA tags) 0 serious or critical on all tabs and pages; Shake button puts the answer **inside the globe's dome**, question cleared and never stored; reduced motion (no wobble, fade); synthetic device shake; cookie breaks on tap and on Enter, front = fortune, back = fact + lucky number 1–99, New cookie; share with copy fallback; quests Done/Undo/Skip, list, habits persisted across reload; **every API at 500, timeout and garbage** still shows content and no error; **offline** after first visit |
| Screenshots for the owner | `docs/screenshots/` (globe before and after on iPhone; globe after on laptop; cookie before, after and back on iPhone; cookie after on laptop) |
| `netlify serve` (Netlify CLI 27, local) | ✅ `/`, `/how-it-works/`, `/resources/`, `/sw.js`, manifest and icons 200; CSP and security headers present; `/api/quests` 200 with **71 live Bored quests** and CDN cache headers; browser smoke test: live advice and fact, 3 quests, service worker active, **0 console errors**. Sandbox-only workarounds, not needed on Netlify: Deno from npm on PATH (the CLI's Deno download was blocked) and `--use-openssl-ca` removed from `NODE_OPTIONS` |
| Repo secret scan (`knowledge/security-engineer/examples/02-secret-scan.ts`) | ✅ 217 tracked files, 0 secrets |
| Agent and skill YAML frontmatter | ✅ 47 files parse |
| Team validator (`knowledge/agent-builder/examples/03-validate-team.ts`) | ❌ only `knowledge/supabase-auth-engineer/` is missing (Phase 2, cancelled for now). Everything else passes |

### Bugs the checks found, and the fixes
1. **Duplicate id `toast`** (the cookie's SVG gradient vs the Undo toast): Undo never showed. Renamed the gradient to `cookie-toast`.
2. **Shake sensor off on Android Chrome:** Chrome now exposes `DeviceMotionEvent.requestPermission`, so it was treated like iOS. The listener is now always attached when the setting is on; permission is asked from the settings switch or the first Shake tap.
3. **Service worker never installed:** two empty page chunks were in the precache list (404), so `addAll` failed. Empty chunks are filtered out, and install tolerates a missing file.
4. **axe `label-content-name-mismatch`** on the brand link: removed the `aria-label` (the visible text names it).

## Not done / moved
- **Phase 2 (cancelled for now):** Agents page, Google sign-in, `profiles` SQL, the super_admin gate, chat, proposals, diffs and Approve. Any started auth and console code was **removed from the build** (no placeholder screens, no unfinished buttons). The design stays in docs 05, 08 and 10.
- **Iris's knowledge folder** (`knowledge/supabase-auth-engineer/`) is not written, so `node knowledge/agent-builder/examples/03-validate-team.ts` reports only that folder as missing.
- **Backup fact sources** need a human check (`verifiedLive: false`).

## Real agent review round (main session, 2026-12-15)
After Phase 1, the main session started five real expert subagents in parallel to review the finished app, each writing its own findings to `docs/reviews/`: Sable (visual), Wren (flow and accessibility), Clover (content), Rook (security) and Tess (QA).
- **Clover (content-writer)** finished: `docs/reviews/clover-content.md`, 14 findings. Applied: items 3, 4, 5, 7, 8, 10 and 14 (the money prediction in a grown-up fortune, "Ask again" lines too close to a Magic 8 Ball answer, "simply", posture wording, smell wording, gentler stretch quests, a doodle quest's minutes). Item 6: the mcp-api.netlify.app link was kept (owner-required) and given a label. Not applied: the 22 backup facts still need a person to open their sources (item 1); spelling consistency and list sizes are nice-to-haves.
- **Sable, Wren, Rook and Tess** were stopped at their first step by the account's monthly spend limit and produced no findings.
- After the fixes: content check passed, 17/17 unit tests, build + dist secret scan (0 secrets), 39/39 e2e.

## Owner redesign: "before sunrise" (main session, 2026-12-15)
The owner asked for a darker, warmer, more human look, with a title screen first and tabs at the top. The account had reached its monthly spend limit, so expert subagents could not be started; the main session made these changes itself, following Sable's and Wren's rules, and checked them with screenshots and the full test suite.
- New palette (night indigo and plum with sunrise ambers), Fraunces display font (self-hosted, OFL), whimsical tab titles with kickers and a squiggle.
- Welcome screen with a slow sunrise and time-of-day greeting; the tabs moved to the top; the sparkles logo; a fortune-cookie app icon.
- Moonlit snow globe; the cookie redrawn as a folded crescent.
- A live Advice Slip line ("...your boss is a psychopath") got past the advice filter during the screenshot check; the filter now blocks insults, slurs about mental health, swearing and similar words, with unit tests.
- Checks: typecheck, 17 unit tests, content check, build + dist secret scan (0), 39/39 e2e including axe on the dark theme.
- Follow-up (owner): titles centered on every tab; laptop and desktop layouts now fill the screen (sunrise welcome with rituals side by side; globe beside the question; cookie beside "Write your own fortune"; quests in three columns under the tip); Today's tip became a taped paper note. Phones unchanged. Checks: 17 unit tests, 39/39 e2e.
- Follow-up (owner): My list is a ruled notebook page with tape, Daily habits an index card with a pin, on phones and laptops; the header is now nearly opaque on phones. Checks: 17 unit tests, 39/39 e2e (axe contrast included).
- Follow-up (owner): the globe now shows only its answer; Advice Slip advice moved to Micro Quests as "A little advice" with "Another one"; "Today's tip" renamed "Today's motivation"; advice filter also blocks drinks, smoking and gambling (a "round of Tequila" line had slipped through); solid header on phones. Checks: 17 unit tests, content check, 39/39 e2e.
