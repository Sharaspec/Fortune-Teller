/**
 * Local test host: serves a built folder (default dist-e2e) like Netlify does, runs the real
 * netlify/functions/quests.mts handler at /api/quests, and points it at a mock Bored API whose
 * behaviour tests can switch (ok | 500 | garbage | slow) via POST /__mock/bored?mode=...
 * Run: node tests/e2e/server.ts [dir] [port]
 */
import http from "node:http";
import { readFile, stat } from "node:fs/promises";
import { extname, join, normalize } from "node:path";

const dir = process.argv[2] ?? "dist-e2e";
const port = Number(process.argv[3] ?? 4173);
let boredMode = "ok";
const TYPES: Record<string, string> = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".json": "application/json",
  ".webmanifest": "application/manifest+json", ".svg": "image/svg+xml", ".png": "image/png", ".ico": "image/x-icon", ".txt": "text/plain" };

const sample = Array.from({ length: 24 }, (_, i) => ({ activity: `Mock quest number ${i + 1}`, type: "relaxation", participants: 1, price: 0, duration: "minutes", kidFriendly: true, key: `m${i + 1}` }));
const bored = http.createServer(async (_req, res) => {
  if (boredMode === "500") { res.writeHead(500); return res.end("down"); }
  if (boredMode === "garbage") { res.writeHead(200, { "content-type": "application/json" }); return res.end("{not json"); }
  if (boredMode === "slow") { await new Promise((r) => setTimeout(r, 6000)); }
  res.writeHead(200, { "content-type": "application/json" }); res.end(JSON.stringify(sample));
});
await new Promise<void>((r) => bored.listen(0, "127.0.0.1", r));
process.env.LLD_TEST_MODE = "1";
process.env.BORED_API_URL = `http://127.0.0.1:${(bored.address() as { port: number }).port}/filter`;
const quests = (await import("../../netlify/functions/quests.mts")).default;

const CSP = "default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data: blob:; font-src 'self'; connect-src 'self' https://api.adviceslip.com https://uselessfacts.jsph.pl; manifest-src 'self'; worker-src 'self'; frame-ancestors 'none'; base-uri 'self'; form-action 'self'; object-src 'none'";

http.createServer(async (req, res) => {
  const url = new URL(req.url ?? "/", `http://${req.headers.host}`);
  if (url.pathname === "/__mock/bored" && req.method === "POST") { boredMode = url.searchParams.get("mode") ?? "ok"; res.writeHead(204); return res.end(); }
  if (url.pathname === "/api/quests") {
    const r: Response = await quests(new Request(url));
    res.writeHead(r.status, Object.fromEntries(r.headers)); return res.end(await r.text());
  }
  let path = normalize(decodeURIComponent(url.pathname)).replace(/^(\.\.[/\\])+/, "");
  if (path.endsWith("/")) path += "index.html";
  let file = join(dir, path);
  try { if ((await stat(file)).isDirectory()) file = join(file, "index.html"); } catch { /* 404 below */ }
  try {
    const body = await readFile(file);
    res.writeHead(200, { "content-type": TYPES[extname(file)] ?? "application/octet-stream", "content-security-policy": CSP,
      "cache-control": file.endsWith("sw.js") ? "no-cache" : "no-store", "x-content-type-options": "nosniff" });
    res.end(body);
  } catch { res.writeHead(404, { "content-type": "text/plain" }); res.end("Not found"); }
}).listen(port, "127.0.0.1", () => console.log(`test host on http://127.0.0.1:${port} serving ${dir}`));
