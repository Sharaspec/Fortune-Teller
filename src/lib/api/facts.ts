import { fetchJson } from "./fetch-timeout.ts";
import backup from "../../content/facts-backup.json";
import { pickFresh } from "../random.ts";

export type Fact = { text: string; label: string; sourceUrl?: string; source: "api" | "backup" };
const DENY_WORDS = ["sex", "sexual", "missionary position", "naked", "nude", "breast", "penis", "vagina", "drug", "drugs", "alcohol", "beer", "wine",
  "drunk", "poison", "poisonous", "inject", "injected", "intravenously", "kill", "killed", "die", "died", "dead", "death", "suicide", "murder",
  "weapon", "weapons", "blood", "war", "unfaithful", "slave", "slavery", "religion", "god", "politics", "hitler", "nazi", "cancer"];
const DENY_RE = new RegExp(`\\b(${DENY_WORDS.map((w) => w.replace(/ /g, "\\s+")).join("|")})\\b`, "i");
export const NOT_CHECKED_LABEL = "Fun fact (just for fun, not checked)";

/** The strict fact filter (same in grown-up mode). */
export function checkFact(f: unknown): string | null {
  const o = f as { text?: unknown; language?: unknown };
  if (typeof o?.text !== "string") return null;
  const t = o.text.trim();
  if (o.language !== undefined && o.language !== "en") return null;
  if (t.length < 20 || t.length > 220) return null;
  if (/https?:\/\//i.test(t)) return null;
  if ((t.match(/"/g) ?? []).length % 2 !== 0 || t.includes("`")) return null;
  if (/[,;:]$/.test(t)) return null;
  if (DENY_RE.test(t)) return null;
  return t;
}
export async function getFact(): Promise<Fact> {
  for (let i = 0; i < 2; i++) {
    const t = checkFact(await fetchJson("https://uselessfacts.jsph.pl/api/v2/facts/random?language=en"));
    if (t) return { text: t, label: NOT_CHECKED_LABEL, source: "api" };
  }
  const f = pickFresh(backup.facts, "facts");
  return { text: f.text, label: "Fun fact", sourceUrl: f.sourceUrl, source: "backup" };
}
