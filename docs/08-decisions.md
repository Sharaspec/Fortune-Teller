# 8. Owner decisions (2026-12-15)

The owner answered the open questions from [07-open-questions.md](07-open-questions.md). **These decisions override any earlier "default" in the other docs.**

| # | Topic | Decision | Where it applies |
|---|---|---|---|
| 1 | Unverified fun facts | **Filter and label.** Use the Useless Facts API, filter it, label each fact "just for fun, not checked", and fall back to our checked facts | Doc 01 §1.3, doc 02 |
| 2 | Audience | **Family mode by default + an opt-in "grown-up mode" toggle** (see below) | Doc 01 |
| 3 | Look and mood | **Cozy pastel**: soft peach, mint and lavender on cream; rounded and calm | Doc 01, doc 03 manifest colours |
| 4 | Languages | **English only** | All |
| 5 | Lucky number on the slip | **Yes** (1–99, labeled for fun) | Doc 01 §1.3 |
| 6 | Habit limit | 7 (default kept) | Doc 01 §1.4 |
| 7 | Habit stats | **Yes**, gentle counts ("4 of the last 7 days"), never a streak that resets | Doc 01 §1.4 |
| 8 | Reminders | ~~Google Calendar link plus an `.ics` download~~ → **Google Calendar link only** (see Second round). Default time 9:00 local | Doc 01 §1.4 |
| 9 | Names and trademark | Keep **Lucky Little Day** and **Stardust Globe**. **No trademark search** now (only if it ever goes commercial) | Doc 01 §1.5 |
| 10 | Domain | **Free `*.netlify.app` address** | Doc 04 |
| 11 | Privacy and disclaimer | Short "for entertainment only" notes plus a one-page privacy note (default kept) | Doc 01 |
| 12 | Analytics | None (default kept) | Doc 04 |
| 13 | Commit target | **Approve commits straight to `main`** (final decision, second round). No preview branch, no Promote step | Doc 05 §5.3 |
| 14 | Branch protection | Not required. The preview flow works whether or not `main` is protected | Doc 05 |
| 15 | Agent write scope | **Content, docs and UI code** (functions, config, workflows, packages and agent files are always blocked) | Doc 05 §5.4 |
| 16 | Budget | **Standard**: per UTC day, 200 chat messages, 20 jobs, **$5 estimated spend**, plus a monthly spend limit you set in the Anthropic Console. Claude API calls are never free | Doc 05 §5.7 |
| 17 | Default model | **`claude-opus-5-5`** when an agent names none; otherwise each agent's own model | Doc 05 §5.1 |
| 18 | Personality | **New `personality:` frontmatter line** in each agent file (verified: Claude Code silently ignores unknown fields) | Doc 05 §5.1 |
| 19 | Admin login | **Email + password only** (no MFA), with compensating controls (see below) | Doc 05 §5.6 |
| 20 | GitHub access | **Fine-grained personal access token**, this repo only, rotate every ≤ 90 days | Doc 05 §5.5 |
| 21 | Long jobs | **15-minute background jobs that pause and offer Continue** | Doc 05 §5.8 |
| 22 | Netlify plan | **Free** (credit-based). Background Functions are listed as available on credit-based Free plans | Doc 04 §4.5 |
| 23 | Agent brains | Each agent gets a **first name, a model and a personality** (owner, 2026-12-15). `opus` for hard reasoning and costly mistakes (orchestrator, software-architect, security-engineer, agent-console-engineer); `sonnet` for everyday engineering, design and writing (the other nine); `haiku` for small, well-defined jobs (none today). Designers stay **Sable** and **Wren** | [agent-brains.md](agent-brains.md) |

## Details for the decisions that changed the design

### Grown-up mode (decision 2)
- **Off by default.** Turned on in Settings with a one-tap "I'm 18 or older" confirmation (no real age check, nothing sent anywhere), stored only on the device.
- It adds a separate list, `src/content/fortunes-grownup.json` (plus optional `globe-answers-grownup.json`), with cheekier, wittier lines about work, dating and adult life. **Still never explicit, crude, hateful, or about drugs or alcohol abuse.** It also keeps the entertainment-only rules (no health, money or legal predictions).
- **The fact filter stays strict in both modes.** The Useless Facts problems are about accuracy and explicit content, which grown-up mode does not change.
- Turning it off removes grown-up lines immediately, including from "recently shown" memory.

### Cozy pastel palette (decision 3)
Starting tokens (the design agent may refine them, but must keep contrast ≥ 4.5:1 for text):

