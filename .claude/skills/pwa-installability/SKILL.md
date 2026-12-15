---
name: pwa-installability
description: "Make Lucky Little Day installable on iPhone and Android: manifest, icons, install prompts and the iOS hint, and when a native wrapper would be needed. Use for manifest, icon or install work."
user-invocable: false
---

# PWA installability (S17)

Roster skill S17 in `docs/expert-roster.md`. Used by: **pwa-mobile-engineer** (lead), netlify-engineer, ui-designer-apple-liquid-glass, qa-engineer.

Source: MDN "Making PWAs installable".
- **Manifest** (linked from every page): `id: "/"`, `name: "Lucky Little Day"`, `short_name: "Lucky Day"`, `description`, `start_url: "/?source=pwa"`, `scope: "/"`, `display: "standalone"`, `background_color: "#FFF8F1"`, `theme_color: "#DCD3F5"`, icons **192** and **512** plus a **maskable 512**, narrow screenshots, `prefer_related_applications` absent. HTTPS (Netlify).
- **iOS:** `apple-touch-icon` 180, `apple-mobile-web-app-title`, `viewport-fit=cover`; there is **no `beforeinstallprompt`**, so show a one-time "Tap Share, then Add to Home Screen" hint when not installed (iOS 16.4+ allows Safari, Chrome, Edge, Firefox, Orion).
- **Android:** Chrome with Google services and Samsung Internet install a WebAPK. Feature-detect `navigator.install` → `beforeinstallprompt` → hide the button.
- The `/agents` page is in scope but never linked from the three-tab bar.
- **Native wrapper (Capacitor) only if** App Store listing, widgets, reliable native reminders or rich haptics become goals. Not now.
