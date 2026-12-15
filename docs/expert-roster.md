# Expert roster: who designs, builds, tests, deploys and runs Lucky Little Day

**Architecture decision (owner, 2026-12-15; accounts updated in the third round).** Lucky Little Day is a **PWA on Netlify**: a static front end with three tabs (**Stardust Globe**, **Fortune Cookie**, **Micro Quests**) that never need an account, **Netlify Functions** for the Claude and GitHub calls, and **Supabase Auth** for optional public accounts (email + password, Continue with Google) and the `super_admin` role that alone may use the Agent Console.

> Note for the architect: one small extra function stays in the design. The Bored API sends no CORS header, so `/api/quests` proxies and caches it (see [02-apis.md](02-apis.md)). It holds no secrets and calls no Claude or GitHub API.

This roster has **12 required agents** (exact names as given) and **2 added agents** that an app like this really needs (`frontend-engineer`, and `supabase-auth-engineer` since accounts became public in the third round of decisions). It replaces the nine-agent draft in [09-agent-team.md](09-agent-team.md). The mapping is at the end.

---

## 1. The roster

Names, models and personalities are listed in [agent-brains.md](agent-brains.md).

| # | Agent | Name | One-line job | Status |
|---|---|---|---|---|
| 1 | `orchestrator` | **Juniper** | Runs the team: turns the owner's goals into a plan, assigns work, tracks decisions and signs off each milestone. | Required |
| 2 | `agent-builder` | **Ada** | The meta agent: writes, tests and improves every agent file in `.claude/agents/`, including its own. | Required |
| 3 | `software-architect` | **Linden** | Owns the system design (static site, Functions, Blobs, Supabase Auth), its boundaries and its decision records. | Required |
| 4 | `free-api-integrator` | **Piper** | Connects Advice Slip, Useless Facts and the Bored API with timeouts, caching, content filters and backup lists. | Required |
| 5 | `pwa-mobile-engineer` | **Milo** | Makes the app installable on iPhone and Android, work offline, and react to a shake (with a tap fallback). | Required |
| 6 | `security-engineer` | **Rook** | Threat-models and reviews everything sensitive: secrets, auth, the path allow-list, CSP and prompt injection. | Required |
| 7 | `agent-console-engineer` | **Otto** | Builds the admin Agent Console: Claude API chat and jobs, and approved GitHub commits, from Netlify Functions. | Required |
| 8 | `ui-designer-apple-liquid-glass` | **Sable** | Designs the visual layer: pastel Liquid-Glass-inspired materials, the Stardust Globe, the cookie, icons and motion. | Required |
| 9 | `ux-designer-apple-hig` | **Wren** | Designs the flows and interactions to Apple Human Interface Guidelines standards, with accessibility and no-pressure habits built in. | Required |
| 10 | `content-writer` | **Clover** | Writes all original, family-friendly globe answers, cookie fortunes, quests, backup lists and microcopy, plus the separate opt-in grown-up lists. | Required |
| 11 | `qa-engineer` | **Tess** | Proves it works: unit, end-to-end, offline, device-emulation and accessibility tests, and release checks. | Required |
| 12 | `netlify-engineer` | **Nell** | Owns the Netlify side: build and deploy config, Functions settings and limits, env vars, headers, Blobs, previews and rollbacks. | Required |
| 13 | `frontend-engineer` | **Fern** | Builds the three tabs in TypeScript: screens, animations, on-device storage, sharing and the calendar link. | **Added** |
| 14 | `supabase-auth-engineer` | **Iris** | Builds optional accounts with Supabase Auth (email + password, Continue with Google), the `profiles` table with row level security, and the token + `super_admin` check in front of every Claude or GitHub function. | **Added** (third round) |

### Why `frontend-engineer` is added
No required role implements the app's screens. The designers specify them; `pwa-mobile-engineer` owns install, offline and the shake sensor; `free-api-integrator` owns data. Someone must build the tab UIs, the glitter canvas, the cookie flip, the Micro Quests lists, Done/Skip/Undo, habit dates, sharing and the Google Calendar link. That is a full-time engineering role.

