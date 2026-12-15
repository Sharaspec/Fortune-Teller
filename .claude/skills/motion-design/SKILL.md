---
name: motion-design
description: "Animations for Lucky Little Day (stardust swirl, cookie crack, slip flip, card feedback) and their reduced-motion versions. Use when adding or changing any animation."
user-invocable: false
---

# Motion design (S21)

Roster skill S21 in `docs/expert-roster.md`. Used by: **ui-designer-apple-liquid-glass** (lead), frontend-engineer, ux-designer-apple-hig, qa-engineer.

- **Stardust canvas:** ~150 particles, device pixel ratio capped at 2, `requestAnimationFrame`, stops when the tab or page is hidden or the reveal ends; 60 fps on a mid-range phone; settle in ~1.5–2.5 s.
- **Cookie:** crack (~600 ms) → slip slides out → flip on tap; use `transform` and `opacity` only.
- **Reduced motion** (`prefers-reduced-motion: reduce` **or** the in-app "Calm animations" toggle): replace motion with cross-fades ≤ 200 ms; no canvas loop.
- Never flash more than 3 times per second. Gentle easing; nothing bouncy that delays the result.
- Emit `reveal:start` and `reveal:end` events so the live region announces the result **after** the animation.
