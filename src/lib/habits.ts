import { addDays } from "./storage.ts";
export type Mark = "done" | "skip";
export type DayLog = Record<string, Mark>;
export const MAX_HABITS = 7;
/** Gentle stats: "Done 4 of the last 7 days". Never a streak. Today counts only if done. */
export function lastSevenDone(habitId: string, today: string, logFor: (date: string) => DayLog): number {
  let n = 0;
  for (let i = 0; i < 7; i++) if (logFor(addDays(today, -i))[habitId] === "done") n++;
  return n;
}
export function statLine(n: number): string {
  return n === 0 ? "A fresh start this week" : `Done ${n} of the last 7 days`;
}
