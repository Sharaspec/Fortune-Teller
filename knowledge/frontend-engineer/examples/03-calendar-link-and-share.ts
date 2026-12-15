/**
 * Example 3: the plain "Add to Google Calendar" link (no Calendar API, no .ics) and the
 * share-with-fallback flow for a user-written fortune.
 *
 * Calendar link: local start time without "Z" + ctz (IANA zone from Intl), daily RRULE,
 * 10-minute event, details link back to the Micro Quests tab.
 * Share: navigator.share({ text, url }) from a tap; on missing API or error (not AbortError)
 * copy to the clipboard instead. Only text + the app URL are shared; user text is never put in
 * a URL our site renders.
 *
 * Run: node knowledge/frontend-engineer/examples/03-calendar-link-and-share.ts
 */
import assert from "node:assert/strict";

export function calendarLink(opts: { site: string; hour: number; minute: number; from: Date; timeZone?: string }): string {
  const tz = opts.timeZone ?? Intl.DateTimeFormat().resolvedOptions().timeZone;
  const start = new Date(opts.from); start.setDate(start.getDate() + 1); start.setHours(opts.hour, opts.minute, 0, 0);
  const end = new Date(start.getTime() + 10 * 60_000);
  const p = (n: number) => String(n).padStart(2, "0");
  const fmt = (d: Date) => `${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}T${p(d.getHours())}${p(d.getMinutes())}00`;
  const q = new URLSearchParams({
    action: "TEMPLATE",
    text: "Lucky Little Day ✨",
    details: `Open Lucky Little Day: ${opts.site}/#quests`,
    dates: `${fmt(start)}/${fmt(end)}`,
    ctz: tz,
    recur: "RRULE:FREQ=DAILY",
  });
  return `https://calendar.google.com/calendar/render?${q.toString()}`;
}

type Nav = { share?: (d: { text?: string; url?: string; title?: string }) => Promise<void>; clipboard?: { writeText(t: string): Promise<void> } };
export async function shareFortune(nav: Nav, fortune: string, site: string): Promise<"shared" | "copied" | "cancelled" | "unavailable"> {
  const text = fortune.trim().slice(0, 140);
  if (nav.share) {
    try { await nav.share({ text, url: site }); return "shared"; }
    catch (e) { if ((e as DOMException).name === "AbortError") return "cancelled"; } // user closed the sheet
  }
  if (nav.clipboard) { await nav.clipboard.writeText(`${text} ${site}`); return "copied"; }
  return "unavailable";
}

// ---- calendar link ----
const link = calendarLink({ site: "https://lucky-little-day.netlify.app", hour: 9, minute: 0, from: new Date(2026, 11, 15, 20, 0), timeZone: "Europe/Berlin" });
const u = new URL(link);
assert.equal(u.origin + u.pathname, "https://calendar.google.com/calendar/render");
assert.equal(u.searchParams.get("action"), "TEMPLATE");
assert.equal(u.searchParams.get("dates"), "20261216T090000/20261216T091000", "local time, no Z, 10 minutes");
assert.equal(u.searchParams.get("ctz"), "Europe/Berlin");
assert.equal(u.searchParams.get("recur"), "RRULE:FREQ=DAILY");
assert.ok(link.includes("recur=RRULE%3AFREQ%3DDAILY"), "RRULE is URL-encoded");
assert.equal(u.searchParams.get("details"), "Open Lucky Little Day: https://lucky-little-day.netlify.app/#quests");
assert.ok(!/googleapis|ics/.test(link), "plain link only: no API, no .ics");

// ---- share with fallback ----
const calls: string[] = [];
const fortune = "  Your next good idea is hiding in a boring moment.  ";
assert.equal(await shareFortune({ share: async (d) => void calls.push(`share:${d.text}|${d.url}`) }, fortune, "https://x.app"), "shared");
assert.equal(calls[0], "share:Your next good idea is hiding in a boring moment.|https://x.app");
assert.equal(await shareFortune({ share: async () => { throw new DOMException("cancelled", "AbortError"); } }, fortune, "https://x.app"), "cancelled");
assert.equal(await shareFortune({ share: async () => { throw new DOMException("no gesture", "NotAllowedError"); }, clipboard: { writeText: async (t) => void calls.push(`copy:${t}`) } }, fortune, "https://x.app"), "copied");
assert.equal(await shareFortune({}, fortune, "https://x.app"), "unavailable");
console.log(link);
console.log("03-calendar-link-and-share: all checks passed");
