# 10. Build plan

Owner scope (2026-12-15): **Phase 1 ships now** for a graded live demo. **Phase 2 is future work** and is not in the build.

## Phase 1: the app (done 2026-12-15)
| Milestone | Owner (lead) | Done when | Status |
|---|---|---|---|
| Scaffold, config, CSP, secret scan | Linden + Nell | `npm run build` passes typecheck and finds 0 secrets | ✅ |
| Original content (≥ 60 answers, ≥ 60 fortunes, ≥ 40 quests) | Clover | `npm run check:content` passes | ✅ 62 / 64 / 45 |
| Flows and look: title header, three tabs, real snow globe, real fortune cookie | Wren + Sable | Review of the phone and laptop screenshots | ✅ |
| APIs with 4 s timeouts and backups; `/api/quests` | Piper | Unit tests; e2e with every API at 500, timeout and garbage | ✅ |
| Tabs, storage, Undo, sharing, calendar link | Fern | e2e on iPhone, Android and laptop | ✅ |
| Shake, PWA, offline | Milo | e2e synthetic shake and offline reload | ✅ |
| How it works and Resources pages | Clover | e2e links checked | ✅ |
| Tests and axe | Tess | 17 unit, 39 e2e (13 × 3 devices), axe 0 serious or critical issues | ✅ |
| Local `netlify serve` proof and README | Nell | Pages, `/api/quests` and headers served by the Netlify CLI | ✅ |

Open item for a person: confirm each backup fact's source page (`src/content/facts-backup.json` has `verifiedLive: false`, because the build session could not reach those sites).

## Phase 2: Agents page (future work, not started in the build)
Order, each step with a `security-engineer` review before the next:
1. **Iris** (`supabase-auth-engineer`): her knowledge folder (official Supabase Auth, supabase-js, Google sign-in and RLS notes plus tested examples), then the Supabase project setup guide, `supabase/migrations` (`profiles` + RLS + sign-up trigger + `delete_my_account()`), Google-only sign-in in `src/lib/auth/`, and `netlify/functions/_shared/auth.ts` (`requireSuperAdmin`: `getClaims` + `iss`/`aud` checks + own `profiles.role` read under RLS on every request).
2. **Otto** (`agent-console-engineer`): agent manifest build step, `/agents` page, chat function (each agent's own prompt, knowledge folder and model), proposals with server-side diffs, Approve = one Git Data API commit to `main`, budgets and rate limits. Everything stays behind `AGENT_CONSOLE_ENABLED=false`.
3. **Rook** (`security-engineer`): threat model and review; sign-off ("Safe to enable the Agent Console: yes/no").
4. **Tess**: e2e with mocked Supabase/JWKS (super_admin passes; user and anon refused) and mocked GitHub (double-click Approve makes exactly one commit).
5. **Owner:** create the Supabase project and the Google OAuth client (step-by-step guide), set the env vars in Netlify, grant `super_admin` by SQL, then switch the console on.

The design and decisions are already recorded in `docs/05-agent-console.md` and `docs/08-decisions.md` (Third round). Until Phase 2 ships, the app has no sign-in entry, no `/agents` page and no console code. The team validator will pass once Iris's knowledge folder exists.
