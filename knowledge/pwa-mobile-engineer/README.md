# Knowledge: pwa-mobile-engineer

Read every file here before answering, and prefer it over memory.

- `docs/manifest-and-installability.md`: MDN's required manifest members, `id`, `icons`, install UI
- `docs/install-on-ios-and-android.md`: web.dev on iOS Add to Home Screen, Android WebAPK vs shortcut
- `docs/service-worker-offline.md`: MDN service worker lifecycle and our caching strategy
- `docs/device-motion-and-ios-permission.md`: `devicemotion`, `requestPermission()`, WCAG 2.5.4, our shake rules
- `examples/01-manifest-check.ts`: our manifest, validated against the requirements
- `examples/02-shake-detector.ts`: shake detector and iOS permission flow, with tests
- `examples/03-offline-service-worker.ts`: real Chromium test that goes offline and reloads

Run an example: `node knowledge/pwa-mobile-engineer/examples/<file>.ts` (examples 03 uses the pre-installed Playwright Chromium).
