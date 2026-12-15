# Web app manifest and installability

- **Sources:**
  - MDN, [Making PWAs installable](https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps/Guides/Making_PWAs_installable) (modified 2026-12-10)
  - MDN, [Web application manifest](https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps/Manifest)
  - MDN, [`id`](https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps/Manifest/Reference/id) (modified 2026-12-10) and [`icons`](https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps/Manifest/Reference/icons)
- **Retrieved:** 2026-12-15

## Required for installability (MDN, quoted)
"Chromium-based browsers, including Google Chrome, Samsung Internet, and Microsoft Edge, require that the manifest includes the following members:
- `name` or `short_name`
- `icons` must contain a 192px and a 512px icon
- `start_url`
- `display` and/or `display_override`
- `prefer_related_applications` must be `false` or not present"

Plus: "For a PWA to be installable it must be served using the `https` protocol, or from a local development environment using `localhost` or `127.0.0.1`." And: "If the PWA has more than one page, every page must reference the manifest" with `<link rel="manifest" href="manifest.json" />`.
"While not a requirement for a PWA to be installable, many PWAs use service workers to provide an offline experience."

## `id` (quoted)
- "You should always include an `id` in your manifest … It keeps the app's identity stable if its `start_url` changes. If the manifest does not include an `id`, the browser uses the app's `start_url` as the `id`."
- "As a recommended practice, use a leading `/` to specify that the `id` is a root-relative URL path."
- "Fragments in the `id` are removed during processing … Query parameters in the `id` are preserved."
→ We use `"id": "/"` and a `start_url` of `/?source=pwa` (the query in `start_url` doesn't change the id).

## `icons` (quoted)
- Each icon: `src` (required), `sizes` ("`<width in pixels>x<height in pixels>`"), `type` (e.g. `image/png`), `purpose` ("a case-sensitive keyword string", e.g. `maskable`, `monochrome`).
- Security: "The browser's ability to fetch an icon image is governed by the Content Security Policy … specifically by the `img-src` directive." → our CSP `img-src 'self' data: blob:` allows same-origin icons.

## Install UI (MDN, quoted)
- "The `<install>` element provides a declarative mechanism to create your own PWA install buttons … `Navigator.install()` … The `beforeinstallprompt` event is an older mechanism … and should only be used as a fallback for non-supporting browsers." The new two have limited support today, so feature-detect: `navigator.install` → `beforeinstallprompt` → hide the button.
- "If you provide values for the `description` and `screenshots` manifest members, then, on Android only, these values will be shown in the install prompt."
- `display: "standalone"` "indicates that the PWA should look and feel like a platform-specific application, with no browser UI elements."

## Lucky Little Day manifest
See the runnable validator: [../examples/01-manifest-check.ts](../examples/01-manifest-check.ts). Colours come from the owner's pastel decision: `background_color #FFF8F1`, `theme_color #DCD3F5`.