### Why `supabase-auth-engineer` is added (third round, 2026-12-15)
The first roster left auth to `security-engineer` and `agent-console-engineer`, because Supabase was only a single-admin login. The owner then made accounts **public and optional** (email + password with sign up, log in, log out and forgot password, plus Continue with Google), added a `profiles` table with a `role` column and row level security, and made every Claude or GitHub function check the token and the role on every request. That is a full build area with silent, costly failure modes (a wrong grant lets a stranger become `super_admin`), and it touches the browser, the database and the functions. Iris builds it; Rook (`security-engineer`) still reviews and signs off.

### Considered and *not* added (covered by shared skills instead)
| Candidate | Why not needed | Covered by |
|---|---|---|
| Accessibility specialist | WCAG work is spread across design, build and test | Wren (design), `frontend-engineer` (build), `qa-engineer` (verify) |
| DevOps / release manager | Netlify handles CI/CD; nothing else to run | `netlify-engineer` + `qa-engineer` |
| Fact-checker | Backup facts are a small list | `content-writer` (sources) + `free-api-integrator` (filters) |
| Motion designer | Two signature animations | Sable + `frontend-engineer` |
| Legal/IP reviewer | Main risks are known (Magic 8 Ball, Apple assets) | `content-writer`, Sable, Wren, `orchestrator` (see skill S10) |

---

## 2. Skills, and which agents share them

**Bold** marks the skill's **lead** (owns the standard and has final say). The others use the skill in their own work.

Each skill is a project skill at `.claude/skills/<name>/SKILL.md` (the name under each title), preloaded into its agents through the `skills:` field.

### Leadership and agents
| ID | Skill | What it means here | Agents |
|---|---|---|---|
| S1 | Team orchestration<br>`team-orchestration` | Plans in small steps, delegation, milestone sign-off, escalating owner decisions | **orchestrator**, software-architect, agent-builder |
| S2 | Decision and doc stewardship<br>`decision-stewardship` | Keeps `docs/08-decisions.md` and the design docs true; one change updates both | **orchestrator**, software-architect, agent-builder, security-engineer |
| S3 | Agent authoring<br>`agent-authoring` | Subagent files: frontmatter (`name`, `description`, `tools`, `model`, `effort`, `personality`), clear delegation descriptions, least-privilege tool lists | **agent-builder**, orchestrator, agent-console-engineer |
| S4 | Prompt engineering and agent evals<br>`agent-prompts-and-evals` | System prompts that work in Claude Code *and* the console; small eval sets to check agents improved | **agent-builder**, agent-console-engineer, qa-engineer, content-writer |
| S5 | Cost control<br>`cost-control` | Claude spend caps, Netlify Free-plan credits, Bored API's 100 requests / 15 min | **orchestrator**, agent-console-engineer, netlify-engineer, free-api-integrator, agent-builder |

### Architecture and platform
| ID | Skill | What it means here | Agents |
|---|---|---|---|
| S6 | System architecture<br>`system-architecture` | Static front end + Functions + Blobs + Supabase Auth (optional accounts, `super_admin` role); boundaries; decision records | **software-architect**, netlify-engineer, agent-console-engineer, security-engineer, supabase-auth-engineer |
| S7 | TypeScript and Vite<br>`typescript-vite` | Strict TS, ES modules, small bundles, shared types | **software-architect**, frontend-engineer, free-api-integrator, pwa-mobile-engineer, agent-console-engineer, netlify-engineer, qa-engineer, supabase-auth-engineer |
| S8 | Netlify Functions<br>`netlify-functions` | Modern handler syntax, `config.path`/`rateLimit`, 60 s sync and streaming limit, 15-min background jobs, 256 KB background payloads, idempotent retries | **netlify-engineer**, agent-console-engineer, free-api-integrator, software-architect, supabase-auth-engineer |
| S9 | Netlify platform<br>`netlify-platform` | `netlify.toml`, `_headers`, env vars (no Functions-only scope on Free), Blobs, CDN cache headers, Deploy Previews, rollbacks | **netlify-engineer**, security-engineer, agent-console-engineer, free-api-integrator, pwa-mobile-engineer, supabase-auth-engineer |

