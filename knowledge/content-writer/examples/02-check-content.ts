/**
 * Example 2: an automatic check for content lists, applying the rules in this folder:
 * lengths, unique ids, moods, minutes, no Magic 8 Ball phrases, no banned topics
 * (stricter for default lists than for grown-up lists), no pressure words, no
 * subjective "easy/simply/just" in quests, no ableist words, no emoji-only lines.
 *
 * It checks 01-sample-content.json (must pass) and a list of known-bad lines
 * (each must fail), so we know the checker really catches problems.
 *
 * Run: node knowledge/content-writer/examples/02-check-content.ts
 */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

type Item = { id: string; text: string; mood?: string; minutes?: number };

const EIGHT_BALL = ["it is certain", "it is decidedly so", "without a doubt", "yes definitely", "you may rely on it", "as i see it, yes",
  "most likely", "outlook good", "signs point to yes", "reply hazy", "ask again later", "better not tell you now", "cannot predict now",
  "concentrate and ask again", "don't count on it", "my reply is no", "my sources say no", "outlook not so good", "very doubtful"];
const ALWAYS_BANNED = /\b(die|dies|died|death|dead|cancer|ill(ness)?|sick|pregnan\w*|lottery|jackpot|win(ning)? money|rich|lawsuit|court|exam|test results?|divorce|break ?up|suicide|kill\w*|drugs?|drunk|alcohol|beer|wine|naked|sex\w*)\b/i;
const DEFAULT_ONLY_BANNED = /\b(crush|date|dating|kiss\w*|romance|flirt\w*|sexy|hangover)\b/i;
const PRESSURE = /\b(you must|or else|don't miss|hurry|last chance|streak)\b/i;
const SUBJECTIVE = /\b(easy|easily|simply|just|quick(ly)?)\b/i;
const ABLEIST = /\b(crazy|insane|lame|dumb|cripple\w*|sanity)\b/i;
const EMOJI_ONLY = /^[\p{Extended_Pictographic}\s]+$/u;

export function checkList(name: string, items: Item[], opts: { max: number; grownUp?: boolean; quest?: boolean; globe?: boolean }): string[] {
  const p: string[] = [];
  const ids = new Set<string>();
  for (const it of items) {
    const t = it.text.trim();
    const where = `${name}/${it.id}`;
    if (ids.has(it.id)) p.push(`${where}: duplicate id`); ids.add(it.id);
    if (t.length === 0 || t.length > opts.max) p.push(`${where}: length ${t.length} > ${opts.max}`);
    if (EIGHT_BALL.some((s) => t.toLowerCase().includes(s))) p.push(`${where}: Magic 8 Ball phrase`);
    if (ALWAYS_BANNED.test(t)) p.push(`${where}: banned topic "${t.match(ALWAYS_BANNED)![0]}"`);
    if (!opts.grownUp && DEFAULT_ONLY_BANNED.test(t)) p.push(`${where}: grown-up topic in a default list`);
    if (PRESSURE.test(t)) p.push(`${where}: pressure wording`);
    if (ABLEIST.test(t)) p.push(`${where}: ableist word`);
    if (EMOJI_ONLY.test(t)) p.push(`${where}: emoji-only line`);
    if (opts.quest) {
      if (SUBJECTIVE.test(t)) p.push(`${where}: subjective word (say the time instead)`);
      if (!(typeof it.minutes === "number" && it.minutes >= 1 && it.minutes <= 10)) p.push(`${where}: minutes must be 1–10`);
    }
    if (opts.globe && !["yes", "maybe", "notNow"].includes(it.mood ?? "")) p.push(`${where}: bad mood`);
  }
  return p;
}

const data = JSON.parse(readFileSync(new URL("./01-sample-content.json", import.meta.url), "utf8"));
const problems = [
  ...checkList("globeAnswers", data.globeAnswers, { max: 60, globe: true }),
  ...checkList("fortunes", data.fortunes, { max: 120 }),
  ...checkList("quests", data.quests, { max: 80, quest: true }),
  ...checkList("grownUpFortunes", data.grownUpFortunes, { max: 120, grownUp: true }),
];
assert.deepEqual(problems, [], problems.join("\n"));
const moods = new Set(data.globeAnswers.map((a: Item) => a.mood));
assert.equal(moods.size, 3, "all three moods present");

// Known-bad lines must each be caught.
const bad: [Item, Parameters<typeof checkList>[2]][] = [
  [{ id: "b1", text: "Signs point to yes." }, { max: 60 }],
  [{ id: "b2", text: "You will win the lottery this week!" }, { max: 120 }],
  [{ id: "b3", text: "Someone has a crush on you." }, { max: 120 }],          // fine in grown-up, not in default
  [{ id: "b4", text: "Don't miss today or you'll lose your streak!" }, { max: 120 }],
  [{ id: "b5", text: "Simply clean your whole garage", minutes: 5 }, { max: 80, quest: true }],
  [{ id: "b6", text: "This is crazy good luck." }, { max: 120 }],
  [{ id: "b7", text: "✨🍀✨" }, { max: 120 }],
  [{ id: "b8", text: "Read a whole novel", minutes: 240 }, { max: 80, quest: true }],
];
for (const [item, opts] of bad) assert.ok(checkList("bad", [item], opts).length > 0, `should reject: ${item.text}`);
assert.deepEqual(checkList("grown", [{ id: "g", text: "Someone has a crush on you." }], { max: 120, grownUp: true }), [], "allowed in grown-up list");

console.log(`checked ${data.globeAnswers.length + data.fortunes.length + data.quests.length + data.grownUpFortunes.length} lines; ${bad.length} known-bad lines all rejected`);
console.log("02-check-content: all checks passed");
