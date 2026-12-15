/**
 * Example 2: validate a wave plan before starting any expert.
 *
 * Rules (from team-orchestration and the Claude Code subagent docs):
 * - every step's agent exists in .claude/agents and is not the orchestrator itself
 * - no two steps in the same wave touch the same file (parallel experts must not collide)
 * - every dependency finished in an EARLIER wave (same-wave deps would break parallelism)
 * - anything touching headers, config, functions or the console gets a security-engineer review
 * - the last wave includes qa-engineer
 *
 * Runs on 01-wave-plan.json (must pass) and on two broken plans (must fail).
 * Run: node knowledge/orchestrator/examples/02-check-wave-plan.ts
 */
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";

type Step = { id: string; agent: string; task: string; files: string[]; dependsOn: string[] };
type Plan = { goal: string; waves: { name: string; steps: Step[] }[] };

const repo = new URL("../../../", import.meta.url);
const agents = new Set(readdirSync(new URL(".claude/agents/", repo)).map((f) => f.replace(/\.md$/, "")));
const SENSITIVE = /^(netlify\/|netlify\.toml$|public\/_headers$|_headers$|src\/agents-console\/|src\/sw\.ts$)/;

export function checkPlan(plan: Plan): string[] {
  const p: string[] = [];
  const done = new Set<string>();
  let touchedSensitive = false;
  let securityReviewed = false;
  for (const wave of plan.waves) {
    const owners = new Map<string, string>();
    for (const s of wave.steps) {
      if (!agents.has(s.agent)) p.push(`${s.id}: unknown agent ${s.agent}`);
      if (s.agent === "orchestrator") p.push(`${s.id}: the orchestrator routes work; it doesn't take steps`);
      for (const f of s.files) {
        if (owners.has(f)) p.push(`${wave.name}: ${s.id} and ${owners.get(f)} both edit ${f}`);
        owners.set(f, s.id);
        if (SENSITIVE.test(f)) touchedSensitive = true;
      }
      for (const d of s.dependsOn) if (!done.has(d)) p.push(`${s.id}: depends on ${d}, which is not finished in an earlier wave`);
      if (s.agent === "security-engineer") securityReviewed = true;
    }
    for (const s of wave.steps) done.add(s.id);
  }
  if (touchedSensitive && !securityReviewed) p.push("sensitive files changed but no security-engineer review step");
  if (!plan.waves.at(-1)?.steps.some((s) => s.agent === "qa-engineer")) p.push("last wave must include qa-engineer");
  return p;
}

const plan: Plan = JSON.parse(readFileSync(new URL("./01-wave-plan.json", import.meta.url), "utf8"));
assert.deepEqual(checkPlan(plan), [], checkPlan(plan).join("\n"));

// Broken plan 1: two experts edit the same file in one wave, plus a same-wave dependency.
const clash: Plan = structuredClone(plan);
clash.waves[1].steps[3].files.push("src/app/main.ts");
clash.waves[1].steps[0].dependsOn.push("advice");
const clashProblems = checkPlan(clash);
assert.ok(clashProblems.some((x) => x.includes("both edit src/app/main.ts")));
assert.ok(clashProblems.some((x) => x.includes("depends on advice")));

// Broken plan 2: no security review although netlify.toml changes.
const noReview: Plan = structuredClone(plan);
noReview.waves[3].steps = noReview.waves[3].steps.filter((s) => s.agent !== "security-engineer");
assert.ok(checkPlan(noReview).some((x) => x.includes("no security-engineer review")));

const parallel = plan.waves.map((w) => `${w.steps.length} in parallel`).join(" → ");
console.log(`plan OK: ${plan.waves.length} waves (${parallel}); broken plans rejected`);
console.log("02-check-wave-plan: all checks passed");
