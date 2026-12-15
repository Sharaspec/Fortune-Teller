/**
 * Example 3: build the cached Micro Quests catalogue from the Bored API.
 *
 * This is the logic inside netlify/functions/quests.mts: ONE upstream call
 * (/filter?participants=1) instead of one per user tap, because the Bored API allows
 * 100 requests / 15 min per IP and our function's IP is shared by every visitor.
 * Then filter to real "few minutes, solo, kid-friendly, free" quests, apply our
 * time-boxed rewrites, and fall back to the backup list on any failure.
 *
 * Runs LIVE against bored-api.appbrewery.com.
 * Run: node knowledge/free-api-integrator/examples/03-quest-catalogue.ts
 */
import assert from "node:assert/strict";

type Activity = { activity: string; type: string; participants: number; price: number; duration: string; kidFriendly: boolean; key: string };
type Quest = { key: string; text: string; type: string; source: "bored" | "backup" };

const DENIED_KEYS_BY_TEXT = [ // labelled "minutes" upstream, but not really a few minutes (reviewed 2026-12-15)
  "Wash your car", "Mow your lawn", "Create and follow a savings plan", "Prepare a 72-hour kit", "Go to a nail salon",
  "Memorize the fifty states and their capitals", "Start a family tree", "Make homemade ice cream",
  "Learn how the internet works", "Read a formal research paper on an interesting subject", "Make a new friend",
  "Conquer one of your fears", "Go to the library and find an interesting book", "Patronize a local independent restaurant",
  "Buy a new house decoration", "Configure two-factor authentication on your accounts", "Take your cat on a walk",
  "Fill out a basketball bracket",
];
const OVERRIDES: Record<string, string> = { "Organize a cluttered drawer": "Tidy one drawer for 5 minutes" };
const BACKUP: Quest[] = [
  { key: "b-001", text: "Drink a full glass of water", type: "relaxation", source: "backup" },
  { key: "b-002", text: "Text someone a compliment", type: "social", source: "backup" },
  { key: "b-003", text: "Stretch your neck and shoulders for 2 minutes", type: "relaxation", source: "backup" },
];

function isActivity(x: unknown): x is Activity {
  const a = x as Activity;
  return typeof a?.activity === "string" && typeof a.key === "string" && typeof a.duration === "string" &&
    typeof a.participants === "number" && typeof a.price === "number" && typeof a.kidFriendly === "boolean";
}

export function toQuests(raw: unknown): Quest[] {
  if (!Array.isArray(raw)) return [];
  return raw.filter(isActivity)
    .filter((a) => a.duration === "minutes" && a.participants === 1 && a.kidFriendly && a.price <= 0.1)
    .filter((a) => !DENIED_KEYS_BY_TEXT.includes(a.activity))
    .map((a) => ({ key: a.key, text: OVERRIDES[a.activity] ?? a.activity, type: a.type, source: "bored" as const }));
}

export async function buildCatalogue(): Promise<{ quests: Quest[]; rateRemaining: string | null }> {
  try {
    const res = await fetch("https://bored-api.appbrewery.com/filter?participants=1", { signal: AbortSignal.timeout(4000) });
    if (!res.ok) return { quests: BACKUP, rateRemaining: res.headers.get("ratelimit-remaining") };
    const quests = toQuests(await res.json());
    return { quests: quests.length >= 20 ? quests : BACKUP, rateRemaining: res.headers.get("ratelimit-remaining") };
  } catch {
    return { quests: BACKUP, rateRemaining: null };
  }
}

// Offline checks
assert.deepEqual(toQuests({ error: "rate limited" }), []);
assert.deepEqual(toQuests([{ activity: "Mow your lawn", type: "busywork", participants: 1, price: 0.1, duration: "minutes", kidFriendly: true, key: "1" }]), []);
assert.equal(toQuests([{ activity: "Organize a cluttered drawer", type: "busywork", participants: 1, price: 0, duration: "minutes", kidFriendly: true, key: "2" }])[0].text, "Tidy one drawer for 5 minutes");
assert.deepEqual(toQuests([{ activity: "Learn React", type: "education", participants: 1, price: 0, duration: "hours", kidFriendly: true, key: "3" }]), []);

// Live
const { quests, rateRemaining } = await buildCatalogue();
console.log(`live catalogue: ${quests.length} quests (source: ${quests[0].source}), ratelimit-remaining: ${rateRemaining}`);
console.log("sample:", quests.slice(0, 5).map((q) => q.text).join(" | "));
assert.ok(quests.length >= 3);
console.log("03-quest-catalogue: all checks passed");
