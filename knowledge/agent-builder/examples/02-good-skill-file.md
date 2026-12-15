# Worked example 2: anatomy of a good skill

```markdown
---
name: device-motion                          # = folder name .claude/skills/device-motion/
description: "Shake-to-reveal for the Stardust Globe: devicemotion, the iOS permission flow, thresholds, and the always-available tap fallback. Use when touching shake detection or its UX."
                                             # key use case first; < 1,536 chars with when_to_use
user-invocable: false                        # background knowledge, not a /command
---                                          # NO disable-model-invocation: it would block preloading

# Device motion and shake detection (S19)

Roster skill S19. Used by: **pwa-mobile-engineer** (lead), frontend-engineer, ux-designer-apple-hig, qa-engineer.

(most important rules first: after compaction only the first 5,000 tokens are kept)
- The "Shake or tap" button always works (WCAG 2.5.4).
- Jolt = change in the acceleration VECTOR > ~15 m/s²; ≥ 3 jolts in 800 ms; 1.5 s cooldown.
- iOS: requestPermission() inside the tap handler; never ask again after "denied".
```

## Checklist
- [ ] Folder name = `name` = the name listed in agents' `skills:`.
- [ ] `description` starts with what it is for, then "Use when …".
- [ ] Standing rules, not one-time steps (the skill text stays in context across turns).
- [ ] Under 500 lines; ours are 15–40.
- [ ] Lead and sharers match `docs/expert-roster.md`.
- [ ] Facts are sourced (the agent's `knowledge/` notes have the links and dates).
