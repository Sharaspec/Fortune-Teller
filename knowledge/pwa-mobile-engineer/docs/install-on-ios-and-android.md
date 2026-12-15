# Installing on iPhone/iPad and Android

- **Sources:**
  - web.dev, [Learn PWA: Installation](https://web.dev/learn/pwa/installation)
  - MDN, [Making PWAs installable](https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps/Guides/Making_PWAs_installable) ("Installation from browser UI")
- **Retrieved:** 2026-12-15

## iOS and iPadOS (quoted from web.dev)
- "A browser prompt to install your PWA doesn't exist On iOS and iPadOS. On these platforms PWAs are also known as *home screen web apps*. These apps have to be added manually to the home screen using a browser share menu. We recommend that you add the `apple-touch-icon` tag to your html."
  ```html
  <link rel="apple-touch-icon" href="/icons/ios.png">
  ```
  "If you don't provide a specific icon for Apple devices, the icon on the home screen will be a screenshot of your PWA."
- Steps users follow: "1. Open the Share menu … 2. Click **Add to Home Screen**. 3. Confirm the name of the app; the name is user-editable. 4. Click **Add**."
- "On iOS and iPadOS, only the standalone display mode is supported … if you use fullscreen, it will fall back to standalone."
- Installed iOS PWAs "Lack support for capabilities such as badging and app shortcuts."
- MDN: "On iOS 16.3 and earlier, PWAs can only be installed with Safari. On iOS 16.4 and later, PWAs can be installed from the Share menu in Safari, Chrome, Edge, Firefox, and Orion."

→ **Our iOS hint:** shown once, dismissible, only when not already installed (`matchMedia("(display-mode: standalone)")` is false and `navigator.standalone` is not true), never on first load: "Tap **Share**, then **Add to Home Screen**."

## Android (quoted from web.dev)
- "Depending on the device and browser, your PWA will either be installed as a WebAPK, a shortcut, or a QuickApp."
- **WebAPK:** "used by Google Chrome on devices with Google Mobile Services (GMS) installed, and by Samsung Internet browser, but only on Samsung-manufactured devices. Together, this accounts for the majority of Android users." WebAPKs "Have an icon in the app launcher and home screen", "Appear on Settings, Apps", "Can update the icon and app's metadata."
- **Shortcuts:** "Firefox, Microsoft Edge, Opera, Brave, and Samsung Internet (on non-Samsung devices) … will create shortcuts. Google Chrome will too if the minting service is unavailable or your PWA doesn't meet installation requirements." Shortcuts "Can't use any capabilities that require installation."
- "In Chromium-based browsers on desktop and Android devices, it's possible to trigger the browser's installation dialog from your PWA."
- "Because the test that a PWA meets installability requirements can take several seconds, installability itself may not be available as soon as a URL's response is received." → don't show our Install button until the browser says it can install.

## Stores (only if ever needed)
web.dev lists Google Play via Trusted Web Activity, the Apple App Store via WKWebView, the Microsoft Store and the Samsung Galaxy Store; tools: Bubblewrap CLI, PWA Builder. Not in scope (owner decision: PWA only).
