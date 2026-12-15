# 3. Making it installable on iPhone and Android

## 3.1 What browsers require (MDN)

From MDN, [Making PWAs installable](https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps/Guides/Making_PWAs_installable):

- **A web app manifest** linked from **every page**: `<link rel="manifest" href="/manifest.webmanifest">`.
- **Chromium-based browsers** (Chrome, Samsung Internet, Edge) require these manifest members:
  - `name` or `short_name`
  - `icons` with a **192 px and a 512 px** icon
  - `start_url`
  - `display` and/or `display_override`
  - `prefer_related_applications` false or absent
- An **`id`** is recommended ("Always include an id").
- **HTTPS** (or localhost). Netlify serves HTTPS by default.
- A **service worker is not required** to be installable, but we want one for offline use (MDN, [CycleTracker: Service workers](https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps/Tutorials/CycleTracker/Service_workers)).
- `description` and `screenshots` are shown in the **Android** install prompt.

### Manifest we plan to use

```json
{
  "id": "/",
  "name": "Lucky Little Day",
  "short_name": "Lucky Day",
  "description": "A tiny daily dose of luck: Stardust Globe, Fortune Cookie and Micro Quests. For fun only.",
  "start_url": "/?source=pwa",
  "scope": "/",
  "display": "standalone",
  "orientation": "portrait",
  "background_color": "#FFF8F1",
  "theme_color": "#DCD3F5",
  "icons": [
    { "src": "/icons/icon-192.png", "sizes": "192x192", "type": "image/png" },
    { "src": "/icons/icon-512.png", "sizes": "512x512", "type": "image/png" },
    { "src": "/icons/maskable-512.png", "sizes": "512x512", "type": "image/png", "purpose": "maskable" }
  ],
  "screenshots": [
    { "src": "/screens/globe.png", "sizes": "1080x1920", "type": "image/png", "form_factor": "narrow", "label": "Stardust Globe" },
    { "src": "/screens/cookie.png", "sizes": "1080x1920", "type": "image/png", "form_factor": "narrow", "label": "Fortune Cookie" },
    { "src": "/screens/quests.png", "sizes": "1080x1920", "type": "image/png", "form_factor": "narrow", "label": "Micro Quests" }
  ],
  "shortcuts": [
    { "name": "Micro Quests", "url": "/#quests" }
  ]
}
```

Plus in `<head>`, for iOS: `<link rel="apple-touch-icon" href="/icons/apple-touch-icon-180.png">`, `<meta name="apple-mobile-web-app-title" content="Lucky Day">`, `<meta name="theme-color" …>`, and `viewport-fit=cover` with CSS `env(safe-area-inset-bottom)` padding so the bottom tab bar clears the iPhone home indicator.

**The Agent Console page (`/agents`) must not be part of the installed app's navigation.** Keep it in scope (it is on the same origin) but not linked from the tab bar.

## 3.2 Android

- **Chrome on devices with Google Mobile Services, and Samsung Internet on Samsung devices**, install the PWA as a **WebAPK**: a real launcher entry, app switcher entry and system settings entry. Firefox, Edge, Opera, and Chrome without GMS add a browser-badged home-screen shortcut instead (MDN).
- We can show our own "Install" button. MDN now describes three ways to do it: the declarative `<install>` element, `navigator.install()`, and the older **`beforeinstallprompt`** event, which MDN says to use "only as a fallback for non-supporting browsers". The new element and method have **limited support** today, so feature-detect in this order: `navigator.install` → `beforeinstallprompt` → hide the button.

## 3.3 iPhone and iPad

