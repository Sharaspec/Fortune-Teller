---
name: liquid-glass-visual-design
description: "Lucky Little Day's visual system: pastel Liquid-Glass-inspired materials in CSS, tokens, type, icons and the original Stardust Globe. Use when styling anything or adding visual components."
user-invocable: false
---

# Visual design, Liquid-Glass-inspired (S20)

Roster skill S20 in `docs/expert-roster.md`. Used by: **ui-designer-apple-liquid-glass** (lead), frontend-engineer, ux-designer-apple-hig.

**Tokens:** `--cream #FFF8F1` (background) · `--peach #FFD8C2` (cookie) · `--mint #CDEFE3` (quests) · `--lavender #DCD3F5` (globe) · `--plum #3B2A4A` (text, icons) · `--gold #C9963A` (tiny sparkles only, never text).
**Glass material** (floating layers only: tab bar, cards, slip):
```css
.glass {
  background: color-mix(in oklab, var(--lavender) 55%, transparent);
  backdrop-filter: blur(18px) saturate(1.4);
  border: 1px solid rgb(255 255 255 / .55);
  box-shadow: inset 0 1px 0 rgb(255 255 255 / .7), 0 8px 24px rgb(59 42 74 / .12);
}
@supports not (backdrop-filter: blur(1px)) { .glass { background: var(--lavender); } }
@media (prefers-reduced-transparency: reduce) { .glass { background: var(--lavender); backdrop-filter: none; } }
:root[data-reduce-transparency] .glass { background: var(--lavender); backdrop-filter: none; }
```
- Text on glass ≥ **4.5:1**; icons and focus rings ≥ **3:1**; add a tinted scrim when needed.
- Type: `system-ui` stack, `rem` sizes, supports large text. Rounded corners, soft shadows, generous spacing.
- Limit stacked blur layers (performance). Tap targets ≥ 44 px. The tab bar clears the home indicator (`env(safe-area-inset-bottom)`).
- **Stardust Globe:** our own glass dome on a rounded base with lavender, peach and mint flecks. **Cookie:** warm bakery and paper look, no stereotyped "oriental" styling.
