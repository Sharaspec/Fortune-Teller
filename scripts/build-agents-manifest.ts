/**
 * Build step: reads .claude/agents/*.md and each agent's knowledge folder into
 * netlify/functions/_generated/agents.json, which the console functions bundle.
 * System prompts and knowledge stay server-side; GET /api/agents returns only public fields.
 *
 * Run: node scripts/build-agents-manifest.ts
 */
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const root = new URL("../", import.meta.url).pathname;
const MAX_KNOWLEDGE_CHARS = 40_000;

export function parseFrontmatter(text: string): { fm: Record<string, string | string[]>; body: string } {
  if (!text.startsWith("---\n")) throw new Error("frontmatter must start on line 1");
  const end = text.indexOf("\n---", 4);
  const fm: Record<string, string | string[]> = {};
  let listKey: string | null = null;
  for (const line of text.slice(4, end).split("\n")) {
    const item = line.match(/^\s+-\s+(.*)$/);
    if (item && listKey) { (fm[listKey] as string[]).push(item[1].trim()); continue; }
    const kv = line.match(/^([A-Za-z][\w-]*):\s*(.*)$/);
    if (!kv) continue;
    const [, k, v] = kv;
    if (v === "") { fm[k] = []; listKey = k; continue; }
    listKey = null;
    fm[k] = v.startsWith('"') ? JSON.parse(v) : v;
  }
  return { fm, body: text.slice(end + 4).replace(/^\n+/, "") };
}

function knowledgeText(agent: string): string {
  const dir = join(root, "knowledge", agent);
  if (!existsSync(dir)) return "";
  const files: string[] = [];
  if (existsSync(join(dir, "README.md"))) files.push("README.md");
  for (const sub of ["docs"]) {
    const d = join(dir, sub);
    if (existsSync(d)) for (const f of readdirSync(d).sort()) if (f.endsWith(".md")) files.push(`${sub}/${f}`);
  }
  let out = "";
  for (const f of files) {
    const chunk = `\n\n### knowledge/${agent}/${f}\n\n${readFileSync(join(dir, f), "utf8")}`;
    if (out.length + chunk.length > MAX_KNOWLEDGE_CHARS) { out += `\n\n(Knowledge truncated at ${MAX_KNOWLEDGE_CHARS} characters; ask to read_file the rest.)`; break; }
    out += chunk;
  }
  return out;
}

const agents = readdirSync(join(root, ".claude/agents")).filter((f) => f.endsWith(".md")).sort().map((f) => {
  const { fm, body } = parseFrontmatter(readFileSync(join(root, ".claude/agents", f), "utf8"));
  const personality = String(fm.personality ?? "");
  return {
    id: String(fm.name),
    firstName: personality.split(" - ")[0] || String(fm.name),
    model: String(fm.model ?? "opus"),
    effort: String(fm.effort ?? "medium"),
    personality,
    description: String(fm.description ?? ""),
    knowledgeFolder: `knowledge/${fm.name}/`,
    systemPrompt: body,
    knowledge: knowledgeText(String(fm.name)),
  };
});
mkdirSync(join(root, "netlify/functions/_generated"), { recursive: true });
writeFileSync(join(root, "netlify/functions/_generated/agents.json"), JSON.stringify(agents));
console.log(`build-agents-manifest: ${agents.length} agents → netlify/functions/_generated/agents.json`);
