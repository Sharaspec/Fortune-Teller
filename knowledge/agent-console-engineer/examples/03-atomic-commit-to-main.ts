/**
 * Example 3: Approve → one atomic commit straight to main with the GitHub Git Data API.
 *
 * Steps (docs.github.com, API version 2026-03-10):
 *   GET  /repos/{o}/{r}/git/ref/heads/main        → head commit SHA (must equal the proposal's base)
 *   GET  /repos/{o}/{r}/git/commits/{sha}         → base tree SHA
 *   POST /repos/{o}/{r}/git/trees                 → new tree (base_tree + changed files)
 *   POST /repos/{o}/{r}/git/commits               → new commit (parents: [base])
 *   PATCH /repos/{o}/{r}/git/refs/heads/main      → { sha, force: false }
 *
 * The example runs against a small local mock of those endpoints, so it needs no
 * token and no network. The mock rejects a non-fast-forward update with 422, the
 * same way GitHub does when force is false and main has moved.
 *
 * Run: node knowledge/agent-console-engineer/examples/03-atomic-commit-to-main.ts
 */
import assert from "node:assert/strict";
import http from "node:http";
import type { AddressInfo } from "node:net";

type Proposal = { id: string; agent: string; title: string; baseSha: string; files: { path: string; content: string }[] };

export async function commitProposalToMain(api: string, token: string, owner: string, repo: string, p: Proposal): Promise<string> {
  const h = {
    Accept: "application/vnd.github+json",
    Authorization: `Bearer ${token}`,
    "X-GitHub-Api-Version": "2026-03-10",
    "Content-Type": "application/json",
  };
  const base = `${api}/repos/${owner}/${repo}/git`;
  const call = async (method: string, path: string, body?: unknown) => {
    const res = await fetch(base + path, { method, headers: h, body: body ? JSON.stringify(body) : undefined });
    const json = await res.json();
    if (!res.ok) throw Object.assign(new Error(`${method} ${path} → ${res.status}`), { status: res.status, json });
    return json;
  };

  const ref = await call("GET", "/ref/heads/main");
  if (ref.object.sha !== p.baseSha) throw Object.assign(new Error("main moved since the proposal was made"), { status: 409 });
  const baseCommit = await call("GET", `/commits/${p.baseSha}`);
  const tree = await call("POST", "/trees", {
    base_tree: baseCommit.tree.sha,
    tree: p.files.map((f) => ({ path: f.path, mode: "100644", type: "blob", content: f.content })),
  });
  const commit = await call("POST", "/commits", {
    message: `agent(${p.agent}): ${p.title}\n\nProposal-Id: ${p.id}`,
    tree: tree.sha,
    parents: [p.baseSha],
  });
  await call("PATCH", "/refs/heads/main", { sha: commit.sha, force: false }); // never force
  return commit.sha;
}

// ---------------- local mock of the GitHub endpoints ----------------
const state = { head: "c0", trees: { c0: "t0" } as Record<string, string>, parents: {} as Record<string, string>, calls: [] as string[], n: 0 };
const server = http.createServer(async (req, res) => {
  let body = "";
  for await (const chunk of req) body += chunk;
  const data = body ? JSON.parse(body) : {};
  const send = (code: number, obj: unknown) => { res.writeHead(code, { "content-type": "application/json" }); res.end(JSON.stringify(obj)); };
  const path = (req.url ?? "").replace("/repos/o/r/git", "");
  state.calls.push(`${req.method} ${path}`);
  assert.equal(req.headers["x-github-api-version"], "2026-03-10");
  assert.equal(req.headers.authorization, "Bearer test-token");
  if (req.method === "GET" && path === "/ref/heads/main") return send(200, { ref: "refs/heads/main", object: { sha: state.head, type: "commit" } });
  if (req.method === "GET" && path.startsWith("/commits/")) return send(200, { sha: path.split("/")[2], tree: { sha: state.trees[path.split("/")[2]] } });
  if (req.method === "POST" && path === "/trees") {
    assert.ok(data.base_tree, "base_tree keeps every other file");
    for (const e of data.tree) assert.ok(!(e.sha !== undefined && e.content !== undefined), "never both sha and content");
    return send(201, { sha: `t${++state.n}` });
  }
  if (req.method === "POST" && path === "/commits") {
    const sha = `c${++state.n}`; state.trees[sha] = data.tree; state.parents[sha] = data.parents[0];
    return send(201, { sha, tree: { sha: data.tree }, parents: [{ sha: data.parents[0] }] });
  }
  if (req.method === "PATCH" && path === "/refs/heads/main") {
    assert.equal(data.force, false);
    if (state.parents[data.sha] !== state.head) return send(422, { message: "Update is not a fast forward" });
    state.head = data.sha;
    return send(200, { ref: "refs/heads/main", object: { sha: state.head } });
  }
  send(404, { message: "Not Found" });
});
await new Promise<void>((r) => server.listen(0, "127.0.0.1", r));
const api = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;

try {
  const proposal: Proposal = {
    id: "prop_42", agent: "content-writer", title: "Add two fortunes", baseSha: "c0",
    files: [
      { path: "src/content/fortunes.json", content: "[]\n" },
      { path: "docs/content-log.md", content: "Added two fortunes.\n" },
    ],
  };
  const sha = await commitProposalToMain(api, "test-token", "o", "r", proposal);
  assert.equal(state.head, sha, "main now points at the new commit");
  assert.deepEqual(state.calls, ["GET /ref/heads/main", "GET /commits/c0", "POST /trees", "POST /commits", "PATCH /refs/heads/main"]);
  assert.equal(state.calls.filter((c) => c.startsWith("POST /commits")).length, 1, "two files, ONE commit");

  // A stale proposal (main moved) is refused before anything is written.
  state.calls = [];
  await assert.rejects(commitProposalToMain(api, "test-token", "o", "r", { ...proposal, id: "prop_43" }), /main moved/);
  assert.deepEqual(state.calls, ["GET /ref/heads/main"]);
  console.log("03-atomic-commit-to-main: all checks passed");
} finally {
  server.close();
}
