# Safe text, live regions and local dates (MDN) + the Google Calendar link

- **Sources:**
  - MDN, [`Node.textContent`](https://developer.mozilla.org/en-US/docs/Web/API/Node/textContent) (modified 2025-10-28)
  - MDN, [ARIA live regions](https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Guides/Live_regions) (modified 2026-09-11)
  - MDN, [`Intl.DateTimeFormat.prototype.resolvedOptions()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/DateTimeFormat/resolvedOptions) (modified 2026-11-18)
  - Third-party guides for the Calendar link (Google doesn't document the `render?action=TEMPLATE` URL): [UMich guide](https://teamdynamix.umich.edu/TDClient/210/DepressionCenter/KB/Article/13454/How-to-Create-Add-to-Calendar-Links), [Calen guide](https://www.calen.events/blog/add-to-calendar-link-guide)
- **Retrieved:** 2026-12-15

## `textContent` (quoted)
- "Setting `textContent` on a node removes *all* of the node's children and replaces them with a single text node with the given string value."
- "We advise against using `innerHTML` to get or set text inside an element." → **All user, API and content text goes through `textContent`.** API text (facts, advice) is untrusted.

## Live regions (quoted)
- "ARIA live regions … provide a way to programmatically expose dynamic content changes in a way that can be announced by assistive technologies."
- "Normally, only `aria-live="polite"` is used … The screen reader will speak changes whenever the user is idle." "`aria-live="assertive"` should only be used for time-sensitive/critical notifications."
- "Assistive technologies will generally only announce *dynamic* changes in the content of a live region. Establish the live region before updating its content. Start with an empty live region … The most reliable way to ensure that live regions are registered is to include them in the initial markup."
→ Put `<div role="status" aria-live="polite" aria-atomic="true" class="sr-only"></div>` in each tab's HTML from the start; clear it, then set the text on the next frame **after** the animation.

## Local dates (quoted)
- `resolvedOptions()` returns `timeZone`: "an IANA time zone name … The default is the runtime's" time zone. → `Intl.DateTimeFormat().resolvedOptions().timeZone` gives the `ctz` for the calendar link.
- Daily keys must use **local** date parts (`getFullYear/getMonth/getDate`), never `toISOString()` (UTC), or the "same tip all day" rule breaks for users west or east of UTC.

## Google Calendar link (owner decision: plain link only)
```
https://calendar.google.com/calendar/render?action=TEMPLATE&text=…&details=…
  &dates=YYYYMMDDTHHMMSS/YYYYMMDDTHHMMSS&ctz=<IANA zone>&recur=RRULE:FREQ%3DDAILY
```
- Local times without `Z` plus `ctz` (third-party guides; not documented by Google, so test on a real account).
- No Calendar API, no `.ics` download (owner decisions).
