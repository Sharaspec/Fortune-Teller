# Motion (HIG) and the CSS features that implement it (MDN)

- **Sources:**
  - Apple HIG, [Motion](https://developer.apple.com/design/human-interface-guidelines/motion)
  - Apple HIG, [Accessibility](https://developer.apple.com/design/human-interface-guidelines/accessibility) (motion section)
  - MDN, [`prefers-reduced-motion`](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@media/prefers-reduced-motion) (modified 2026-12-10)
  - MDN, [`prefers-reduced-transparency`](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@media/prefers-reduced-transparency) (modified 2026-04-20)
  - MDN, [`backdrop-filter`](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/backdrop-filter) (modified 2026-11-10)
- **Retrieved:** 2026-12-15

## HIG motion (quoted)
- "**Add motion purposefully, supporting the experience without overshadowing it.** … Gratuitous or excessive animation can distract people and may make them feel disconnected or physically uncomfortable."
- "**Make motion optional.** Not everyone can or wants to experience the motion … avoid using it as the only way to communicate important information."
- "**Aim for brevity and precision in feedback animations.**"
- "**Let people cancel motion.** … don't make people wait for an animation to complete before they can do anything, especially if they have to experience the animation more than once." → A second tap during the stardust swirl skips to the result.
- HIG Accessibility: with Reduce Motion on, reduce "automatic and repetitive animations, including zooming, scaling, and peripheral motion", e.g. "Replacing transitions in x-, y-, and z-axes with fades to avoid motion."

## CSS (MDN, quoted)
- `prefers-reduced-motion`: "used to detect if a user has enabled a setting on their device to minimize the amount of non-essential motion … `@media (prefers-reduced-motion)` is equivalent to `@media (prefers-reduced-motion: reduce)`."
- `prefers-reduced-transparency`: "**Experimental** … used to detect if a user has enabled a setting on their device to reduce the transparent or translucent layer effects." iOS: "Settings > Accessibility > Display & Text Size > Reduce Transparency." → Always pair it with our own in-app toggle, because support is limited.
- `backdrop-filter`: "lets you apply graphical effects such as blurring or color shifting to the area behind an element. Because it applies to everything *behind* the element, to see the effect the element or its background needs to be transparent or partially transparent." Example: `backdrop-filter: url("filters.svg#filter") blur(4px) saturate(150%);`

## Our motion tokens
| Token | Default | Reduced motion |
|---|---|---|
| `--dur-reveal` (stardust settle) | 1800 ms | 200 ms fade |
| `--dur-crack` (cookie) | 600 ms | 200 ms fade |
| `--dur-flip` (slip) | 400 ms | 150 ms fade |
| `--ease-soft` | `cubic-bezier(.2,.8,.2,1)` | — |
No flashing more than 3 times per second; the stardust twinkle is a slow opacity drift.

Runnable proof that the glass falls back to solid and motion shortens: [../examples/02-glass-tab-bar.html](../examples/02-glass-tab-bar.html) + [../examples/03-glass-fallback-check.ts](../examples/03-glass-fallback-check.ts).