- **iOS 16.4+**: install from the **Share menu** in Safari, Chrome, Edge, Firefox and Orion. iOS 16.3 and earlier: Safari only (MDN).
- iOS fires **no `beforeinstallprompt`**, so the app cannot trigger the install. Show a one-time, dismissible hint on iOS when not already installed (`!matchMedia('(display-mode: standalone)').matches && !navigator.standalone`): "Tap **Share** then **Add to Home Screen**".
- **Device motion on iOS needs permission.** `DeviceMotionEvent.requestPermission()` must be called from a user gesture (transient activation), returns `"granted"` or `"denied"`, and rejects with `NotAllowedError` if called without a gesture (MDN, [requestPermission()](https://developer.mozilla.org/en-US/docs/Web/API/DeviceMotionEvent/requestPermission_static)). It is a secure-context feature, so it needs HTTPS. Flow:
  1. The first time the user taps "Shake or tap" on iOS, call `requestPermission()` inside that tap handler.
  2. If granted, start listening for `devicemotion` *and* reveal right away for this tap, so the tap is never wasted.
  3. If denied, never ask again. The tap button keeps working.
  4. Do not send a `Permissions-Policy` header that blocks `accelerometer`/`gyroscope`.
- **Storage on iOS:** WebKit deletes script-written storage (localStorage, IndexedDB) for *websites* not used for 7 days, but **apps added to the Home Screen are exempt** (WebKit blog, ["Full Third-Party Cookie Blocking and More"](https://webkit.org/blog/10218/full-third-party-cookie-blocking-and-more/), 2020). So a Safari-tab user who skips a week may lose progress, and an installed user will not. Mention this gently in the install hint ("Install to keep your quests safe").
- No vibration API on iOS Safari (`navigator.vibrate` is missing). Treat haptics as optional.

## 3.4 Service worker plan

- **Precache** the app shell: HTML, CSS, JS, icons, fonts and **all backup JSON lists**. Version the cache name with the build hash.
- **Navigation:** network-first with a short timeout, falling back to cached `index.html`, so the app opens offline.
- **APIs:** network-first, 4 s timeout, never reuse cached random results (see [02-apis.md](02-apis.md)). `/api/quests` can be stale-while-revalidate.
- **Never cache** `/api/agents/*`, `/agents` data, or anything with an `Authorization` header.
- Serve `sw.js` with `Cache-Control: no-cache` (Netlify `_headers`) so updates are picked up. Show a small "New version ready, tap to refresh" toast on `controllerchange`, rather than reloading mid-reveal.
- Tooling option: Workbox through `vite-plugin-pwa`, or a ~100-line hand-written worker. Either is fine. Pick one in the architecture step.

## 3.5 When would we need a native wrapper (Capacitor) instead?

A PWA covers everything this app needs: offline use, home-screen icon, full screen, motion sensors (with permission), sharing, and local storage.

Consider **Capacitor** (or a Trusted Web Activity on Android) only if we later want:

| Want | PWA today | Native wrapper |
|---|---|---|
| Listing in the **Apple App Store** | Not possible | Yes (needs an Apple developer account and review; Apple may reject "thin web wrappers" without native value) |
| Listing in **Google Play** | Possible with a **TWA** via PWABuilder or Bubblewrap, no Capacitor needed | Yes |
| Home-screen **widgets**, Live Activities, Apple Watch | No | Yes |
| **Reliable scheduled local notifications** ("remind me at 9:00") without a server | No (Web Push needs a push server, and on iOS only for installed apps) | Yes |
| Rich **haptics** on iPhone | No | Yes |
| Background tasks, HealthKit or Google Fit | No | Yes |

None of these is in scope, so we recommend: **ship as a PWA, and revisit Capacitor only if app-store presence or native reminders become a goal.** PWABuilder ([docs](https://docs.pwabuilder.com/#/builder/quick-start)) can package the same PWA for stores later.

## Sources
- MDN, [Making PWAs installable](https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps/Guides/Making_PWAs_installable) (modified 2026-12-10)
- MDN, [Web app manifest reference](https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps/Manifest)
- MDN, [Trigger installation from your PWA](https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps/How_to/Trigger_install_prompt)
- MDN, [Service Worker API](https://developer.mozilla.org/en-US/docs/Web/API/Service_Worker_API)
- MDN, [DeviceMotionEvent.requestPermission()](https://developer.mozilla.org/en-US/docs/Web/API/DeviceMotionEvent/requestPermission_static), [devicemotion event](https://developer.mozilla.org/en-US/docs/Web/API/Window/devicemotion_event)
- MDN, [Storage quotas and eviction criteria](https://developer.mozilla.org/en-US/docs/Web/API/Storage_API/Storage_quotas_and_eviction_criteria)
- WebKit blog, [Full Third-Party Cookie Blocking and More](https://webkit.org/blog/10218/full-third-party-cookie-blocking-and-more/)
- web.dev, [PWA installation / WebAPKs](https://web.dev/learn/pwa/installation#webapks)