| Token | Value | Use |
|---|---|---|
| `--cream` | `#FFF8F1` | App background, `background_color` |
| `--peach` | `#FFD8C2` | Fortune Cookie accents |
| `--mint` | `#CDEFE3` | Micro Quests accents, Done |
| `--lavender` | `#DCD3F5` | Stardust Globe accents, `theme_color` candidate |
| `--plum` | `#3B2A4A` | Body text and icons (dark text on pastels for contrast) |
| `--gold` | `#C9963A` | Small sparkle details only, never text |

The Stardust Globe stays original: a glass dome on a rounded base with **pastel stardust** (lavender, peach and mint flecks).

### ~~Preview-first approval (decision 13)~~: superseded

> **Superseded on 2026-12-15:** Approve now commits straight to `main` (see "Second round" below). The flow below is kept for history only. The token no longer needs Pull requests permission.

1. **Approve** (first click): re-check auth and allow-list, create branch `agent/<proposalId>` from `main`, make one commit with all files (Git Data API), then **open a pull request** to `main`. Netlify builds a **Deploy Preview** for every PR by default, at `https://deploy-preview-<PR number>--<site-name>.netlify.app`.
2. The console shows the PR link and the preview link, and polls until the preview is ready (from the PR's commit status / checks, read-only).
3. **Promote** (second click): auth again with `getUser()`, then merge the PR through the API (squash merge). Netlify deploys `main` to production.
4. **Discard**: close the PR and delete the branch.
5. **Token permissions change:** the fine-grained token now needs **Contents: Read and write**, **Pull requests: Read and write**, and Metadata: Read. Still **no Workflows** permission.

### Password-only login (decision 19)
The owner chose no MFA. To keep the console safe anyway:
- Use a **long, unique password** (a password manager, 16+ characters). Turn on Supabase's **leaked-password protection** and minimum password strength settings if the plan offers them.
- **Sign-ups stay disabled.** Only the one admin user exists.
- Keep sessions short (e.g. 1-hour access tokens, which is Supabase's default JWT expiry), and **call `getUser()` on Approve** so signing out everywhere takes effect at once.
- The **daily $5 cap and Anthropic Console spend limit** bound the damage if the password ever leaks.
- MFA can be added later without redesign (the check becomes `aal === "aal2"`).

## Confirmed

**Grown-up mode stays (owner, 2026-12-15).** The roster brief's "all family-friendly" describes the **default** lists. Grown-up mode remains an **opt-in** extra exactly as in decision 2: off by default, a separate list, never explicit, and the fact filter stays strict.

## Second round of decisions (owner, 2026-12-15)

These are final and override anything above.

| Topic | Decision |
|---|---|
| Tabs | **Exactly three tabs**: Stardust Globe, Fortune Cookie, Micro Quests. No fourth tab; the Agent Console stays a separate page at `/agents` |
| Email | **No Gmail API**, and no email of any kind from the app |
| Calendar | **No Google Calendar API.** Only a **plain "Add to Google Calendar" link**. **No `.ics` download** (owner confirmed: calendar link only) |
| Claude in the tabs | **No Claude calls from the three tabs.** Claude is called only from the Agent Console's Netlify Functions |
| Quest progress | **Saved on the device only** (no server, no account, no sync) |
| Globe questions | **Never stored**, not on the server and not on the device. The question field clears after each reveal |
| Agent approvals | **Approve commits straight to `main`** (replaces the preview-first flow). One click, one atomic commit, production deploy; Netlify rollback is the undo |
| Hosting | **Stay on the Netlify Free plan** for now |
| GitHub access | **Fine-grained personal access token**, this repo only, **Contents: Read and write** + Metadata: Read, no Workflows, expiry ≤ 90 days |
| Architecture | PWA on Netlify: static front end, Netlify Functions for the Claude and GitHub calls (plus the cached `/api/quests` proxy for the Bored API), Supabase only for login, added later |

## Findings that affect decisions (2026-12-15)

- **Netlify Free plan and secrets:** environment-variable scopes are a Pro/Enterprise feature, so on Free the Anthropic key and GitHub token cannot be limited to Functions and are also visible during builds. The plan stays Free (owner decision), with compensating controls: no `VITE_` secrets, no env printing in builds, a post-build secret scan of `dist/`, and the "Contains secret values" flag if the UI offers it. **Owner may want to revisit Pro before switching the Agent Console on.**
- **Basic rate limiting** (`config.rateLimit`) is available on all plans, including Free.
- **Background functions** are available on credit-based Free, Personal and Pro plans.
