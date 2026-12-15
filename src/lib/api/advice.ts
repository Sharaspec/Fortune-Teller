import { fetchJson } from "./fetch-timeout.ts";
import backup from "../../content/advice-backup.json";
import { pickFresh } from "../random.ts";

export type Advice = { text: string; source: "api" | "backup" };
const BAD = /\b(die|dead|death|kill\w*|drugs?|alcohol|beer|wine|drunk|sex\w*|naked|suicide|weapon\w*|god|religion|politic\w*)\b/i;

/** Advice Slip returns errors as HTTP 200 with a `message` object, and uses `id` (docs say `slip_id`). */
export function parseSlip(data: unknown): string | null {
  const slip = (data as { slip?: { id?: unknown; slip_id?: unknown; advice?: unknown } })?.slip;
  if (!slip || typeof slip.advice !== "string") return null;
  const t = slip.advice.trim();
  if (t.length < 8 || t.length > 160 || BAD.test(t) || /https?:\/\//i.test(t)) return null;
  return t;
}
export async function getAdvice(): Promise<Advice> {
  const text = parseSlip(await fetchJson("https://api.adviceslip.com/advice"));
  if (text) return { text, source: "api" };
  return { text: pickFresh(backup, "advice").text, source: "backup" };
}
