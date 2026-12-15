---
name: family-friendly-writing
description: "The Lucky Little Day voice and content rules for globe answers, fortunes, advice, quests, microcopy and the opt-in grown-up lists. Use when writing or reviewing any user-facing words."
user-invocable: false
---

# Original family-friendly writing (S11)

Roster skill S11 in `docs/expert-roster.md`. Used by: **content-writer** (lead), ux-designer-apple-hig.

**Voice:** cozy, playful, encouraging, never preachy. Short sentences, gentle humour, second person. English only.

| List | Size | Length |
|---|---|---|
| `globe-answers.json` (moods `yes`/`maybe`/`notNow`) | 60–100 | ≤ 60 chars |
| `fortunes.json` | 150–250 | ≤ 120 chars |
| `advice-backup.json` | 60–100 | ≤ 120 chars |
| `quests-backup.json` | 60+ | ≤ 80 chars |
| `fortunes-grownup.json` / `globe-answers-grownup.json` (opt-in) | 60–100 / 30–50 | as above |

**Always:** original; entertainment only (no health, illness, pregnancy, death, money or winnings, legal, exam or break-up predictions); no pressure ("you must"); no shaming of skipped days; no emoji-only lines or ASCII art.
**Default lists:** safe for children: no romance, innuendo, crude humour, violence, drugs or alcohol.
**Grown-up lists (opt-in only):** cheekier about work, dating and adult life, but never explicit, crude, hateful, or about drugs, alcohol abuse or self-harm.
**Format:** valid JSON, stable unique ids (`fortune-0001`), sorted by id. Microcopy lives in `src/content/copy.json`.
**Style examples:** "The stars are giggling: yes." · "A small kindness you forgot about is still traveling."
