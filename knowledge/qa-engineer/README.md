# Knowledge: qa-engineer

Read every file here before answering, and prefer it over memory.

- `docs/playwright-mocking-emulation-clock.md`: `page.route` mocks, device emulation, reduced motion, offline, `page.clock`
- `docs/playwright-accessibility-testing.md`: axe with Playwright, WCAG tags, handling known issues
- `examples/fixtures/globe.html`: a tiny Globe page used by the examples
- `examples/01-mock-apis-and-live-region.ts`: mocked APIs (ok, 500, slow), iPhone emulation, live-region text, question never kept
- `examples/02-clock-timezone-reduced-motion.ts`: local-date rollover in two time zones, reduced-motion CSS
- `examples/03-axe-scan.ts`: axe scan before and after a reveal, plus proof the gate catches real problems

Run: `node knowledge/qa-engineer/examples/<file>.ts`. Example 03 needs `axe-core` (`npm i -D axe-core`, or add a folder that has it to `NODE_PATH`).
