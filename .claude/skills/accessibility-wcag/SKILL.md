---
name: accessibility-wcag
description: "Accessibility rules for Lucky Little Day (WCAG 2.2 AA): motion alternatives, live-region announcements, focus, contrast and large text. Use when designing, building or testing any UI."
user-invocable: false
---

# Accessibility (WCAG 2.2 AA) (S23)

Roster skill S23 in `docs/expert-roster.md`. Used by: **ux-designer-apple-hig** (lead), qa-engineer, frontend-engineer, ui-designer-apple-liquid-glass, pwa-mobile-engineer, supabase-auth-engineer.

- **2.5.4 Motion Actuation:** shaking is never required; the button always works; shake can be turned off.
- **Announcements:** one visually hidden `<div role="status" aria-live="polite" aria-atomic="true">` per tab, outside animated elements. Clear it, then set text on the next frame, **after** the animation ends. Globe: "The globe says: … Advice: …". Cookie: "Your fortune: … Tap Flip to hear a fun fact." Set `aria-busy="true"` while animating.
- The slip's back side is `hidden`/`inert` until flipped; the Flip button names the side it shows.
- **Navigation:** `<nav aria-label="Main">`, `aria-current="page"`; on tab change move focus to the tab's `<h1 tabindex="-1">` and update `document.title`.
- **Contrast:** text ≥ 4.5:1, icons and focus ≥ 3:1, including on glass. Visible focus everywhere. Colour is never the only signal.
- **Reduced motion** and **reduced transparency** respected (system setting and in-app toggles). No flashing > 3/s.
- **Text:** reflows at 200% zoom; `rem` units; `<html lang="en">`; labels name the item ("Mark 'Tidy one drawer' as done").
- **Targets:** ≥ 44 px. Undo toasts stay ≥ 5 s.
