# Playwright: API mocking, device emulation, media features, offline, clock

- **Sources:**
  - <https://playwright.dev/docs/mock>
  - <https://playwright.dev/docs/emulation>
  - <https://playwright.dev/docs/clock>
- **Retrieved:** 2026-12-15

## Mock APIs (quoted)
"Playwright provides APIs to **mock** and **modify** network traffic, both HTTP and HTTPS. Any requests that a page does, including XHRs and fetch requests, can be tracked, modified and mocked."
```js
await page.route('*/**/api/v1/fruits', async route => {
  const json = [{ name: 'Strawberry', id: 21 }];
  await route.fulfill({ json });
});
```
- Modify a real response: `const response = await route.fetch(); … await route.fulfill({ response, json });`
- HAR replay: `page.routeFromHAR('./hars/fruit.har', { url: '*/**/api/v1/fruits', update: false })`. "HAR replay matches URL and HTTP method strictly."
→ We route `https://api.adviceslip.com/**`, `https://uselessfacts.jsph.pl/**` and `**/api/quests` in every e2e test: ok, slow (> 4 s), 500, bad JSON, bad content.

## Emulation (quoted)
- "Playwright comes with a registry of device parameters using `playwright.devices` … such as user agent, screen size, viewport and if it has touch enabled." Library form: `const context = await browser.newContext({ ...devices['iPhone 13'] });`
- Locale and time zone: `locale: 'de-DE', timezoneId: 'Europe/Berlin'`. "Note that this only affects the browser timezone and locale, not the test runner timezone."
- Media features: "The `reducedMotion`, `forcedColors` and `contrast` options emulate the `prefers-reduced-motion`, `forced-colors` and `prefers-contrast` media features … Supported values are `'reduce'` and `'no-preference'` for reduced motion." `page.emulateMedia({ reducedMotion: 'reduce' })` changes them for one page.
- Offline: `offline: true` in config, or `context.setOffline(true)`. "Offline emulation affects HTTP requests, such as page navigations, `fetch()` and `XMLHttpRequest`."

## Clock (quoted)
- `setFixedTime` "Sets the fixed time for `Date.now()` and `new Date()`"; `install` lets you `pauseAt`, `fastForward`, `runFor`, `resume`.
- "The recommended approach is to use `setFixedTime` … If that doesn't work for your use case, you can use `install`."
- `page.clock` overrides `Date`, `setTimeout`, `setInterval`, `requestAnimationFrame`, `performance`, … "If you call `install` at any point in your test, the call *MUST* occur before any other clock related calls."
→ Use `clock.install({ time })` + `timezoneId` to test the **local-date** rollover at 23:59 → 00:01 (daily tip and habits).

## Our defaults
- Devices: `iPhone 15` (or the newest iPhone in `playwright.devices`) and `Pixel 7`.
- Run with `--trace off`; turn traces on only to debug a failure.
- Deterministic: seed randomness, fix time, never call real APIs (except the nightly contract test).
