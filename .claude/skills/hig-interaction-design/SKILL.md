---
name: hig-interaction-design
description: "Interaction patterns for Lucky Little Day following Apple's Human Interface Guidelines and our no-pressure rules: tab bar, feedback, gestures, onboarding and settings. Use when designing or building any flow."
user-invocable: false
---

# Interaction design (Apple HIG) (S22)

Roster skill S22 in `docs/expert-roster.md`. Used by: **ux-designer-apple-hig** (lead), ui-designer-apple-liquid-glass, frontend-engineer, content-writer.

Source: <https://developer.apple.com/design/human-interface-guidelines/>.
- **Exactly three tabs** in a bottom tab bar (icon + label): Stardust Globe, Fortune Cookie, Micro Quests. Hash routes `#globe`, `#cookie`, `#quests`. The Agent Console is never in the tab bar.
- **Targets ≥ 44 px**, one primary action per screen, immediate feedback on every tap.
- **Every gesture has a button:** shake → "Shake or tap"; swipe to flip → "Flip".
- **No pressure:** no streaks, badges, push notifications or nagging. **Skip is as easy and kind as Done.** Undo for 5 s. Rewards within a few taps.
- **Privacy in the UI:** say plainly that questions are never stored and that progress stays on the phone.
- **Entertainment-only** note under every reveal.
- **Calendar:** a plain "Add to Google Calendar" link with a time picker (default 9:00). No Calendar API, no Gmail, no email.
- **Settings:** shake on/off, Calm animations, Reduce transparency, reminder time, grown-up mode (off by default; one-tap "I'm 18 or older" confirm; never suggested to the user).
- **Install hint (iOS):** once, dismissible, after the first good moment, not on first load.
