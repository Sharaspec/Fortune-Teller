/**
 * Example 1: fetch with a 4 s timeout, shape validation and silent fallback,
 * used for Stardust Globe advice (Advice Slip API).
 *
 * Shows: AbortController timeout, cache "no-store", parsing BOTH `id` and `slip_id`,
 * treating the HTTP-200 `message` error object as a failure, and falling back to a
 * backup list so the user never sees an error.
 *
 * Runs LIVE against api.adviceslip.com, plus offline checks with a fake fetch.
 * Run: node knowledge/free-api-integrator/examples/01-advice-with-timeout-and-fallback.ts
 */
import assert from "node:assert/strict";

type Advice = { id: number; text: string; source: "api" | "backup" };
type FetchLike = (url: string, init?: RequestInit) => Promise<Response>;

const BACKUP = [
  "Drink a glass of water before you decide.",
  "Pick the smallest next step and take it.",
  "Tell someone one thing you appreciate about them.",
];

export async function fetchJson(url: string, ms = 4000, f: FetchLike = fetch): Promise<unknown | null> {
  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), ms);
  try {
    const res = await f(url, { signal: ctl.signal, cache: "no-store", headers: { Accept: "application/json" } });
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null; // network error, abort (timeout) or bad JSON
  } finally {
    clearTimeout(timer);
  }
}

export function parseSlip(data: unknown): { id: number; text: string } | null {
  const slip = (data as { slip?: { id?: unknown; slip_id?: unknown; advice?: unknown } })?.slip;
  if (!slip || typeof slip.advice !== "string" || slip.advice.trim() === "") return null;
  const id = Number(slip.id ?? slip.slip_id); // live API uses `id`; docs say `slip_id`
  return Number.isFinite(id) ? { id, text: slip.advice.trim() } : null;
}

export async function getAdvice(lastText: string | null, f: FetchLike = fetch, pick = Math.random): Promise<Advice> {
  const slip = parseSlip(await fetchJson("https://api.adviceslip.com/advice", 4000, f));
  // Same text as last time = the 2-second server cache; don't wait, use a backup.
  if (slip && slip.text !== lastText) return { ...slip, source: "api" };
  return { id: -1, text: BACKUP[Math.floor(pick() * BACKUP.length)], source: "backup" };
}

// ---- offline checks with fake fetches ----
const json = (body: unknown, status = 200) => async () => new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json" } });
assert.deepEqual(parseSlip({ slip: { id: 95, advice: "Smile." } }), { id: 95, text: "Smile." });
assert.deepEqual(parseSlip({ slip: { slip_id: "2", advice: "Smile." } }), { id: 2, text: "Smile." });
assert.equal(parseSlip({ message: { type: "error", text: "Advice slip not found." } }), null, "HTTP 200 error body is a failure");
assert.equal((await getAdvice(null, json({ message: { type: "error", text: "x" } }))).source, "backup");
assert.equal((await getAdvice(null, json({}, 500))).source, "backup");
assert.equal((await getAdvice("Same.", json({ slip: { id: 1, advice: "Same." } }))).source, "backup", "repeat within 2 s → backup");
const hang: FetchLike = (_u, init) => new Promise((_, reject) => init?.signal?.addEventListener("abort", () => reject(new Error("aborted"))));
const t0 = Date.now();
assert.equal(await fetchJson("https://example.invalid", 300, hang), null, "timeout returns null");
assert.ok(Date.now() - t0 < 1500, "timeout fired");

// ---- live call ----
const live = await getAdvice(null);
console.log(`live advice (${live.source}): "${live.text}"`);
assert.ok(live.text.length > 0);
console.log("01-advice-with-timeout-and-fallback: all checks passed");
