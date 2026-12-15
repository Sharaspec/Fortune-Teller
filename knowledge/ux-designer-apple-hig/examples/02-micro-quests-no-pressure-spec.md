# Worked example 2: Micro Quests, the "no pressure" interaction spec

*Shows how Wren turns the owner's no-pressure rules and the HIG into concrete UI behaviour.*

## Layout (top to bottom)
1. **Daily tip** card (same all day, local date) + **[Add to Google Calendar]** link with a time picker (default 9:00). Plain link only: no Calendar API, no email.
2. **[Draw a quest]** → one quest card with a "≈5 min" chip.
3. **Paste your list** (collapsed by default) → each line becomes a card.
4. **Today's habits** (up to 7) with a gentle stat line: "4 of the last 7 days".

## Card actions
| Action | Feedback | Undo |
|---|---|---|
| **Done** | Soft mint fill + small check, card moves to "Done today" | Toast "Marked done. Undo" for ≥ 5 s |
| **Skip** | Card fades to a neutral "Skipped for today" style (**no red, no warning icon**) | Same toast "Skipped. Undo" |

Done and Skip are the **same size, same weight, side by side**. Skip is never hidden behind a menu.

## Words we use (and avoid)
| Use | Avoid |
|---|---|
| "Skipped for today" | "Failed", "Missed", "Broken streak" |
| "4 of the last 7 days" | "🔥 3-day streak!", "Don't lose your streak" |
| "Nice. That's one small win." | "Only 2 left, hurry!" |

## States
- **Empty:** "Draw a quest or paste your list." Never hide the tab (HIG: "Don't disable or hide tab bar buttons").
- **New day:** yesterday's habits quietly reset (new date key); no "you missed yesterday" message.
- **Offline:** quests come from the backup list; the user doesn't notice.

## Accessibility
- Buttons are named with the item: "Mark 'Tidy one drawer' as done" / "Skip 'Tidy one drawer' for today".
- The undo toast is announced politely and stays ≥ 5 s; focus doesn't jump.
- Progress is text, never colour alone.
