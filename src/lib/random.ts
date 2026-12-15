import { load, save } from "./storage.ts";
export const randInt = (min: number, max: number) => min + Math.floor(Math.random() * (max - min + 1));
export const luckyNumber = () => randInt(1, 99);
/** Pick an item, avoiding the last few shown ids (only ids are remembered, never questions). */
export function pickFresh<T extends { id: string }>(list: T[], memoryKey: string, remember = 12): T {
  const recent = load<string[]>(`recent:${memoryKey}`, []);
  const pool = list.filter((x) => !recent.includes(x.id));
  const item = (pool.length ? pool : list)[Math.floor(Math.random() * (pool.length ? pool.length : list.length))];
  save(`recent:${memoryKey}`, [item.id, ...recent].slice(0, Math.min(remember, Math.max(0, list.length - 1))));
  return item;
}
export function forgetRecent(memoryKey: string, keep: (id: string) => boolean): void {
  save(`recent:${memoryKey}`, load<string[]>(`recent:${memoryKey}`, []).filter(keep));
}
/** Same item for the whole local day: hash the date. */
export function pickForDate<T>(list: T[], date: string): T {
  let h = 2166136261;
  for (const c of date) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return list[Math.abs(h) % list.length];
}
export function shuffle<T>(a: T[]): T[] {
  const b = [...a];
  for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; }
  return b;
}
