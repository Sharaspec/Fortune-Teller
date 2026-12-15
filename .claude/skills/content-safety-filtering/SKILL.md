---
name: content-safety-filtering
description: "Filter API text (Useless Facts, Advice Slip, Bored activities) so only family-friendly, sensible items reach users, with labels and backups. Use when touching filters, denylists or API content."
user-invocable: false
---

# Content safety filtering (S12)

Roster skill S12 in `docs/expert-roster.md`. Used by: **free-api-integrator** (lead), content-writer, qa-engineer, security-engineer.

Live samples (2026-12-15) showed adult content, myths and typos in Useless Facts (all from one humor site). Pipeline for facts (advice uses steps 1–2):
1. **Shape:** 20–220 chars, `language === "en"`, no URL, balanced quotes.
2. **Word/topic denylist** (`src/content/fact-denylist.json`, whole-word, case-insensitive): sexual terms and body parts, naked/nude, drugs, alcohol, poison, inject, kill, death/died/dead, suicide, murder, weapon, blood, war, slavery, religion, politics, slurs, profanity.
3. **Blocked ids** (`fact-blocked-ids.json`) for known myths.
4. **Retry up to 2 times**, then use `facts-backup.json`.
5. **Label** API facts "Fun fact (just for fun, not checked)"; only backup facts get "Fun fact ✓".
- **Grown-up mode never loosens the fact filter.**
- **Quests:** `duration === "minutes"`, `participants === 1`, `kidFriendly`, `price <= 0.1`, key not in `quest-denied-keys.json`; reword with `quest-overrides.json`.
- All filtered text is still rendered with `textContent`.
- Every filter rule has a unit test using the real bad samples in `docs/02-apis.md`.
