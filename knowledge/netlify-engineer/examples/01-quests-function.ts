/**
 * Example 1: the /api/quests Netlify Function in the modern syntax, run locally.
 *
 * What good looks like:
 * - `export default async (req: Request, context: Context) => Response` + `export const config`
 * - config.path and config.rateLimit live IN the function (rate limits can't go in netlify.toml)
 * - one upstream call, cached in Blobs; last good copy or bundled backup on failure
 * - the function sets its OWN cache headers (Netlify custom headers don't apply to functions)
 *
 * In production `getStore` comes from "@netlify/blobs" and `Config`/`Context` from
 * "@netlify/functions". Here a tiny in-memory store with the same `get`/`setJSON`
 * shape and a fake upstream let the example run with plain Node.
 *
 * Run: node knowledge/netlify-engineer/examples/01-quests-function.ts
 */
import assert from "node:assert/strict";

type Store = { get(key: string, opts: { type: "json" }): Promise<unknown | null>; setJSON(key: string, value: unknown): Promise<unknown> };
type Ctx = { ip: string };
type Deps = { getStore: (name: string) => Store; upstream: () => Promise<Response>; now: () => number };

const BACKUP = [{ key: "b-001", text: "Drink a full glass of water" }, { key: "b-002", text: "Text someone a compliment" }];
const DAY = 24 * 60 * 60 * 1000;

export const config = {
  path: "/api/quests",
  method: "GET",
  rateLimit: { windowLimit: 60, windowSize: 60, aggregateBy: ["ip", "domain"] },
};

export function makeHandler(deps: Deps) {
  return async (_req: Request, _context: Ctx): Promise<Response> => {
    const store = deps.getStore("quests");
    const cached = (await store.get("catalogue", { type: "json" })) as { savedAt: number; quests: unknown[] } | null;
    let quests = cached && deps.now() - cached.savedAt < DAY ? cached.quests : null;
    let source = quests ? "blobs" : "upstream";
    if (!quests) {
      try {
        const res = await deps.upstream();
        const raw = res.ok ? await res.json() : null;
        const fresh = Array.isArray(raw)
          ? raw.filter((a) => a?.duration === "minutes" && a.participants === 1 && a.kidFriendly && a.price <= 0.1)
              .map((a) => ({ key: String(a.key), text: String(a.activity) }))
          : [];
        if (fresh.length >= 2) {
          quests = fresh;
          await store.setJSON("catalogue", { savedAt: deps.now(), quests });
        }
      } catch { /* fall through */ }
    }
    if (!quests) { quests = cached?.quests ?? BACKUP; source = cached ? "stale-blobs" : "backup"; }
    return new Response(JSON.stringify({ quests, source }), {
      headers: {
        "content-type": "application/json; charset=utf-8",
        "cache-control": "public, max-age=3600",
        "netlify-cdn-cache-control": "public, s-maxage=86400, stale-while-revalidate=604800",
        "x-content-type-options": "nosniff",
      },
    });
  };
}

// ---- local run ----
const mem = new Map<string, unknown>();
const store: Store = { async get(k) { return mem.get(k) ?? null; }, async setJSON(k, v) { mem.set(k, structuredClone(v)); return { modified: true }; } };
let upstreamCalls = 0;
let upstreamOk = true;
let clock = 1_000_000;
const activities = [
  { activity: "Meditate for five minutes", duration: "minutes", participants: 1, kidFriendly: true, price: 0, key: "1" },
  { activity: "Organize a cluttered drawer", duration: "minutes", participants: 1, kidFriendly: true, price: 0, key: "2" },
  { activity: "Have a bonfire with your close friends", duration: "hours", participants: 4, kidFriendly: true, price: 0.1, key: "3" },
];
const handler = makeHandler({
  getStore: () => store,
  upstream: async () => { upstreamCalls++; if (!upstreamOk) throw new Error("down"); return Response.json(activities); },
  now: () => clock,
});
const get = async () => (await handler(new Request("https://x.netlify.app/api/quests"), { ip: "1.2.3.4" }));

let r = await get();
let body = await r.json();
assert.equal(body.source, "upstream");
assert.equal(body.quests.length, 2, "only quick, solo, kid-friendly, free activities");
assert.match(r.headers.get("netlify-cdn-cache-control")!, /s-maxage=86400/);
for (let i = 0; i < 50; i++) await get();
assert.equal(upstreamCalls, 1, "51 requests, ONE upstream call (Bored allows 100 / 15 min per IP)");

clock += DAY + 1; upstreamOk = false;
body = await (await get()).json();
assert.equal(body.source, "stale-blobs", "upstream down → last good copy");
mem.clear();
body = await (await get()).json();
assert.equal(body.source, "backup", "nothing cached and upstream down → bundled backup");
assert.equal(config.rateLimit.windowSize <= 180, true, "Netlify max window is 180 s");
console.log("01-quests-function: all checks passed");
