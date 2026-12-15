/**
 * Content check (Clover's rules from knowledge/content-writer): lengths, unique ids, no Magic 8 Ball phrases,
 * banned topics, grown-up topics only in grown-up lists, no pressure, minimum list sizes, fact sources.
 *
 * Run: node scripts/check-content.ts
 */
import { readFileSync } from "node:fs";

type Item = { id: string; text: string; mood?: string; minutes?: number; sourceUrl?: string };
const EIGHT_BALL = ["it is certain", "it is decidedly so", "without a doubt", "yes definitely", "you may rely on it", "as i see it, yes",
  "most likely", "outlook good", "signs point to yes", "reply hazy", "ask again later", "better not tell you now", "cannot predict now",
  "concentrate and ask again", "don't count on it", "my reply is no", "my sources say no", "outlook not so good", "very doubtful", "magic 8", "8 ball", "eight ball"];
const ALWAYS_BANNED = /\b(die|dies|died|death|dead|cancer|ill(ness)?|sick|pregnan\w*|lottery|jackpot|win(ning)? money|rich|lawsuit|court|exam|test results?|divorce|break ?up|suicide|kill\w*|drugs?|drunk|alcohol|beer|wine|naked|sex\w*)\b/i;
const DEFAULT_ONLY_BANNED = /\b(crush|date|dating|kiss\w*|romance|flirt\w*|sexy|hangover)\b/i;
const PRESSURE = /\b(you must|or else|don't miss|hurry|last chance|streak)\b/i;
const SUBJECTIVE = /\b(easy|easily|simply|just|quick(ly)?)\b/i;
const ABLEIST = /\b(crazy|insane|lame|dumb|cripple\w*|sanity)\b/i;

export function checkList(name: string, items: Item[], o: { max: number; min: number; grownUp?: boolean; quest?: boolean; globe?: boolean; fact?: boolean }): string[] {
  const p: string[] = [];
  const ids = new Set<string>(); const texts = new Set<string>();
  if (items.length < o.min) p.push(`${name}: ${items.length} items, need at least ${o.min}`);
  for (const it of items) {
    const t = it.text.trim(); const where = `${name}/${it.id}`;
    if (ids.has(it.id)) p.push(`${where}: duplicate id`); ids.add(it.id);
    if (texts.has(t.toLowerCase())) p.push(`${where}: duplicate text`); texts.add(t.toLowerCase());
    if (t.length === 0 || t.length > o.max) p.push(`${where}: length ${t.length} > ${o.max}`);
    if (EIGHT_BALL.some((s) => t.toLowerCase().includes(s))) p.push(`${where}: Magic 8 Ball phrase`);
    if (ALWAYS_BANNED.test(t)) p.push(`${where}: banned topic "${t.match(ALWAYS_BANNED)![0]}"`);
    if (!o.grownUp && DEFAULT_ONLY_BANNED.test(t)) p.push(`${where}: grown-up topic in a default list`);
    if (PRESSURE.test(t)) p.push(`${where}: pressure wording`);
    if (ABLEIST.test(t)) p.push(`${where}: ableist word`);
    if (o.quest) {
      if (SUBJECTIVE.test(t)) p.push(`${where}: subjective word`);
      if (!(typeof it.minutes === "number" && it.minutes >= 1 && it.minutes <= 10)) p.push(`${where}: minutes must be 1–10`);
    }
    if (o.globe && !["yes", "maybe", "notNow"].includes(it.mood ?? "")) p.push(`${where}: bad mood`);
    if (o.fact && !/^https:\/\//.test(it.sourceUrl ?? "")) p.push(`${where}: needs an https sourceUrl`);
  }
  return p;
}

const read = (f: string) => JSON.parse(readFileSync(new URL(`../src/content/${f}.json`, import.meta.url), "utf8"));
export function checkAll(): { problems: string[]; counts: Record<string, number> } {
  const lists: [string, Item[], Parameters<typeof checkList>[2]][] = [
    ["globe-answers", read("globe-answers"), { max: 70, min: 60, globe: true }],
    ["globe-answers-grownup", read("globe-answers-grownup"), { max: 80, min: 10, globe: true, grownUp: true }],
    ["fortunes", read("fortunes"), { max: 90, min: 60 }],
    ["fortunes-grownup", read("fortunes-grownup"), { max: 90, min: 10, grownUp: true }],
    ["quests-backup", read("quests-backup"), { max: 60, min: 40, quest: true }],
    ["advice-backup", read("advice-backup"), { max: 90, min: 20 }],
    ["tips", read("tips"), { max: 70, min: 28 }],
    ["facts-backup", read("facts-backup").facts, { max: 120, min: 15, fact: true }],
  ];
  const problems = lists.flatMap(([n, items, o]) => checkList(n, items, o));
  return { problems, counts: Object.fromEntries(lists.map(([n, items]) => [n, items.length])) };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const { problems, counts } = checkAll();
  if (problems.length) { console.error(problems.join("\n")); process.exit(1); }
  console.log("content check passed:", Object.entries(counts).map(([k, v]) => `${k} ${v}`).join(", "));
}
