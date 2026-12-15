/**
 * Example 2: the family-friendly fact filter for the Fortune Cookie.
 *
 * Pipeline: shape check → word/topic denylist → blocked ids → (caller retries ≤ 2, then backup).
 * Tested against REAL bad facts sampled from the Useless Facts API on 2026-12-15,
 * then run on a few live facts to show it working.
 *
 * Run: node knowledge/free-api-integrator/examples/02-fact-filter.ts
 */
import assert from "node:assert/strict";

const DENY_WORDS = [
  "sex", "sexual", "missionary position", "naked", "nude", "breast", "penis", "vagina",
  "drug", "drugs", "alcohol", "beer", "wine", "drunk", "poison", "poisonous", "inject", "injected", "intravenously",
  "kill", "killed", "die", "died", "dead", "death", "suicide", "murder", "weapon", "weapons", "blood", "war",
  "unfaithful", "slave", "slavery", "religion", "god", "politics",
];
const DENY_RE = new RegExp(`\\b(${DENY_WORDS.map((w) => w.replace(/ /g, "\\s+")).join("|")})\\b`, "i");
const BLOCKED_IDS = new Set<string>([/* known myths are added here by id after review */]);

type Fact = { id: string; text: string; language: string };
export type FilterResult = { ok: true; label: string } | { ok: false; reason: string };

export function checkFact(f: Fact): FilterResult {
  const t = f.text.trim();
  if (f.language !== "en") return { ok: false, reason: "language" };
  if (t.length < 20 || t.length > 220) return { ok: false, reason: "length" };
  if (/https?:\/\//i.test(t)) return { ok: false, reason: "url" };
  if ((t.match(/"/g) ?? []).length % 2 !== 0 || t.includes("`")) return { ok: false, reason: "broken quotes" };
  if (/[,;:]$/.test(t)) return { ok: false, reason: "truncated sentence" };
  if (DENY_RE.test(t)) return { ok: false, reason: "denylist" };
  if (BLOCKED_IDS.has(f.id)) return { ok: false, reason: "blocked id" };
  return { ok: true, label: "Fun fact (just for fun, not checked)" };
}

// Real samples received from the live API (2026-12-15)
const bad = [
  `"Venus observa" is the technical term for the "missionary position."`,
  "In medieval France, unfaithful wives were made to chase a chicken through town naked.",
  "Nutmeg is extremely poisonous if injected intravenously.",
  "Most Egyptians died by the time they were 30 about 300 years ago,",
  "Months that begin on a Sunday will always have a `Friday the 13th`.",
  "In Disney`s Fantasia, the Sorcerer`s name is \"Yensid\" (Disney backwards.)",
];
const good = [
  "Most American car horns honk in the key of F.",
  "Like fingerprints, everyone's tongue print is different!",
  "Michigan was the first state to have roadside picnic tables.",
];
for (const text of bad) assert.equal(checkFact({ id: "x", text, language: "en" }).ok, false, text);
for (const text of good) assert.equal(checkFact({ id: "x", text, language: "en" }).ok, true, text);
assert.equal(checkFact({ id: "x", text: good[0], language: "de" }).ok, false);

// Live: run the filter on a handful of real facts.
let passed = 0, rejected = 0;
for (let i = 0; i < 8; i++) {
  const res = await fetch("https://uselessfacts.jsph.pl/api/v2/facts/random?language=en", { cache: "no-store", signal: AbortSignal.timeout(4000) })
    .then((r) => (r.ok ? r.json() : null)).catch(() => null);
  if (!res) continue;
  const v = checkFact(res as Fact);
  v.ok ? passed++ : rejected++;
  console.log(`${v.ok ? "PASS  " : "REJECT"} ${v.ok ? "" : `(${v.reason}) `}${(res as Fact).text.slice(0, 90)}`);
}
console.log(`live sample: ${passed} passed, ${rejected} rejected (rejected ones would be retried, then replaced by a checked backup fact)`);
console.log("02-fact-filter: all checks passed");
