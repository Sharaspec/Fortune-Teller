/**
 * GET /api/quests: the Bored API has no CORS header and allows 100 requests / 15 min per IP, so this
 * function fetches the catalogue about once a day, caches it in Netlify Blobs and at the CDN, and
 * always returns 200 with a list (possibly empty: the app then uses its own backup quests).
 * No secrets, no user data.
 */
import type { Config } from "@netlify/functions";
import { getStore } from "@netlify/blobs";
import { toQuests, type CatalogueQuest } from "./_shared/quests-core.ts";

type Cached = { savedAt: number; quests: CatalogueQuest[] };
const DAY = 24 * 60 * 60 * 1000;
const testMode = () => process.env.LLD_TEST_MODE === "1";
const boredUrl = () => (testMode() && process.env.BORED_API_URL) || "https://bored-api.appbrewery.com/filter?participants=1";

const memory = new Map<string, Cached>();
async function readCache(): Promise<Cached | null> {
  if (testMode()) return memory.get("catalogue") ?? null;
  try { return (await getStore({ name: "quests", consistency: "strong" }).get("catalogue", { type: "json" })) as Cached | null; } catch { return null; }
}
async function writeCache(c: Cached): Promise<void> {
  if (testMode()) { memory.set("catalogue", c); return; }
  try { await getStore("quests").setJSON("catalogue", c); } catch { /* cache is best effort */ }
}

export default async (): Promise<Response> => {
  const cached = await readCache();
  let quests = cached?.quests ?? [];
  if (!cached || Date.now() - cached.savedAt > DAY) {
    try {
      const res = await fetch(boredUrl(), { signal: AbortSignal.timeout(4000), headers: { Accept: "application/json" } });
      const fresh = res.ok ? toQuests(await res.json()) : [];
      if (fresh.length >= 10) { quests = fresh; await writeCache({ savedAt: Date.now(), quests }); }
    } catch { /* keep the last good copy */ }
  }
  return new Response(JSON.stringify({ quests, source: quests.length ? "bored" : "none" }), {
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "public, max-age=3600",
      "netlify-cdn-cache-control": "public, s-maxage=86400, stale-while-revalidate=604800",
    },
  });
};

export const config: Config = {
  path: "/api/quests",
  method: "GET",
  rateLimit: { windowLimit: 60, windowSize: 60, aggregateBy: ["ip", "domain"] },
};
