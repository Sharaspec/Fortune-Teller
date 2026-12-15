/**
 * Example 1: on-device habits keyed by LOCAL date, with rollover, gentle stats,
 * 60-day pruning and a versioned store. No streaks. Globe questions are never stored.
 *
 * The store takes a Storage-like object, so it runs in Node with an in-memory map and
 * in the browser with window.localStorage (wrapped in try/catch: localStorage can throw).
 *
 * Run: TZ=America/Los_Angeles node knowledge/frontend-engineer/examples/01-local-date-habits.ts
 */
import assert from "node:assert/strict";

type StorageLike = { getItem(k: string): string | null; setItem(k: string, v: string): void; removeItem(k: string): void; key(i: number): string | null; readonly length: number };
type HabitMark = "done" | "skipped";

export const localDateKey = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

export function createStore(storage: StorageLike, now: () => Date) {
  const PREFIX = "lld:";
  const read = <T>(k: string, fallback: T): T => {
    try { const raw = storage.getItem(PREFIX + k); if (!raw) return fallback; const v = JSON.parse(raw); return v?.v === 1 ? v.data : fallback; }
    catch { return fallback; } // blocked storage or bad JSON: keep working in memory
  };
  const write = (k: string, data: unknown) => { try { storage.setItem(PREFIX + k, JSON.stringify({ v: 1, data })); } catch { /* ignore */ } };
  return {
    mark(habitId: string, m: HabitMark) {
      const key = `habits:log:${localDateKey(now())}`;
      write(key, { ...read<Record<string, HabitMark>>(key, {}), [habitId]: m });
    },
    undo(habitId: string) {
      const key = `habits:log:${localDateKey(now())}`;
      const log = { ...read<Record<string, HabitMark>>(key, {}) }; delete log[habitId]; write(key, log);
    },
    today(habitId: string): HabitMark | "open" { return read<Record<string, HabitMark>>(`habits:log:${localDateKey(now())}`, {})[habitId] ?? "open"; },
    /** "4 of the last 7 days" — never a streak, never resets to zero on a missed day. */
    gentleStat(habitId: string, days = 7) {
      let n = 0;
      for (let i = 0; i < days; i++) {
        const d = new Date(now()); d.setDate(d.getDate() - i);
        if (read<Record<string, HabitMark>>(`habits:log:${localDateKey(d)}`, {})[habitId] === "done") n++;
      }
      return `${n} of the last ${days} days`;
    },
    prune(maxDays = 60) {
      const cutoff = new Date(now()); cutoff.setDate(cutoff.getDate() - maxDays);
      const keys: string[] = [];
      for (let i = 0; i < storage.length; i++) { const k = storage.key(i); if (k?.startsWith(PREFIX + "habits:log:")) keys.push(k); }
      for (const k of keys) if (k.slice((PREFIX + "habits:log:").length) < localDateKey(cutoff)) storage.removeItem(k);
    },
  };
}

// ---- in-memory Storage ----
const mem = new Map<string, string>();
const storage: StorageLike = {
  getItem: (k) => mem.get(k) ?? null, setItem: (k, v) => void mem.set(k, v), removeItem: (k) => void mem.delete(k),
  key: (i) => [...mem.keys()][i] ?? null, get length() { return mem.size; },
};
let clock = new Date(2026, 11, 15, 23, 58); // 23:58 local, Dec 15
const store = createStore(storage, () => clock);

store.mark("water", "done");
assert.equal(store.today("water"), "done");
clock = new Date(2026, 11, 16, 0, 2);      // four minutes later: a new LOCAL day
assert.equal(store.today("water"), "open", "habits reset at local midnight with no timer");
store.mark("water", "skipped");
store.undo("water");
assert.equal(store.today("water"), "open", "undo works");

// Gentle stats: done on 4 of the last 7 days, with gaps → "4 of the last 7 days", no streak logic.
for (const day of [10, 11, 13, 15]) { clock = new Date(2026, 11, day, 9); store.mark("stretch", "done"); }
clock = new Date(2026, 11, 16, 9);
assert.equal(store.gentleStat("stretch"), "4 of the last 7 days");

// Pruning keeps 60 days.
clock = new Date(2026, 8, 1, 9); store.mark("old", "done");
clock = new Date(2026, 11, 16, 9); store.prune(60);
assert.equal([...mem.keys()].some((k) => k.includes("2026-09-01")), false, "old logs pruned");

// Local vs UTC: at 23:30 in Los Angeles the UTC date is already tomorrow.
const lateLa = new Date(2026, 11, 15, 23, 30);
if (process.env.TZ === "America/Los_Angeles") assert.notEqual(localDateKey(lateLa), lateLa.toISOString().slice(0, 10), "toISOString() would give the wrong day");

// No key ever stores the globe question.
assert.ok(![...mem.keys()].some((k) => /question/i.test(k)));
console.log(`keys: ${[...mem.keys()].join(", ")}`);
console.log("01-local-date-habits: all checks passed");
