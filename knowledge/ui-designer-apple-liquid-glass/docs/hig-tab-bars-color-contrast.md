# Apple HIG: tab bars, contrast and touch targets (visual side)

- **Sources:**
  - <https://developer.apple.com/design/human-interface-guidelines/tab-bars> (change log: "June 8, 2026 Updated terminology and art", "July 28, 2025 Added guidance for Liquid Glass")
  - <https://developer.apple.com/design/human-interface-guidelines/accessibility>
- **Retrieved:** 2026-12-15

## Tab bars (quoted)
- "On iOS, a tab bar floats above content at the bottom of the screen. Its items rest on a Liquid Glass background that allows content beneath to peek through."
- "**Include tab labels to help with navigation.** … Use single words whenever possible." (Our labels are longer, so make sure they fit; icons sit above labels in portrait.)
- "Prefer filled symbols or icons for consistency with the platform."
- "**Avoid applying a similar color to tab labels and content layer backgrounds.** If your app already has bright, colorful content in the content layer, prefer a monochromatic appearance for tab bars, or choose an accent color with sufficient visual differentiation." → Plum labels and icons on a lavender-tinted glass bar; the selected tab gets a filled icon plus a darker plum pill, not just a colour change.
- "**Use a badge to indicate that critical information is available.** … Reserve badges for critical information." → **No badges** (no-pressure rule).

## Contrast (quoted)
"Accessibility Inspector uses the following values from WCAG Level AA as guidance":
| Text size | Text weight | Minimum contrast ratio |
|---|---|---|
| Up to 17 pts | All | 4.5:1 |
| 18 pts | All | 3:1 |
| All | Bold | 3:1 |
"If your app doesn't provide this minimum contrast by default, ensure it at least provides a higher contrast color scheme when the system setting Increase Contrast is turned on."

## Touch targets (quoted table)
| Platform | Default control size | Minimum control size |
|---|---|---|
| iOS, iPadOS | 44x44 pt | 28x28 pt |
"In general, it works well to add about 12 points of padding around elements that include a bezel. For elements without a bezel, about 24 points of padding works well."
→ Our buttons: at least 44×44 CSS px, with ≥ 12 px between bezelled buttons.

## Larger text (quoted)
"Ideally, give people the option to enlarge text by at least 200 percent." → `rem` sizes; layouts must reflow at 200%.

Our palette is checked against these numbers in [../examples/01-contrast-check.ts](../examples/01-contrast-check.ts).