### Content and originality
| ID | Skill | What it means here | Agents |
|---|---|---|---|
| S10 | IP originality<br>`ip-originality` | Nothing from the Magic 8 Ball (name, look, answers); no copied fortunes; no Apple assets the license limits to Apple platforms (SF Symbols, SF Pro font files). Use `system-ui` and our own icons | **orchestrator**, content-writer, ui-designer-apple-liquid-glass, ux-designer-apple-hig |
| S11 | Original family-friendly writing<br>`family-friendly-writing` | Brand voice, globe answers, fortunes, quests, backup advice, disclaimers | **content-writer**, ux-designer-apple-hig |
| S12 | Content safety filtering<br>`content-safety-filtering` | Word and topic denylists, blocked fact ids, retry-then-backup, labeling "not checked" | **free-api-integrator**, content-writer, qa-engineer, security-engineer |
| S13 | Fact-checking and sourcing<br>`fact-checking` | Every backup fact has a reliable `sourceUrl`; known myths excluded | **content-writer**, free-api-integrator, qa-engineer |

### Data and APIs
| ID | Skill | What it means here | Agents |
|---|---|---|---|
| S14 | Resilient HTTP integration<br>`resilient-http` | 4 s timeouts, response validation, CORS realities, rate limits, silent fallback | **free-api-integrator**, agent-console-engineer, pwa-mobile-engineer, netlify-engineer |
| S15 | Caching strategy<br>`caching-strategy` | CDN headers and Blobs for `/api/quests`; never reuse random results; never cache private or authorized responses | **free-api-integrator**, pwa-mobile-engineer, netlify-engineer, security-engineer |
| S16 | On-device storage<br>`on-device-storage` | Versioned `localStorage`, local-date keys, rollover, pruning, `storage.persist()`, iOS eviction rules | **frontend-engineer**, pwa-mobile-engineer, qa-engineer, security-engineer, supabase-auth-engineer |

### Mobile and PWA
| ID | Skill | What it means here | Agents |
|---|---|---|---|
| S17 | PWA installability<br>`pwa-installability` | Manifest, icons and screenshots, iOS "Add to Home Screen" hint, `beforeinstallprompt`/`navigator.install`, when a native wrapper would be needed | **pwa-mobile-engineer**, netlify-engineer, ui-designer-apple-liquid-glass, qa-engineer |
| S18 | Service worker and offline<br>`service-worker-offline` | Precache the shell and backup lists, network-first with timeouts, update toast | **pwa-mobile-engineer**, free-api-integrator, netlify-engineer, qa-engineer, supabase-auth-engineer |
| S19 | Device motion<br>`device-motion` | `devicemotion`, iOS `requestPermission()` on tap, shake thresholds and cooldown, tap fallback | **pwa-mobile-engineer**, frontend-engineer, ux-designer-apple-hig, qa-engineer |

### Design
| ID | Skill | What it means here | Agents |
|---|---|---|---|
| S20 | Visual design, Liquid-Glass-inspired<br>`liquid-glass-visual-design` | Pastel-tinted translucent layers in CSS (`backdrop-filter`, layered gradients, specular highlights), tokens, icons, the original glass-dome globe, contrast kept ≥ 4.5:1 on glass | **ui-designer-apple-liquid-glass**, frontend-engineer, ux-designer-apple-hig |
| S21 | Motion design<br>`motion-design` | Stardust canvas, cookie crack and slip flip; reduced-motion and reduced-transparency versions; GPU-friendly effects | **ui-designer-apple-liquid-glass**, frontend-engineer, ux-designer-apple-hig, qa-engineer |
| S22 | Interaction design (Apple HIG)<br>`hig-interaction-design` | Bottom tab bar, 44 pt targets, clear feedback, gestures with button alternatives, gentle onboarding, no-pressure habit patterns | **ux-designer-apple-hig**, ui-designer-apple-liquid-glass, frontend-engineer, content-writer |
| S23 | Accessibility (WCAG 2.2 AA)<br>`accessibility-wcag` | Motion actuation alternative (2.5.4), polite live regions, focus order, contrast, Dynamic Type, VoiceOver/TalkBack | **ux-designer-apple-hig**, qa-engineer, frontend-engineer, ui-designer-apple-liquid-glass, pwa-mobile-engineer, supabase-auth-engineer |
| S24 | Front-end performance<br>`frontend-performance` | Bundle under 100 KB gzipped, LCP under 2.5 s, capped particle counts, limited `backdrop-filter` layers on mid-range phones | **frontend-engineer**, pwa-mobile-engineer, netlify-engineer, ui-designer-apple-liquid-glass |

