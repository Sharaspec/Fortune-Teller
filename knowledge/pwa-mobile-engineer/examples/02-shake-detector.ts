/**
 * Example 2: a shake detector for the Stardust Globe, plus the iOS permission flow.
 *
 * Rules: a "jolt" is a change in the accelerationIncludingGravity VECTOR (length of
 * the difference between two samples) above ~15 m/s²; a shake is ≥ 3 jolts within
 * 800 ms; then a 1.5 s cooldown.
 *
 * Why the vector and not the magnitude: a hard back-and-forth shake flips the sign of
 * x (+25 → -25) while the magnitude stays the same, so a magnitude-only detector
 * misses it. Test 4 below caught exactly that bug in an earlier version.
 * The detector is pure (feed it samples), so it is easy to test; in the app,
 * `onDeviceMotion` adapts real `devicemotion` events to it.
 *
 * Run: node knowledge/pwa-mobile-engineer/examples/02-shake-detector.ts
 */
import assert from "node:assert/strict";

type Vec = { x: number | null; y: number | null; z: number | null };

export function createShakeDetector(onShake: () => void, opts = { joltDelta: 15, jolts: 3, windowMs: 800, cooldownMs: 1500 }) {
  let last: { x: number; y: number; z: number } | null = null;
  let joltTimes: number[] = [];
  let coolUntil = 0;
  let busy = false;
  return {
    setBusy(b: boolean) { busy = b; },            // e.g. during a reveal animation
    sample(a: Vec, t: number) {
      if (a.x == null || a.y == null || a.z == null) return;
      const delta = last == null ? 0 : Math.hypot(a.x - last.x, a.y - last.y, a.z - last.z);
      last = { x: a.x, y: a.y, z: a.z };
      if (busy || t < coolUntil) return;
      if (delta > opts.joltDelta) joltTimes.push(t);
      joltTimes = joltTimes.filter((jt) => t - jt <= opts.windowMs);
      if (joltTimes.length >= opts.jolts) {
        joltTimes = [];
        coolUntil = t + opts.cooldownMs;
        onShake();
      }
    },
  };
}

/** iOS needs permission from a tap; other browsers don't. Call this INSIDE the button's click handler. */
export async function enableShake(
  DME: { requestPermission?: () => Promise<"granted" | "denied"> },
  store: { get(k: string): string | null; set(k: string, v: string): void },
): Promise<"granted" | "denied" | "not-needed"> {
  if (typeof DME.requestPermission !== "function") return "not-needed";
  if (store.get("motion-permission") === "denied") return "denied"; // never ask twice
  const state = await DME.requestPermission().catch(() => "denied" as const);
  store.set("motion-permission", state);
  return state;
}

// ---- tests with synthetic samples (60 Hz) ----
const G = 9.81;
const still = (t: number) => ({ a: { x: 0, y: 0, z: G }, t });
function run(samples: { a: Vec; t: number }[]) {
  let n = 0;
  const d = createShakeDetector(() => n++);
  for (const s of samples) d.sample(s.a, s.t);
  return n;
}
const frames = (ms: number, f: (t: number) => Vec) => Array.from({ length: Math.round(ms / 16) }, (_, i) => ({ a: f(i * 16), t: i * 16 }));

// 1. Phone resting on a table: no shake
assert.equal(run(frames(3000, (t) => still(t).a)), 0);
// 2. Walking: gentle ±3 m/s² bob → no shake
assert.equal(run(frames(3000, (t) => ({ x: 0, y: 3 * Math.sin(t / 150), z: G }))), 0);
// 3. One bump (a single spike) → no shake
assert.equal(run(frames(2000, (t) => (t === 480 ? { x: 30, y: 0, z: G } : still(t).a))), 0);
// 4. A real shake: hard back-and-forth for 0.5 s → exactly one shake (cooldown stops repeats)
assert.equal(run(frames(1500, (t) => (t < 500 ? { x: (Math.floor(t / 32) % 2 ? 25 : -25), y: 0, z: G } : still(t).a))), 1);
// 5. Two shakes 2 s apart → two
assert.equal(run(frames(4000, (t) => ((t < 500) || (t >= 2500 && t < 3000) ? { x: (Math.floor(t / 32) % 2 ? 25 : -25), y: 0, z: G } : still(t).a))), 2);
// 6. Busy during a reveal → ignored
{ let n = 0; const d = createShakeDetector(() => n++); d.setBusy(true);
  for (const s of frames(500, (t) => ({ x: (Math.floor(t / 32) % 2 ? 25 : -25), y: 0, z: G }))) d.sample(s.a, s.t);
  assert.equal(n, 0); }
// 7. Null readings (some devices) are skipped safely
assert.equal(run([{ a: { x: null, y: null, z: null }, t: 0 }]), 0);

// ---- permission flow ----
const mem = new Map<string, string>();
const store = { get: (k: string) => mem.get(k) ?? null, set: (k: string, v: string) => void mem.set(k, v) };
assert.equal(await enableShake({}, store), "not-needed");                                  // Android Chrome
assert.equal(await enableShake({ requestPermission: async () => "granted" }, store), "granted");
mem.clear();
assert.equal(await enableShake({ requestPermission: async () => { throw new DOMException("no gesture", "NotAllowedError"); } }, store), "denied");
let asked = 0;
assert.equal(await enableShake({ requestPermission: async () => { asked++; return "granted"; } }, store), "denied");
assert.equal(asked, 0, "after a denial we never ask again");

console.log("02-shake-detector: all checks passed");
