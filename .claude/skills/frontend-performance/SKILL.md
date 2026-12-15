---
name: frontend-performance
description: "Performance budgets and techniques for Lucky Little Day on mid-range phones. Use when adding code, assets, animations or glass effects."
user-invocable: false
---

# Front-end performance (S24)

Roster skill S24 in `docs/expert-roster.md`. Used by: **frontend-engineer** (lead), pwa-mobile-engineer, netlify-engineer, ui-designer-apple-liquid-glass.

- **Budgets:** main JS < 100 KB gzipped; service worker + install code < 15 KB; LCP < 2.5 s on a mid-range phone over 4G; no layout shift on reveal.
- Lazy-load each tab's code; the Agent Console bundle loads only on `/agents`.
- Animate `transform`/`opacity` only; cap particles (~150) and DPR (2); pause loops when hidden.
- `backdrop-filter` is expensive: few layers, small areas, and a solid fallback on low-power devices.
- Self-hosted assets with hashed names and long caching; SVG icons; no web fonts beyond one optional rounded font with `font-display: swap`.
- Measure with Chrome DevTools Performance and Lighthouse (performance and best practices; Lighthouse no longer has a PWA category).
