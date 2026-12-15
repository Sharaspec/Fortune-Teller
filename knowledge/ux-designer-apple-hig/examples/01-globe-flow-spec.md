# Worked example 1: Stardust Globe flow spec

*What a good Wren spec looks like: numbered steps, every state, every alternative input, and the exact words a screen reader hears.*

## Goal
Ask (or just think of) a question → reveal a playful answer plus advice, in under 10 seconds, with or without shaking.

## Screen states
| State | What shows | Notes |
|---|---|---|
| Idle | `<h1>Stardust Globe</h1>`, optional question field ("Your question (optional, never saved)"), the dome with resting stardust, **[Shake or tap]** button, "Just for fun" note | Button visible at all times (WCAG 2.5.4) |
| Swirling | Stardust swirls (1.8 s; 200 ms fade with Reduce Motion); button label becomes **[Skip]** | `aria-busy="true"` on the dome; a second tap skips (HIG: "Let people cancel motion") |
| Revealed | Answer (large), "Advice: …" (smaller), **[Ask again]** | Question field clears (never stored) |
| Offline / API down | Same as Revealed, advice from the backup list | No error message, ever |

## Steps
1. User optionally types a question. Nothing is saved or sent.
2. User **shakes** (≥ 3 jolts in 800 ms) **or taps [Shake or tap]** **or** taps the dome **or** presses Enter/Space.
   - iOS first time: the tap triggers the motion permission prompt *and* the reveal on the same tap.
   - Shake setting off → shaking does nothing; buttons still work.
3. Swirl. Tapping during the swirl skips to step 4.
4. Show the answer and advice. Then announce politely (after the animation):
   > "The globe says: The stars are giggling: yes. Advice: Drink some water."
5. Focus stays on the button (now **[Ask again]**), so a screen-reader user can repeat without hunting.

## Acceptance criteria
- Works with shake off, Reduce Motion on, VoiceOver on, 200% text, offline.
- All targets ≥ 44×44 px; contrast ≥ 4.5:1 on every state.
- No streaks, counters or "come back tomorrow" pressure anywhere on this screen.
- The tab bar stays visible; Settings opens as a sheet.
