# Knowledge: ui-designer-apple-liquid-glass (Sable)

Read every file here before answering, and prefer it over memory.

- `docs/hig-materials-liquid-glass.md`: what Liquid Glass is, Apple's rules, our CSS translation, what we must not copy
- `docs/hig-tab-bars-color-contrast.md`: tab bar, contrast table, touch targets, larger text
- `docs/motion-and-css-media-features.md`: HIG motion, `prefers-reduced-motion`, `prefers-reduced-transparency`, `backdrop-filter`, our motion tokens
- `examples/01-contrast-check.ts`: the pastel palette checked against WCAG AA (incl. text on glass)
- `examples/02-glass-tab-bar.html`: a correct glass tab bar with solid and reduced-motion fallbacks
- `examples/03-glass-fallback-check.ts`: Chromium test of that page (glass on/off, 44 px targets, motion tokens)

Run: `node knowledge/ui-designer-apple-liquid-glass/examples/01-contrast-check.ts` and `node knowledge/ui-designer-apple-liquid-glass/examples/03-glass-fallback-check.ts [screenshotDir]`.
