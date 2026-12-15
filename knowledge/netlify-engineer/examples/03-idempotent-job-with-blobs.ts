/**
 * Example 3: an idempotent background job using Netlify Blobs compare-and-set.
 *
 * Netlify retries a failed background function after 1 and 2 minutes, and a user
 * can double-click. Both must NOT run the job twice. The fix (Blobs docs):
 *   read with consistency "strong" → write with { onlyIfMatch: etag } → if
 *   `modified` is false, someone else already claimed it, so exit.
 *
 * `FakeStore` implements the documented semantics of `getWithMetadata` + `setJSON`
 * with `onlyIfMatch` / `onlyIfNew` (returns { modified, etag }) so this runs locally.
 *
 * Run: node knowledge/netlify-engineer/examples/03-idempotent-job-with-blobs.ts
 */
import assert from "node:assert/strict";

type Entry = { data: unknown; etag: string };
class FakeStore {
  private m = new Map<string, Entry>();
  private n = 0;
  async getWithMetadata(key: string, _o?: { type: "json"; consistency?: "strong" }) {
    const e = this.m.get(key);
    return e ? { data: structuredClone(e.data), etag: e.etag, metadata: {} } : null;
  }
  async setJSON(key: string, value: unknown, o: { onlyIfMatch?: string; onlyIfNew?: boolean } = {}) {
    const cur = this.m.get(key);
    if (o.onlyIfNew && cur) return { modified: false };
    if (o.onlyIfMatch && cur?.etag !== o.onlyIfMatch) return { modified: false };
    const etag = `"e${++this.n}"`;
    this.m.set(key, { data: structuredClone(value), etag });
    return { modified: true, etag };
  }
}

type Job = { status: "queued" | "running" | "done" | "failed"; steps: string[] };
const jobs = new FakeStore();
let workDone = 0;

/** Body of the background function (config.background = true). Returns what happened. */
export async function runJob(jobId: string): Promise<"ran" | "skipped" | "missing"> {
  const cur = await jobs.getWithMetadata(jobId, { type: "json", consistency: "strong" });
  if (!cur) return "missing";
  const job = cur.data as Job;
  if (job.status !== "queued") return "skipped";                // retry after success/failure
  const claim = await jobs.setJSON(jobId, { ...job, status: "running" }, { onlyIfMatch: cur.etag });
  if (!claim.modified) return "skipped";                          // lost the race
  workDone++;                                                     // ... the long Claude work goes here ...
  await jobs.setJSON(jobId, { status: "done", steps: [...job.steps, "proposed change"] });
  return "ran";
}

// Create the job once (onlyIfNew stops a duplicate create).
assert.equal((await jobs.setJSON("job_1", { status: "queued", steps: [] }, { onlyIfNew: true })).modified, true);
assert.equal((await jobs.setJSON("job_1", { status: "queued", steps: [] }, { onlyIfNew: true })).modified, false);

// Three invocations at once (double click + platform retry): exactly one runs.
const results = await Promise.all([runJob("job_1"), runJob("job_1"), runJob("job_1")]);
assert.equal(results.filter((r) => r === "ran").length, 1, `results: ${results}`);
assert.equal(workDone, 1);
// A retry a minute later sees "done" and skips.
assert.equal(await runJob("job_1"), "skipped");
assert.equal(((await jobs.getWithMetadata("job_1"))!.data as Job).status, "done");
console.log(`03-idempotent-job-with-blobs: ${results.join(", ")} → all checks passed`);
