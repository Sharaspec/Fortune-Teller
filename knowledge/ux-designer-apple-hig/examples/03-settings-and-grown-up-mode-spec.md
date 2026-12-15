# Worked example 3: Settings sheet, incl. opt-in grown-up mode

*Shows a Wren spec for a sensitive opt-in: off by default, easy to reverse, never suggested.*

## Entry
A small gear button in each tab's header opens **Settings** as a sheet (covers the tab bar; HIG modal exception). Close with **[Done]**, swipe down, or Esc.

## Rows
| Setting | Default | Notes |
|---|---|---|
| Shake to reveal | On after the iOS permission is granted; off if denied | WCAG 2.5.4 G213 "application setting for motion activated input" |
| Calm animations | Follows the system Reduce Motion | Overrides in both directions |
| Reduce transparency | Follows the system setting where supported | Solid tab bar and cards |
| Daily reminder time | 9:00 | Only changes the Google Calendar link |
| Grown-up mode | **Off** | See below |
| About & privacy | — | "Questions are never saved. Your progress stays on this phone. Fortunes are for fun only." |

## Grown-up mode flow
1. Row text: "Grown-up mode: cheekier fortunes for adults." Switch is off.
2. Turning it on opens a one-step confirm: **"I'm 18 or older"** [Turn on] / [Cancel]. No date of birth, nothing sent anywhere.
3. On: grown-up fortunes and globe answers join the mix. Fun facts stay just as filtered.
4. Off: one tap; grown-up lines disappear immediately, including from "recently shown".
5. **Never** suggested: no banner, no "unlock" wording, not mentioned outside Settings.

## Acceptance criteria
- Every row is a real `<button role="switch" aria-checked>` or labelled control, ≥ 44 px tall.
- Changes apply instantly and persist on the device only.
- Settings is fully usable with VoiceOver and at 200% text.
