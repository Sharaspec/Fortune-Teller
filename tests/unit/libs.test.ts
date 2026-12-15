import { beforeEach, describe, expect, it } from "vitest";

// Minimal localStorage for the node test environment.
const mem = new Map<string, string>();
(globalThis as Record<string, unknown>).localStorage = {
  getItem: (k: string) => mem.get(k) ?? null, setItem: (k: string, v: string) => void mem.set(k, String(v)), removeItem: (k: string) => void mem.delete(k),
  key: (i: number) => [...mem.keys()][i] ?? null, get length() { return mem.size; }, clear: () => mem.clear(),
};
beforeEach(() => mem.clear());

const { localDate, addDays, load, save, pruneOld } = await import("../../src/lib/storage.ts");
const { pickForDate, luckyNumber, pickFresh } = await import("../../src/lib/random.ts");
const { parseSlip } = await import("../../src/lib/api/advice.ts");
const { checkFact, NOT_CHECKED_LABEL } = await import("../../src/lib/api/facts.ts");
const { parseCatalogue, BACKUP_QUESTS } = await import("../../src/lib/api/quests.ts");
const { toQuests } = await import("../../netlify/functions/_shared/quests-core.ts");
const { googleCalendarLink } = await import("../../src/lib/calendar.ts");
const { parseList } = await import("../../src/lib/todo.ts");
const { lastSevenDone, statLine } = await import("../../src/lib/habits.ts");
const { ShakeDetector } = await import("../../src/lib/shake.ts");
const { cleanOwnFortune } = await import("../../src/lib/share.ts");
const { scanText } = await import("../../scripts/scan-dist-secrets.ts");
const { checkAll } = await import("../../scripts/check-content.ts");

describe("storage", () => {
  it("uses the local date, not UTC", () => { expect(localDate(new Date(2026, 11, 31, 23, 59))).toBe("2026-12-31"); });
  it("adds days across month, year and DST", () => {
    expect(addDays("2026-12-31", 1)).toBe("2027-01-01");
    expect(addDays("2026-03-08", 1)).toBe("2026-03-09");
    expect(addDays("2026-03-01", -1)).toBe("2026-02-28");
  });
  it("saves versioned data under lld: and prunes old dated logs", () => {
    save("habits:log:2026-01-01", { a: "done" }); save("habits:log:2026-12-14", { a: "done" });
    expect(load("habits:log:2026-12-14", {})).toEqual({ a: "done" });
    pruneOld("2026-12-15");
    expect(mem.has("lld:habits:log:2026-01-01")).toBe(false);
    expect(mem.has("lld:habits:log:2026-12-14")).toBe(true);
  });
  it("ignores corrupt storage", () => { mem.set("lld:x", "{oops"); expect(load("x", 7)).toBe(7); });
});

describe("random", () => {
  it("keeps the same tip all day and changes by date", () => {
    const list = Array.from({ length: 31 }, (_, i) => i);
    expect(pickForDate(list, "2026-12-15")).toBe(pickForDate(list, "2026-12-15"));
    const days = new Set(Array.from({ length: 10 }, (_, i) => pickForDate(list, addDays("2026-12-01", i))));
    expect(days.size).toBeGreaterThan(3);
  });
  it("lucky numbers are 1 to 99", () => { for (let i = 0; i < 2000; i++) { const n = luckyNumber(); expect(n >= 1 && n <= 99).toBe(true); } });
  it("avoids repeating recent items", () => {
    const list = Array.from({ length: 20 }, (_, i) => ({ id: `x${i}` }));
    const seen = Array.from({ length: 12 }, () => pickFresh(list, "t").id);
    expect(new Set(seen).size).toBe(12);
  });
});

describe("API parsers and filters", () => {
  it("reads Advice Slip with id or slip_id and rejects its HTTP-200 errors", () => {
    expect(parseSlip({ slip: { id: 1, advice: "Drink more water today." } })).toBe("Drink more water today.");
    expect(parseSlip({ slip: { slip_id: "1", advice: "Drink more water today." } })).toBe("Drink more water today.");
    expect(parseSlip({ slip: { id: 2, advice: "The higher up you are in a company, the more likely it is that your boss is a psychopath." } })).toBeNull();
    expect(parseSlip({ slip: { id: 3, advice: "Don't be an idiot about it." } })).toBeNull();
    expect(parseSlip({ slip: { id: 4, advice: "Assume good intent from others." } })).toBe("Assume good intent from others.");
    expect(parseSlip({ slip: { id: 5, advice: "You will always regret the round of Tequila." } })).toBeNull();
    expect(parseSlip({ message: { type: "error", text: "Advice slip not found." } })).toBeNull();
    expect(parseSlip("garbage")).toBeNull();
    expect(parseSlip({ slip: { id: 2, advice: "Never drink alcohol before noon." } })).toBeNull();
  });
  it("filters bad Useless Facts and keeps good ones", () => {
    for (const t of [`"Venus observa" is the technical term for the "missionary position."`, "Nutmeg is extremely poisonous if injected intravenously.",
      "Most Egyptians died by the time they were 30 about 300 years ago,", "Months that begin on a Sunday will always have a `Friday the 13th`."])
      expect(checkFact({ text: t, language: "en" })).toBeNull();
    expect(checkFact({ text: "Most American car horns honk in the key of F.", language: "en" })).toBe("Most American car horns honk in the key of F.");
    expect(checkFact({ text: "Most American car horns honk in the key of F.", language: "de" })).toBeNull();
    expect(NOT_CHECKED_LABEL).toContain("not checked");
  });
  it("turns the Bored catalogue into quick solo quests", () => {
    const ok = { activity: "Organize a cluttered drawer", type: "busywork", participants: 1, price: 0, duration: "minutes", kidFriendly: true, key: "2" };
    expect(toQuests([ok])[0].text).toBe("Tidy one drawer for 5 minutes");
    expect(toQuests([{ ...ok, activity: "Mow your lawn", key: "3" }])).toEqual([]);
    expect(toQuests([{ ...ok, duration: "hours", key: "4" }])).toEqual([]);
    expect(toQuests([{ ...ok, participants: 2, key: "5" }])).toEqual([]);
    expect(toQuests({ error: "rate limited" })).toEqual([]);
    expect(parseCatalogue({ quests: [{ key: "a", text: "Stretch" }] })).toEqual([{ id: "bored-a", text: "Stretch", source: "bored" }]);
    expect(parseCatalogue("nope")).toEqual([]);
    expect(BACKUP_QUESTS.length).toBeGreaterThanOrEqual(40);
  });
});

