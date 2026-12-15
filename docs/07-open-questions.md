# 7. Open questions for the owner

> **Answered on 2026-12-15** (two rounds; the second round made Approve commit straight to `main`). See [08-decisions.md](08-decisions.md) for the decisions, which override the defaults below.

Each question has our **recommended default**, which the agent team will use unless you decide otherwise.

## Product and content
1. **Unverified fun facts.** The Useless Facts API returns adult, false and garbled items (see doc 02). Is a filtered fact labeled "just for fun, not checked" OK, or should the cookie show **only facts a person has reviewed**? *Default: filtered and labeled API facts, plus checked backup facts.*
2. **Audience age.** Is the app meant to be safe for children (stricter filters, no "romance" fortunes), or for teens and adults? *Default: family-friendly for all ages.*
3. **Tone and look.** Cozy pastel, starry night, or bright and playful? Any colours, fonts or a mascot you already like? *Default: deep-indigo night sky with warm gold accents.*
4. **Languages.** English only at launch? (Useless Facts also supports German.) *Default: English only.*
5. **Lucky number** on the cookie slip: keep it or drop it? *Default: keep, labeled for fun.*
6. **Habit limit.** Is a maximum of 7 daily habits right? *Default: 7.*
7. **Gentle stats.** Show "4 of the last 7 days" for habits, or no stats at all? *Default: show it, with no streaks.*
8. **Default reminder time** for the Google Calendar link. *Default: 9:00 local time, user can change.* Should we also offer an `.ics` download for Apple and Outlook calendars? *Default: yes.*

## Names and legal
9. **Names.** No app called "Lucky Little Day" or "Stardust Globe" exists on the US App Store, but "Lucky Little Day" is a popular 2026 song title. Keep both names? Do you want a trademark search before launch? *Default: keep both; trademark search only before any commercial or app-store launch.*
10. **Domain.** Use the free `*.netlify.app` address, or a custom domain you own? *Default: `lucky-little-day.netlify.app` if available.*
11. **Privacy and disclaimer pages.** Is a short "for entertainment only" note plus a one-page privacy note ("everything stays on your device") enough? *Default: yes.*
12. **Analytics.** None at all, or privacy-friendly page counts (e.g. Netlify's built-in analytics)? *Default: none.*

## Agent Console
13. **Commit target.** Should approved changes go **straight to `main`** (deploys immediately), or to an **`agent/*` branch with a Deploy Preview** that you promote with a second click? *Default: straight to `main` as you described, with the preview flow as an option.*
14. **Branch protection.** Does (or will) `main` require pull requests? If so, the console must open PRs instead of committing directly. *Default: no protection on `main`, so the console commits directly.*
15. **Allow-list scope.** May agents change **UI code** (`src/**/*.ts`, CSS, HTML), or only **content JSON and docs** at first? *Default: content + docs + UI code, but never functions, config, workflows or agent files.*
16. **Budgets.** What daily limits feel right? *Default: 200 chat messages, 20 jobs and $5 estimated spend per day, plus a monthly spend limit in the Anthropic Console that you set.*
17. **Default model.** Agents without a `model` use `claude-opus-5-5`. Do you prefer cheaper `claude-sonnet-5-5` for chat? *Default: use each agent's own `model`; fall back to Opus 5.5.*
18. **Personality field.** May we add a custom `personality:` line to each `.claude/agents/*.md` frontmatter, or should personality come from the `description`? *Default: add `personality:`, after checking that Claude Code accepts the extra field.*
19. **Login method.** Email + password + authenticator-app MFA (no emails), or magic-link email? *Default: password + MFA.*
20. **GitHub token type.** A fine-grained personal access token (simple, rotate every ≤ 90 days), or a GitHub App (more setup, short-lived tokens, bot author)? *Default: fine-grained PAT for v1.*
21. **Long jobs.** Are 15-minute background jobs enough, or do you expect hour-long agent runs (which would point to Netlify Server or Anthropic Managed Agents)? *Default: 15-minute background jobs that can pause and continue.*
22. **Netlify plan.** Which Netlify plan is the site on? (Background functions are on credit-based Free, Personal and Pro plans; check your account.)

## Accounts you will need to create (not questions, but blockers)
- Netlify site connected to `sharaspec/fortune-teller`.
- Anthropic Console: a workspace and API key for this app, with a spend limit.
- GitHub fine-grained token (later, with the console).
- Supabase project and the single admin user (later step).
