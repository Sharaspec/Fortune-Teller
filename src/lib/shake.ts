/** Shake detection from devicemotion: 3 jolts within 800 ms, 1.5 s cooldown. Always optional (WCAG 2.5.4). */
export type MotionSample = { x: number; y: number; z: number; t: number };
export class ShakeDetector {
  private last: MotionSample | null = null;
  private jolts: number[] = [];
  private cooldownUntil = 0;
  private readonly threshold: number;
  private readonly onShake: () => void;
  constructor(onShake: () => void, threshold = 14) { this.onShake = onShake; this.threshold = threshold; }
  feed(s: MotionSample): boolean {
    const prev = this.last; this.last = s;
    if (!prev || s.t < this.cooldownUntil) return false;
    const delta = Math.hypot(s.x - prev.x, s.y - prev.y, s.z - prev.z);
    if (delta < this.threshold) return false;
    this.jolts = [...this.jolts.filter((t) => s.t - t < 800), s.t];
    if (this.jolts.length >= 3) { this.jolts = []; this.cooldownUntil = s.t + 1500; this.onShake(); return true; }
    return false;
  }
}
type DME = typeof DeviceMotionEvent & { requestPermission?: () => Promise<"granted" | "denied"> };
export function motionNeedsPermission(): boolean {
  return typeof DeviceMotionEvent !== "undefined" && typeof (DeviceMotionEvent as DME).requestPermission === "function";
}
/** Must be called inside a tap handler on iOS. */
export async function requestMotionPermission(): Promise<boolean> {
  if (!motionNeedsPermission()) return typeof DeviceMotionEvent !== "undefined";
  try { return (await (DeviceMotionEvent as DME).requestPermission!()) === "granted"; } catch { return false; }
}
export function listenForShake(onShake: () => void): () => void {
  if (typeof window === "undefined" || typeof DeviceMotionEvent === "undefined") return () => {};
  const det = new ShakeDetector(onShake);
  const h = (e: DeviceMotionEvent) => {
    const a = e.accelerationIncludingGravity;
    if (a && a.x !== null && a.y !== null && a.z !== null) det.feed({ x: a.x, y: a.y, z: a.z, t: e.timeStamp });
  };
  window.addEventListener("devicemotion", h);
  return () => window.removeEventListener("devicemotion", h);
}
