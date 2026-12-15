/** Device-only storage (owner decision): versioned localStorage under the lld: prefix. Never stores globe questions. */
const PREFIX = "lld:";
const VERSION = 1;

/** Local calendar date YYYY-MM-DD (not toISOString, which is UTC). */
export function localDate(d: Date = new Date()): string {
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}
export function addDays(date: string, n: number): string {
  const [y, m, d] = date.split("-").map(Number);
  return localDate(new Date(y, m - 1, d + n));
}
export function load<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(PREFIX + key);
    if (!raw) return fallback;
    const obj = JSON.parse(raw) as { v: number; data: T };
    return obj && obj.v === VERSION ? obj.data : fallback;
  } catch { return fallback; }
}
let persistAsked = false;
export function save<T>(key: string, data: T): void {
  try { localStorage.setItem(PREFIX + key, JSON.stringify({ v: VERSION, data })); } catch { /* storage full or blocked: keep going */ }
  if (!persistAsked && typeof navigator !== "undefined" && navigator.storage?.persist) { persistAsked = true; navigator.storage.persist().catch(() => {}); }
}
export function remove(key: string): void { try { localStorage.removeItem(PREFIX + key); } catch { /* ignore */ } }
/** Drop dated logs older than `days` (keys like habits:log:2026-12-01). */
export function pruneOld(today: string, days = 60): void {
  const cutoff = addDays(today, -days);
  try {
    for (let i = localStorage.length - 1; i >= 0; i--) {
      const k = localStorage.key(i) ?? "";
      const m = k.match(/^lld:.*:(\d{4}-\d{2}-\d{2})$/);
      if (m && m[1] < cutoff) localStorage.removeItem(k);
    }
  } catch { /* ignore */ }
}
