# Apple HIG: Materials and Liquid Glass

- **Source:** <https://developer.apple.com/design/human-interface-guidelines/materials>
- **Retrieved:** 2026-12-15

## What Liquid Glass is (quoted)
- "A material is a visual effect that creates a sense of depth, layering, and hierarchy between foreground and background elements."
- "Apple platforms feature two types of materials: Liquid Glass, and standard materials. Liquid Glass is a dynamic material that unifies the design language across Apple platforms, allowing you to present controls and navigation without obscuring underlying content."
- "Liquid Glass forms a distinct functional layer for controls and navigation elements — like tab bars and sidebars — that floats above the content layer … Liquid Glass allows content to scroll and peek through from beneath these elements … all while maintaining legibility for controls and navigation."

## Rules (quoted, bold as in the HIG)
- "**Don't use Liquid Glass in the content layer.** … including it in the content layer can result in unnecessary complexity and a confusing visual hierarchy. Instead, use standard materials for elements in the content layer, such as app backgrounds."
- "**Use Liquid Glass effects sparingly.** … overusing this material in multiple custom controls can provide a subpar user experience by distracting from that content. Limit these effects to the most important functional elements in your app."
- "**Only use clear Liquid Glass for components that appear over visually rich backgrounds.**" Two variants: *regular* "blurs and adjusts the luminosity of background content to maintain legibility"; *clear* "is highly translucent".
- "If the underlying content is bright, consider adding a dark dimming layer of 35% opacity."
- The look changes "if people … turn on accessibility settings that reduce transparency or increase contrast in the interface."

## Translating this to Lucky Little Day (CSS, our own design)
| HIG idea | Our web version |
|---|---|
| Functional layer only | Glass on the **bottom tab bar**, the cookie **slip** while it floats, and small floating buttons. **Not** on page backgrounds or long text. |
| Regular variant | `backdrop-filter: blur(18px) saturate(1.4)` over a pastel tint (lavender/peach/mint) so plum text stays ≥ 4.5:1 |
| Sparingly | At most 2 glass layers visible at once (also a performance limit) |
| Reduce transparency | `@media (prefers-reduced-transparency: reduce)` (MDN: experimental) **plus** an in-app "Reduce transparency" toggle → solid pastel fills |
| Increase contrast | `@media (prefers-contrast: more)` → plum borders and darker text |
| Dimming layer | Light scrim behind text on glass when content behind is busy |

## Not allowed (license and originality)
The HIG tab-bar page suggests SF Symbols, but **we don't use SF Symbols or SF Pro** in this web app (Apple licenses them for Apple platforms). We draw our own icons and use the `system-ui` font stack. We take Apple's *principles*, not its assets.