### Agent Console
| ID | Skill | What it means here | Agents |
|---|---|---|---|
| S25 | Claude API<br>`claude-api-console` | Messages API, model IDs, streaming, manual tool loop, strict tools, prompt caching, refusals, effort, budgets | **agent-console-engineer**, agent-builder, software-architect, security-engineer |
| S26 | GitHub REST<br>`github-rest` | Git Data API single-commit changes, branches and PRs, merge, fine-grained token scopes | **agent-console-engineer**, security-engineer, netlify-engineer |
| S28 | Console operations<br>`agent-console-operations` | Running the console day to day: kill switch, daily caps, reviewing proposals and previews, token rotation, reading transcripts to improve agents | **orchestrator**, agent-console-engineer, agent-builder, security-engineer, netlify-engineer |

### Accounts
| ID | Skill | What it means here | Agents |
|---|---|---|---|
| S27 | Supabase Auth<br>`supabase-auth` | Optional public accounts (email + password, Continue with Google), PKCE and exact redirect URLs, sessions, no account enumeration; the server-side token + `super_admin` check on every Claude or GitHub request; publishable key only, never the secret key | **supabase-auth-engineer**, security-engineer, agent-console-engineer, software-architect, frontend-engineer, qa-engineer |
| S32 | Postgres row level security<br>`postgres-rls` | `public.profiles` (role `user` \| `super_admin`): RLS read-own-row, revoke default grants, no client write path to `role`, security definer sign-up trigger, RLS tests | **supabase-auth-engineer**, security-engineer, software-architect, qa-engineer |
| S33 | Continue with Google<br>`google-sign-in` | Google Cloud OAuth client and consent screen, redirect URI rules, minimal scopes, Google's button branding, identity linking | **supabase-auth-engineer**, security-engineer, ux-designer-apple-hig, ui-designer-apple-liquid-glass |

### Security and quality
| ID | Skill | What it means here | Agents |
|---|---|---|---|
| S29 | Application security<br>`application-security` | Threat models, secrets handling, path allow-list, CSP, `textContent`-only rendering, prompt-injection defenses, dependency audits | **security-engineer**, agent-console-engineer, software-architect, netlify-engineer, free-api-integrator, supabase-auth-engineer |
| S30 | Test automation<br>`test-automation` | Vitest, Playwright with phone emulation, API mocking, offline, synthetic shakes, `axe` scans, nightly API contract test | **qa-engineer**, frontend-engineer, free-api-integrator, pwa-mobile-engineer, agent-console-engineer, supabase-auth-engineer |
| S31 | Release and deploy<br>`release-and-deploy` | Deploy Previews for developer PRs, production deploys from `main` (agent approvals go straight to `main`), rollback, release checklist | **netlify-engineer**, qa-engineer, orchestrator |

---

## 3. Skills by agent

| Agent | Skills |
|---|---|
| `orchestrator` | S1 · S2 · S3 · S5 · S10 · S28 · S31 |
| `agent-builder` | S1 · S2 · S3 · S4 · S5 · S25 · S28 |
| `software-architect` | S1 · S2 · S6 · S7 · S8 · S25 · S27 · S29 · S32 |
| `free-api-integrator` | S5 · S7 · S8 · S9 · S12 · S13 · S14 · S15 · S18 · S29 · S30 |
| `pwa-mobile-engineer` | S7 · S9 · S14 · S15 · S16 · S17 · S18 · S19 · S23 · S24 · S30 |
| `security-engineer` | S2 · S6 · S9 · S12 · S15 · S16 · S25 · S26 · S27 · S28 · S29 · S32 · S33 |
| `agent-console-engineer` | S3 · S4 · S5 · S6 · S7 · S8 · S9 · S14 · S25 · S26 · S27 · S28 · S29 · S30 |
| `supabase-auth-engineer` | S6 · S7 · S8 · S9 · S16 · S18 · S23 · S27 · S29 · S30 · S32 · S33 |
| `ui-designer-apple-liquid-glass` (Sable) | S10 · S17 · S20 · S21 · S22 · S23 · S24 · S33 |
| `ux-designer-apple-hig` (Wren) | S10 · S11 · S19 · S20 · S21 · S22 · S23 · S33 |
| `content-writer` | S4 · S10 · S11 · S12 · S13 · S22 |
| `qa-engineer` | S4 · S7 · S12 · S13 · S16 · S17 · S18 · S19 · S21 · S23 · S27 · S30 · S31 · S32 |
| `netlify-engineer` | S5 · S6 · S7 · S8 · S9 · S14 · S15 · S17 · S18 · S24 · S26 · S28 · S29 · S31 |
| `frontend-engineer` | S7 · S16 · S19 · S20 · S21 · S22 · S23 · S24 · S27 · S30 |

