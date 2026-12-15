/**
 * Example 3: validate the whole team against the Claude Code docs and our roster.
 *
 * Checks every .claude/agents/*.md and .claude/skills/*\/SKILL.md:
 * - frontmatter starts on line 1 and parses (simple YAML subset we use)
 * - agent names unique and equal to the roster's names (14 since the third round)
 * - required fields: name, description, tools, model, effort, color, personality, skills
 * - only `orchestrator` has the Agent tool
 * - every `skills:` entry exists as a folder; ≤ 32 per agent; every skill used
 * - no preloaded skill sets disable-model-invocation
 * - descriptions: skills ≤ 1,536 chars; total agent descriptions far under the 15k-token warning
 * - each agent's skills equal its row in docs/expert-roster.md ("Skills by agent")
 * - each agent has "Before you answer", "Handoffs"/routing and "In the Agent Console" sections
 * - each agent has knowledge/<agent>/docs and examples with at least 2 files each
 * - brains: model is opus/sonnet/haiku; opus only for the five hard-reasoning agents; a unique first
 *   name in `personality: "<Name> - …"`, a "Who you are" section naming it, and a matching row in docs/agent-brains.md
 *
 * Run: node knowledge/agent-builder/examples/03-validate-team.ts
 */
import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";

const root = new URL("../../../", import.meta.url);
const read = (p: string) => readFileSync(new URL(p, root), "utf8");

/** Parse the simple frontmatter we use: `key: value`, quoted strings, and `key:` + `  - item` lists. */
export function frontmatter(text: string): Record<string, string | string[]> {
  assert.ok(text.startsWith("---\n"), "frontmatter must start on line 1");
  const end = text.indexOf("\n---", 4);
  const out: Record<string, string | string[]> = {};
  let listKey: string | null = null;
  for (const line of text.slice(4, end).split("\n")) {
    const item = line.match(/^\s+-\s+(.*)$/);
    if (item && listKey) { (out[listKey] as string[]).push(item[1].trim()); continue; }
    const kv = line.match(/^([A-Za-z][\w-]*):\s*(.*)$/);
    if (!kv) continue;
    const [, k, v] = kv;
    if (v === "") { out[k] = []; listKey = k; continue; }
    listKey = null;
    out[k] = v.startsWith('"') ? JSON.parse(v) : v;
  }
  return out;
}

