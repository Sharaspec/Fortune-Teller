# Device motion, shake detection and the iPhone permission

- **Sources:**
  - MDN, [`devicemotion` event](https://developer.mozilla.org/en-US/docs/Web/API/Window/devicemotion_event) (modified 2026-10-26)
  - MDN, [`DeviceMotionEvent.requestPermission()`](https://developer.mozilla.org/en-US/docs/Web/API/DeviceMotionEvent/requestPermission_static) (modified 2026-08-04)
  - W3C, [WCAG 2.2 Understanding 2.5.4 Motion Actuation](https://www.w3.org/WAI/WCAG22/Understanding/motion-actuation.html)
- **Retrieved:** 2026-12-15

## `devicemotion` (quoted)
- "**Secure context:** This feature is available only in secure contexts (HTTPS)."
- "The `devicemotion` event is fired at a regular interval and indicates the acceleration rate of the device with/without the contribution of the gravity force at that time."
- MDN's example reads `event.accelerationIncludingGravity.x/y/z` in a `window.addEventListener("devicemotion", …)` handler.

## `requestPermission()` (quoted)
- "requests the user's permission to access device motion data from the accelerometer and gyroscope sensors. This method requires transient activation, meaning that it must be triggered by a UI event such as a button click."
- Returns "A `Promise` that resolves with a string which is either `"granted"` or `"denied"`."
- Rejects with "`NotAllowedError` … The permission state is `"prompt"` and the calling function does not have transient activation."
- MDN's pattern: `if (typeof DeviceMotionEvent.requestPermission !== "function") { /* not available, or no permission needed */ }`. Browser support is limited (it is the iOS Safari path); Android Chrome needs no prompt.

## Our shake rules
- Call `requestPermission()` **inside** the "Shake or tap" click handler; reveal on that same tap whatever the answer; remember "denied" and never ask again.
- Jolt = change in the `accelerationIncludingGravity` **vector** between two samples (`hypot(Δx, Δy, Δz)`) above ~15 m/s². Not the change in magnitude: a back-and-forth shake flips signs while the magnitude stays the same (our test caught this). Shake = **≥ 3 jolts within 800 ms**, then a **1.5 s cooldown**. Ignore during a reveal.
- Listen only while the Globe tab and the page are visible.
- WCAG 2.5.4: functionality operated by motion "can also be operated by user interface components" and responding to motion "can be disabled", so the button always works and Settings has a shake switch.

Runnable detector with tests: [../examples/02-shake-detector.ts](../examples/02-shake-detector.ts).
