/**
 * Example 1: the Agent Console path allow-list, tested with OWASP path traversal variants.
 *
 * Rules (docs/05-agent-console.md §5.4, OWASP "accept known good, do not sanitize"):
 * - reject anything that is not a plain relative POSIX path BEFORE matching
 * - deny always wins over allow
 * - unknown paths are rejected
 *
 * Run: node knowledge/security-engineer/examples/01-path-allowlist.ts
 */
import assert from "node:assert/strict";

const ALLOW: RegExp[] = [
  /^src\/content\/[a-z0-9\-/]+\.json$/,
  /^src\/[a-z0-9\-/.]+\.(ts|css|html)$/,
  /^public\/icons\/[a-z0-9\-/]+\.svg$/,
  /^docs\/[a-z0-9\-/.]+\.md$/,
  /^tests\/[a-z0-9\-/.]+\.(ts|json)$/,
];
const DENY: RegExp[] = [
  /^netlify\//, /^netlify\.toml$/, /(^|\/)_headers$/, /(^|\/)_redirects$/,
  /^\.github\//, /^\.claude\//, /^scripts\//, /^src\/agents-console\//,
  /(^|\/)package(-lock)?\.json$/, /(^|\/)(pnpm-lock\.yaml|yarn\.lock|\.npmrc)$/,
  /(^|\/)vite\.config\./, /(^|\/)tsconfig[^/]*\.json$/,
  /(^|\/)\.env/, /\.(pem|key)$/,
];

export type Verdict = { ok: true } | { ok: false; reason: string };

export function checkPath(raw: unknown, mode: "read" | "write"): Verdict {
  if (typeof raw !== "string" || raw.length === 0 || raw.length > 200) return { ok: false, reason: "not a short string" };
  // Reject (never "clean") anything suspicious. OWASP: "only accepting known good – do not sanitize".
  if (/[%\\\u0000-\u001f\u007f]/.test(raw)) return { ok: false, reason: "encoded, backslash or control character" };
  if (raw.startsWith("/") || /^[a-zA-Z]:/.test(raw)) return { ok: false, reason: "absolute path" };
  const parts = raw.split("/");
  if (parts.some((p) => p === "" || p === "." || p === ".." || p.endsWith("."))) return { ok: false, reason: "dot or empty segment" };
  const lower = raw.toLowerCase();
  if (DENY.some((d) => d.test(lower))) return { ok: false, reason: "denied path" }; // deny wins, case-insensitive
  if (mode === "read") return { ok: true };
  if (raw !== lower) return { ok: false, reason: "write paths must be lowercase" };
  return ALLOW.some((a) => a.test(raw)) ? { ok: true } : { ok: false, reason: "not on the allow-list" };
}

// --- allowed writes ---
for (const p of ["src/content/fortunes.json", "src/tabs/globe/globe.ts", "src/styles/tokens.css", "docs/ux/globe-flow.md", "public/icons/globe.svg", "tests/unit/filters.test.ts"]) {
  assert.deepEqual(checkPath(p, "write"), { ok: true }, p);
}
// --- OWASP traversal variants and other attacks: all rejected ---
const attacks = [
  "../netlify.toml", "src/../netlify.toml", "src/content/../../.env", "./src/content/a.json",
  "%2e%2e%2fnetlify.toml", "..%2fnetlify.toml", "%2e%2e%5c.env", "%252e%252e%255c.env", "..%c0%afetc/passwd",
  "src\\content\\fortunes.json", "/etc/passwd", "C:/Windows/win.ini", "src//content/a.json",
  "src/content/fortunes.json\u0000.svg", "src/content/fortunes.json.",
  "netlify/functions/agent-chat.mts", "netlify.toml", "Netlify.toml", "public/_headers",
  ".github/workflows/ci.yml", ".claude/agents/orchestrator.md", "package.json", "scripts/build.ts",
  "src/agents-console/approve.ts", "src/.env.local", "tsconfig.json", "vite.config.ts",
  "README.md", "src/content/Fortunes.json", 42, "",
];
for (const a of attacks) {
  const v = checkPath(a, "write");
  assert.equal(v.ok, false, `should reject ${JSON.stringify(a)}`);
}
// reads are wider but still deny secrets and traversal
assert.deepEqual(checkPath("README.md", "read"), { ok: true });
assert.equal(checkPath(".env", "read").ok, false);
assert.equal(checkPath("../../etc/passwd", "read").ok, false);

console.log(`01-path-allowlist: ${attacks.length} attacks rejected, all checks passed`);