const problems: string[] = [];
const roster = read("docs/expert-roster.md").split("## 3.")[1].split("## 4.")[0];
const wantById: Record<string, string[]> = {};
for (const line of roster.split("\n")) {
  const m = line.match(/^\| `([^`]+)`[^|]*\| ([^|]+) \|/);
  if (m) wantById[m[1]] = m[2].split("·").map((s) => s.trim());
}
// map S-ids → skill names using the roster's "<br>`name`" cells
const idToName: Record<string, string> = {};
for (const m of read("docs/expert-roster.md").matchAll(/^\| (S\d+) \| [^|`]*<br>`([^`]+)`/gm)) idToName[m[1]] = m[2];

const skillDirs = readdirSync(new URL(".claude/skills/", root)).filter((d) => existsSync(new URL(`.claude/skills/${d}/SKILL.md`, root)));
const skills: Record<string, Record<string, string | string[]>> = {};
for (const d of skillDirs) {
  const fm = frontmatter(read(`.claude/skills/${d}/SKILL.md`));
  skills[d] = fm;
  if (fm.name !== d) problems.push(`skill ${d}: name ${fm.name} ≠ folder`);
  if (String(fm.description ?? "").length > 1536) problems.push(`skill ${d}: description over 1,536 chars`);
}

const agentFiles = readdirSync(new URL(".claude/agents/", root)).filter((f) => f.endsWith(".md"));
const used = new Set<string>();
let descChars = 0;
const OPUS = new Set(["orchestrator", "software-architect", "security-engineer", "agent-console-engineer", "supabase-auth-engineer"]);
const brainsDoc = read("docs/agent-brains.md");
const names = new Map<string, string>();
for (const f of agentFiles) {
  const text = read(`.claude/agents/${f}`);
  const fm = frontmatter(text);
  const name = String(fm.name);
  for (const k of ["name", "description", "tools", "model", "effort", "color", "personality", "skills"]) if (!(k in fm)) problems.push(`${name}: missing ${k}`);
  if (`${name}.md` !== f) problems.push(`${f}: file name ≠ name ${name}`);
  descChars += String(fm.description).length;
  const hasAgent = /\bAgent\b/.test(String(fm.tools));
  if (hasAgent !== (name === "orchestrator")) problems.push(`${name}: only the orchestrator may have the Agent tool`);
  const sk = fm.skills as string[];
  if (sk.length > 32) problems.push(`${name}: more than 32 skills`);
  for (const s of sk) {
    used.add(s);
    if (!skills[s]) problems.push(`${name}: skill ${s} does not exist`);
    else if (String(skills[s]["disable-model-invocation"]) === "true") problems.push(`${name}: preloads ${s}, which disables model invocation`);
  }
  const want = (wantById[name] ?? []).map((id) => idToName[id]).sort();
  if (want.join() !== [...sk].sort().join()) problems.push(`${name}: skills differ from the roster`);
  if (!text.includes("## Before you answer")) problems.push(`${name}: missing "Before you answer"`);
  if (!/## (Handoffs|How you run the team)/.test(text)) problems.push(`${name}: missing handoff/routing section`);
  if (!text.includes("## In the Agent Console")) problems.push(`${name}: missing "In the Agent Console"`);
  const model = String(fm.model);
  if (!["opus", "sonnet", "haiku"].includes(model)) problems.push(`${name}: model ${model} is not opus/sonnet/haiku`);
  if ((model === "opus") !== OPUS.has(name)) problems.push(`${name}: opus is only for ${[...OPUS].join(", ")}`);
  const first = String(fm.personality).match(/^([A-Z][a-z]+) - \S/)?.[1];
  if (!first) problems.push(`${name}: personality must start with "<First name> - "`);
  else {
    if (names.has(first)) problems.push(`${name}: name ${first} already used by ${names.get(first)}`);
    names.set(first, name);
    if (!text.includes(`## Who you are\nYour name is **${first}**`)) problems.push(`${name}: "Who you are" must name ${first}`);
    if (!brainsDoc.includes(`| \`${name}\` | **${first}** | \`${model}\``)) problems.push(`${name}: docs/agent-brains.md row does not match (${first}, ${model})`);
  }
  for (const sub of ["docs", "examples"]) {
    const dir = new URL(`knowledge/${name}/${sub}/`, root);
    const n = existsSync(dir) ? readdirSync(dir).filter((x) => !x.startsWith(".")).length : 0;
    if (n < 2) problems.push(`${name}: knowledge/${name}/${sub} has ${n} files (need ≥ 2)`);
  }
}
if (names.get("Sable") !== "ui-designer-apple-liquid-glass" || names.get("Wren") !== "ux-designer-apple-hig") problems.push("designers must stay Sable (UI) and Wren (UX)");
if (agentFiles.length !== Object.keys(wantById).length) problems.push(`agents: ${agentFiles.length} files vs ${Object.keys(wantById).length} in the roster`);
for (const s of skillDirs) if (!used.has(s)) problems.push(`skill ${s} is not used by any agent`);
const approxTokens = Math.round(descChars / 4);
if (approxTokens > 15000) problems.push(`agent descriptions ≈ ${approxTokens} tokens (> 15,000 warning)`);

assert.deepEqual(problems, [], problems.join("\n"));
console.log(`names: ${[...names.keys()].join(", ")}`);
console.log(`${agentFiles.length} agents, ${skillDirs.length} skills; descriptions ≈ ${approxTokens} tokens (limit 15,000)`);
console.log("03-validate-team: all checks passed");
