---
name: fact-checking
description: "Check fun facts against reliable sources before they enter facts-backup.json, and keep known myths out. Use when adding or reviewing facts."
user-invocable: false
---

# Fact-checking and sourcing (S13)

Roster skill S13 in `docs/expert-roster.md`. Used by: **content-writer** (lead), free-api-integrator, qa-engineer.

- Each backup fact: `{ "id", "text", "sourceUrl", "checkedOn": "YYYY-MM-DD" }`.
- Reliable sources: encyclopedias, museums, universities, government agencies, established science outlets. Not trivia sites, social posts or AI answers.
- Confirm with **two** sources when the fact is surprising; keep the better one in `sourceUrl`.
- Reject known myths (e.g. "only 10% of the brain", "celery has negative calories", "90% of extinct species are birds") and add their API ids to `fact-blocked-ids.json`.
- Prefer timeless facts; avoid numbers that change (populations, records) unless dated.
- If unsure, leave it out.
