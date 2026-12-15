---
name: device-motion
description: "Shake-to-reveal for the Stardust Globe: devicemotion, the iOS permission flow, thresholds, and the always-available tap fallback. Use when touching shake detection or its UX."
user-invocable: false
---

# Device motion and shake detection (S19)

Roster skill S19 in `docs/expert-roster.md`. Used by: **pwa-mobile-engineer** (lead), frontend-engineer, ux-designer-apple-hig, qa-engineer.

```ts
// iOS: must be called inside the tap handler (transient activation), HTTPS only
const DME = DeviceMotionEvent as unknown as { requestPermission?: () => Promise<"granted" | "denied"> };
if (typeof DME.requestPermission === "function") {
  const state = await DME.requestPermission().catch(() => "denied");
  // remember "denied" and never ask again; reveal on this same tap either way
}
```
- Use `accelerationIncludingGravity`. Count a jolt when the change in the acceleration **vector** between samples (`hypot(Δx, Δy, Δz)`) is > ~15 m/s² (not the change in magnitude, which misses back-and-forth shakes); trigger on **≥ 3 jolts within 800 ms**, then **1.5 s cooldown**. Ignore during a reveal.
- Listen only while the Globe tab **and** the page are visible; remove listeners otherwise.
- **The "Shake or tap" button always works** (WCAG 2.5.4), plus tapping the globe and Enter/Space. Settings has a shake on/off switch.
- Don't send a `Permissions-Policy` that blocks accelerometer or gyroscope.
- Tests: synthetic `DeviceMotionEvent` arrays (walking, one bump, real shake, cooldown) and a stubbed `requestPermission` (granted, denied, throws).
