import { load, save } from "./storage.ts";
export type Settings = { grownUp: boolean; shakeSensor: boolean; calmMotion: boolean };
const DEFAULTS: Settings = { grownUp: false, shakeSensor: true, calmMotion: false };
const listeners = new Set<(s: Settings) => void>();
export function getSettings(): Settings { return { ...DEFAULTS, ...load<Partial<Settings>>("settings", {}) }; }
export function setSettings(patch: Partial<Settings>): Settings {
  const s = { ...getSettings(), ...patch };
  save("settings", s);
  for (const l of listeners) l(s);
  return s;
}
export function onSettings(fn: (s: Settings) => void): void { listeners.add(fn); }
/** Reduced motion: the system setting OR the in-app "Calm motion" switch. */
export function reducedMotion(): boolean {
  return getSettings().calmMotion || (typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches);
}
