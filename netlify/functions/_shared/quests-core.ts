/** Pure quest-catalogue logic for /api/quests (tested in tests/unit). */
export type Activity = { activity: string; type: string; participants: number; price: number; duration: string; kidFriendly: boolean; key: string };
export type CatalogueQuest = { key: string; text: string; type: string };

// Labelled "minutes" upstream but not really a few minutes (reviewed 2026-12-15).
const DENIED = new Set(["Wash your car", "Mow your lawn", "Create and follow a savings plan", "Prepare a 72-hour kit", "Go to a nail salon",
  "Memorize the fifty states and their capitals", "Start a family tree", "Make homemade ice cream", "Learn how the internet works",
  "Read a formal research paper on an interesting subject", "Make a new friend", "Conquer one of your fears", "Go to the library and find an interesting book",
  "Patronize a local independent restaurant", "Buy a new house decoration", "Configure two-factor authentication on your accounts", "Take your cat on a walk",
  "Fill out a basketball bracket"]);
const OVERRIDES: Record<string, string> = { "Organize a cluttered drawer": "Tidy one drawer for 5 minutes" };
const BAD_WORDS = /\b(alcohol|beer|wine|drunk|drugs?|weapon\w*|gun\w*|kill\w*|sex\w*)\b/i;

function isActivity(x: unknown): x is Activity {
  const a = x as Activity;
  return typeof a?.activity === "string" && typeof a.key === "string" && typeof a.duration === "string" &&
    typeof a.participants === "number" && typeof a.price === "number" && typeof a.kidFriendly === "boolean";
}
/** Quick (minutes), solo, kid-friendly, free-ish, reviewed list. */
export function toQuests(raw: unknown): CatalogueQuest[] {
  if (!Array.isArray(raw)) return [];
  const seen = new Set<string>();
  return raw.filter(isActivity)
    .filter((a) => a.duration === "minutes" && a.participants === 1 && a.kidFriendly && a.price <= 0.1)
    .filter((a) => !DENIED.has(a.activity) && !BAD_WORDS.test(a.activity) && a.activity.length <= 80)
    .filter((a) => (seen.has(a.key) ? false : (seen.add(a.key), true)))
    .map((a) => ({ key: a.key, text: OVERRIDES[a.activity] ?? a.activity, type: a.type }));
}