---

## 4. Persona notes for the two designers

**Sable: `ui-designer-apple-liquid-glass`.** Brings Apple's Liquid Glass sensibility (translucent, light-bending layers that let content show through) to the owner's **cozy pastel** palette: frosted lavender, peach and mint glass over a cream background, with plum text. Rules: CSS only, no Apple assets or copied UI; text on glass must still meet 4.5:1 contrast; every glass layer has a solid fallback for **Reduce Transparency** (`prefers-reduced-transparency` where supported, plus an in-app toggle) and for low-power phones. The Stardust Globe is our own glass dome, never anything resembling a Magic 8 Ball.

**Wren: `ux-designer-apple-hig`.** Uses Apple's Human Interface Guidelines as the quality bar on the web: a clear bottom tab bar, 44 pt touch targets, immediate feedback, buttons for every gesture, plain language, and respect for system settings (Reduce Motion, larger text). Owns the "fun without pressure" rules: no streaks, Skip equals Done, no nagging. Works hand in hand with Sable (look) and `qa-engineer` (accessibility proof).

---

## 5. Who leads each phase

| Phase | Lead | Core team | Reviewers |
|---|---|---|---|
| Design | ux-designer-apple-hig | ui-designer-apple-liquid-glass, content-writer, software-architect | orchestrator, security-engineer |
| Build | software-architect | frontend-engineer, free-api-integrator, pwa-mobile-engineer, agent-console-engineer, supabase-auth-engineer | security-engineer |
| Test | qa-engineer | everyone writes tests for their own code | ux-designer-apple-hig (accessibility) |
| Deploy | netlify-engineer | qa-engineer | security-engineer, orchestrator |
| Run the Agent Console | orchestrator | agent-console-engineer, agent-builder | security-engineer (signs off before it is switched on) |

---

## 6. Mapping from the current `.claude/agents/` (nine-agent draft)

| Current agent | Becomes |
|---|---|
| `product-lead` | `orchestrator` |
| `ux-visual-designer` | split into `ui-designer-apple-liquid-glass` (Sable) and `ux-designer-apple-hig` (Wren) |
| `frontend-engineer` | `frontend-engineer` (kept, the added role) |
| `content-writer` | `content-writer` |
| `api-integration-engineer` | `free-api-integrator` |
| `pwa-platform-engineer` | split into `pwa-mobile-engineer` and `netlify-engineer` |
| `agent-console-engineer` | `agent-console-engineer` |
| `security-reviewer` | `security-engineer` (now also designs, not only reviews) |
| `qa-accessibility-engineer` | `qa-engineer` (accessibility design moves to Wren) |
| — | **new:** `agent-builder`, `software-architect`; later `supabase-auth-engineer` (third round) |

The agent files in `.claude/agents/` follow this roster: 14 project subagents, each wired to its skills with the `skills:` field, and 33 project skills in `.claude/skills/` (S27 was renamed from `supabase-login` to `supabase-auth` in the third round; S32 and S33 are new). Only `orchestrator` can start other agents; experts hand off through it (see `CLAUDE.md`). The six renamed or split draft agents were removed and remain in git history.

Each agent also has a knowledge folder, `knowledge/<agent>/`, with `docs/` (reference notes from official sources, each with its link and the date retrieved) and `examples/` (two or three worked examples, run where they are code). Every agent file has a **"Before you answer"** section: read the whole folder first and prefer it over memory; `docs/08-decisions.md` still wins if they disagree. `knowledge/agent-builder/examples/03-validate-team.ts` checks the wiring.

## Sources
- Apple, [Human Interface Guidelines](https://developer.apple.com/design/human-interface-guidelines/) (incl. [Materials](https://developer.apple.com/design/human-interface-guidelines/materials), [Accessibility](https://developer.apple.com/design/human-interface-guidelines/accessibility), [Tab bars](https://developer.apple.com/design/human-interface-guidelines/tab-bars))
- Apple, [SF Symbols](https://developer.apple.com/sf-symbols/) and [Fonts](https://developer.apple.com/fonts/) (license terms limit use to Apple platforms)
- Claude Code, [Create custom subagents](https://code.claude.com/docs/en/sub-agents)
- Project docs [01](01-product-and-tabs.md)–[09](09-agent-team.md) in this folder
