# 6. Testing and accessibility

## 6.1 Accessibility requirements

Target **WCAG 2.2 AA**.

### Shaking is never required (WCAG 2.5.4 Motion Actuation)
WCAG 2.5.4 says that functionality operated by device motion must **also be operable through user-interface components**, and that responding to motion **can be disabled**.
- The globe always has a large **"Shake or tap"** button (≥ 44×44 CSS px; WCAG 2.5.8 minimum is 24×24, Apple's guidance is 44 pt). Tapping the globe itself also works.
- Settings: **"Shake to reveal" on/off** (on by default only after the iOS permission is granted). Keep this separate from reduced motion: reduced motion is about *animation*, not input, so one should not switch off the other.
- Keyboard: `Enter`/`Space` on the button reveals.

### Shake detection that will not fire by accident
- Listen to `devicemotion` and use `accelerationIncludingGravity` (available more widely than `acceleration`).
- Compute the change in the acceleration **vector** between samples (`hypot(Δx, Δy, Δz)`). Count a "jolt" when it is above ~15 m/s². (Not the change in magnitude: a back-and-forth shake keeps the same magnitude.) Trigger a shake on **≥ 3 jolts within 800 ms**, then **cool down 1.5 s**.
- Only listen while the Globe tab is visible and the page is visible (`document.visibilityState`). Remove listeners otherwise, which also saves battery.
- Do nothing during an active reveal.
- iOS permission flow: see [03-pwa-installability.md §3.3](03-pwa-installability.md#33-iphone-and-ipad).

### Reduced motion
- CSS: `@media (prefers-reduced-motion: reduce)` swaps glitter swirls, cookie cracks and slip flips for **short cross-fades (≤ 200 ms)**. JS reads `matchMedia('(prefers-reduced-motion: reduce)')` and listens for changes, to skip the canvas particle loop.
- Also add an in-app **"Calm animations"** toggle that overrides the system setting in both directions.
- No flashing over 3 times per second (WCAG 2.3.1). Glitter twinkle must stay soft.

### Screen reader announcements
- One **visually hidden live region** per tab, outside the animated element: `<div role="status" aria-live="polite" aria-atomic="true" class="sr-only">`.
- **Write to it after the animation ends** (or immediately in reduced motion). Example: "The globe says: A tiny yes is tiptoeing toward you. Advice: Take the stairs." For the cookie: "Your fortune: … Tap Flip to hear a fun fact."
- Clear the region, then set the new text on the next frame, so repeated identical answers are still announced.
- While animating, set `aria-busy="true"` on the globe and announce "Shaking…" once at most.
- The cookie slip's back side is **`hidden`** (or `inert`) until flipped, so screen readers do not read both sides at once. The Flip button uses `aria-pressed` or a label that says which side shows ("Show fun fact" / "Show fortune").
- Quest cards: Done and Skip are real `<button>`s with accessible names that include the quest ("Mark 'Tidy one drawer' as done"). The Undo toast is announced politely and stays at least 5 s.

### Structure and navigation
- The bottom bar is a `<nav aria-label="Main">` with three links or buttons. The current one has `aria-current="page"`. Each tab has a single `<h1>`.
- On tab change, move focus to the new tab's `<h1>` (`tabindex="-1"`) and update `document.title`.
- Colour contrast ≥ 4.5:1 for text and ≥ 3:1 for icons and focus rings, including on the starry dark background. Visible focus everywhere.
- Text must reflow at 200% zoom and with iOS Dynamic Type / Android font scaling. Use `rem` units.
- Language: `<html lang="en">`.
- The "for entertainment only" note must be real text, not an image.

## 6.2 Test plan

### Unit tests (Vitest)
| Module | Cases |
|---|---|
| Fact filter | Rejects the real bad samples from [02-apis.md](02-apis.md) (sexual, poison, death, typo-heavy, too long); accepts clean ones; denylisted IDs |
| Advice parser | `slip.id` and `slip_id`; HTTP-200 `message` error object; duplicate-within-2 s handling |
| Quest filter | Field filters (minutes, solo, kidFriendly, price) and key denylist against a saved copy of the real catalogue (fixture) |
| To-do parser | Bullets, numbering, checkboxes, blank lines, 120-char clip, 50-card cap, duplicates, emoji, RTL text |
| Daily keying | Local date at 23:59 → 00:01 in several time zones; DST change days; tip is stable across reloads |
| Habits | Done/skip/undo; date rollover; 60-day pruning; storage version migration |
| Calendar link | Correct encoding, `ctz`, `recur`, chosen time |
| Shake detector | Feed synthetic sample arrays: walking (no trigger), one bump (no trigger), real shake (one trigger), cooldown |
| Path allow-list (doc 05) | `../`, `%2e%2e`, `\`, absolute paths, denied globs win, case tricks (`Netlify.toml`), unicode look-alikes |
| JWT check | Wrong `sub`, expired, wrong `aud`, `aal1` when MFA is required |

### End-to-end (Playwright)
- **Mock all three APIs** with `page.route()`: success, slow (> 4 s), 500, bad JSON, and "bad content", checking the backup lists take over. Also add **one nightly contract test** against the real APIs that checks the response shape and CORS headers have not changed (Bored must still lack CORS, or we can simplify).
- Devices: `iPhone 15` and `Pixel 7` emulation, portrait.
- Shake: dispatch synthetic events with `page.evaluate(() => window.dispatchEvent(new DeviceMotionEvent('devicemotion', { accelerationIncludingGravity: { x, y, z }, interval: 16 })))` and stub `DeviceMotionEvent.requestPermission` for the iOS path (granted, denied, throws).
- Reduced motion: `page.emulateMedia({ reducedMotion: 'reduce' })`, then assert there are no running animations, the canvas is idle, and the result is shown and announced.
- Live regions: assert the `role="status"` text after a reveal.
- Offline: `context.setOffline(true)` after first load. All three tabs still work from the cache and backups.
- PWA: the manifest is fetched and valid (fields from doc 03), the service worker registers, and the app reloads offline.
- Agent Console (when built): with the kill switch off every endpoint returns 404; non-admin JWT → 403; Approve double-click → one commit (mock GitHub); denied path → rejected before storage.
- Run with `--trace off` by default (turn traces on only to debug a failure).

### Automated accessibility
- `@axe-core/playwright` scan of each tab in default and reduced-motion modes, with zero serious or critical violations as a CI gate.
- Lighthouse for performance and best practices. Note: **Lighthouse removed its PWA category in v12 (2024)**, so check installability with the manifest test above and by hand in Chrome DevTools → Application.

### Manual checks before launch
- Real iPhone (Safari, iOS 16.4+): Add to Home Screen, motion permission prompt, shake, VoiceOver reading the reveal, safe-area padding.
- Real Android (Chrome): install prompt, WebAPK in the launcher, TalkBack, shake.
- Google Calendar link creates a **daily repeating** event at the right local time (the `recur` parameter is undocumented, see doc 01).
- Share sheet on both phones, plus the copy fallback on desktop.

## Sources
- W3C, [WCAG 2.2](https://www.w3.org/TR/WCAG22/): [2.5.4 Motion Actuation](https://www.w3.org/WAI/WCAG22/Understanding/motion-actuation.html), [2.5.8 Target Size (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html), [2.3.1 Three Flashes](https://www.w3.org/WAI/WCAG22/Understanding/three-flashes-or-below-threshold.html), [4.1.3 Status Messages](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html)
- MDN, [prefers-reduced-motion](https://developer.mozilla.org/en-US/docs/Web/CSS/@media/prefers-reduced-motion), [ARIA live regions](https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Guides/Live_regions), [`inert`](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Global_attributes/inert), [devicemotion event](https://developer.mozilla.org/en-US/docs/Web/API/Window/devicemotion_event), [DeviceMotionEvent.requestPermission()](https://developer.mozilla.org/en-US/docs/Web/API/DeviceMotionEvent/requestPermission_static)
- Playwright, [Emulation](https://playwright.dev/docs/emulation), [Network mocking](https://playwright.dev/docs/mock); Deque, [axe-core Playwright](https://github.com/dequelabs/axe-core-npm/tree/develop/packages/playwright)
- Apple, [Human Interface Guidelines: Accessibility](https://developer.apple.com/design/human-interface-guidelines/accessibility)
