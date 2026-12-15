# Playwright accessibility testing with axe

- **Source:** <https://playwright.dev/docs/accessibility-testing>
- **Retrieved:** 2026-12-15

## Key points (quoted)
- "The following examples rely on the `@axe-core/playwright` package which adds support for running the axe accessibility testing engine as part of your Playwright tests."
- Disclaimer: "Automated accessibility tests can detect some common accessibility problems such as missing or invalid properties. But many accessibility problems can only be discovered through manual testing. We recommend using a combination of automated testing, manual accessibility assessments, and inclusive user testing."
- Whole-page scan:
  ```js
  import AxeBuilder from '@axe-core/playwright';
  const accessibilityScanResults = await new AxeBuilder({ page }).analyze();
  expect(accessibilityScanResults.violations).toEqual([]);
  ```
- "`AxeBuilder.analyze()` will scan the page *in its current state* when you call it. To scan parts of a page that are revealed based on UI interactions, use Locators to interact with the page before invoking `analyze()`." → scan **after** a reveal, and after flipping the slip.
- WCAG-only rules: `.withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])`. "Note that automated testing cannot detect all types of WCAG violations."
- Known issues: `.exclude(selector)` (excludes the element "and all of their descendants") or `.disableRules(['duplicate-id'])`. "Do not use a snapshot of the entire `accessibilityScanResults.violations` array"; snapshot a fingerprint (`rule` + `targets`) instead.
- Share config with a fixture (`test.extend({ makeAxeBuilder })`).

## Our gate
- Every tab, default and reduced motion, after a reveal: **zero serious or critical violations** fails CI otherwise.
- Tags: `wcag2a`, `wcag2aa`, `wcag21a`, `wcag21aa`, `wcag22aa`.
- Manual checks still required: VoiceOver on a real iPhone, TalkBack on Android, 200% zoom, keyboard only.

Runnable example (plain Playwright library + axe-core injected into the page): [../examples/03-axe-scan.ts](../examples/03-axe-scan.ts).