describe("Micro Quests helpers", () => {
  it("builds a plain Google Calendar link for 9:00–9:15 local", () => {
    const u = new URL(googleCalendarLink("Tip & more", "Details", "2026-12-15"));
    expect(u.origin + u.pathname).toBe("https://calendar.google.com/calendar/render");
    expect(u.searchParams.get("action")).toBe("TEMPLATE");
    expect(u.searchParams.get("text")).toBe("Tip & more");
    expect(u.searchParams.get("dates")).toBe("20261215T090000/20261215T091500");
  });
  it("parses pasted lists", () => {
    expect(parseList("- Call Grandma\n2. Water basil\n[x] Find scarf\n\n* call grandma\n• Tea")).toEqual(["Call Grandma", "Water basil", "Find scarf", "Tea"]);
    expect(parseList(Array.from({ length: 30 }, (_, i) => `item ${i}`).join("\n"))).toHaveLength(20);
    expect(parseList("x".repeat(300))[0].length).toBe(100);
  });
  it("counts habits gently over the last 7 days, never a streak", () => {
    const logs: Record<string, Record<string, "done" | "skip">> = { "2026-12-15": { h: "done" }, "2026-12-13": { h: "done" }, "2026-12-12": { h: "skip" }, "2026-12-01": { h: "done" } };
    expect(lastSevenDone("h", "2026-12-15", (d) => logs[d] ?? {})).toBe(2);
    expect(statLine(2)).toBe("Done 2 of the last 7 days");
    expect(statLine(0)).not.toMatch(/streak/i);
  });
});

describe("shake and sharing", () => {
  it("needs three strong jolts within 800 ms, then cools down", () => {
    let n = 0; const d = new ShakeDetector(() => n++);
    const feed = (t: number, x: number) => d.feed({ x, y: 0, z: 9.8, t });
    feed(0, 0); feed(100, 20); feed(200, -5); feed(300, 20);
    expect(n).toBe(1);
    feed(400, -5); feed(500, 20); feed(600, -5);
    expect(n).toBe(1); // cooldown
    const slow = new ShakeDetector(() => n++); slow.feed({ x: 0, y: 0, z: 0, t: 0 }); slow.feed({ x: 3, y: 0, z: 0, t: 100 });
    expect(n).toBe(1); // a small movement is not a shake
  });
  it("cleans a written fortune", () => { expect(cleanOwnFortune("  hi\n\tthere ")).toBe("hi there"); expect(cleanOwnFortune("a".repeat(200))).toHaveLength(140); });
});

describe("release gates", () => {
  it("secret scan flags secrets but not the Supabase publishable key", () => {
    const fake = (p: string, n: number) => p + "A1b2C3d4E5".repeat(Math.ceil(n / 10)).slice(0, n);
    expect(scanText(fake("sk-" + "ant-", 40))).toEqual(["Anthropic API key"]);
    expect(scanText(fake("sb_" + "secret_", 30))).toEqual(["Supabase secret key"]);
    expect(scanText(fake("sb_" + "publishable_", 30))).toEqual([]);
    const jwt = (role: string) => ["eyJhbGciOiJIUzI1NiJ9", Buffer.from(JSON.stringify({ role, iss: "supabase" })).toString("base64url"), "c2lnbmF0dXJlc2lnbmF0dXJl"].join(".");
    expect(scanText(jwt("service_" + "role"))).toEqual(["Supabase service_role JWT"]);
    expect(scanText(jwt("anon"))).toEqual([]);
  });
  it("content lists pass Clover's rules and meet the minimums", () => {
    const { problems, counts } = checkAll();
    expect(problems).toEqual([]);
    expect(counts["globe-answers"]).toBeGreaterThanOrEqual(60);
    expect(counts["fortunes"]).toBeGreaterThanOrEqual(60);
    expect(counts["quests-backup"]).toBeGreaterThanOrEqual(40);
  });
});
