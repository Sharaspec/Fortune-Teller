/**
 * Example 2: a small secret scanner (OWASP: detect secrets before commit, use more than one tool).
 *
 * - Patterns need realistic lengths, so docs that merely MENTION a prefix such as
 *   "sk-ant-" do not trigger false alarms.
 * - Test fixtures build fake secrets at runtime, so this file never contains one.
 * - With no arguments it scans the repository's tracked files and must find nothing.
 *
 * Run: node knowledge/security-engineer/examples/02-secret-scan.ts
 */
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";

const PATTERNS: [string, RegExp][] = [
  ["Anthropic API key", /sk-ant-[A-Za-z0-9_-]{20,}/],
  ["GitHub fine-grained PAT", /github_pat_[A-Za-z0-9_]{22,}/],
  ["GitHub classic token", /\bgh[pousr]_[A-Za-z0-9]{36,}\b/],
  ["Supabase secret key", /sb_secret_[A-Za-z0-9_-]{20,}/],
  ["Private key block", /-----BEGIN [A-Z ]*PRIVATE KEY-----/],
];

export function scanText(text: string): string[] {
  return PATTERNS.filter(([, re]) => re.test(text)).map(([name]) => name);
}

// Fixtures assembled at runtime (never stored as one literal).
const fake = (prefix: string, n: number) => prefix + "A1b2C3d4E5".repeat(Math.ceil(n / 10)).slice(0, n);
assert.deepEqual(scanText(`key=${fake("sk-" + "ant-", 40)}`), ["Anthropic API key"]);
assert.deepEqual(scanText(`token: ${fake("github" + "_pat_", 60)}`), ["GitHub fine-grained PAT"]);
assert.deepEqual(scanText(`x ${fake("gh" + "p_", 36)} y`), ["GitHub classic token"]);
assert.deepEqual(scanText("-----BEGIN " + "RSA PRIVATE KEY-----"), ["Private key block"]);
// Mentions of prefixes in docs are fine:
assert.deepEqual(scanText("Scan for `sk-ant-`, `ghp_`, `github_pat_` and `sb_secret_` prefixes."), []);

// Scan every tracked file in the repo.
const root = execFileSync("git", ["rev-parse", "--show-toplevel"], { encoding: "utf8" }).trim();
const files = execFileSync("git", ["ls-files", "-z"], { cwd: root, encoding: "utf8" }).split("\0").filter(Boolean);
const findings: string[] = [];
for (const f of files) {
  const hits = scanText(readFileSync(`${root}/${f}`, "utf8"));
  if (hits.length) findings.push(`${f}: ${hits.join(", ")}`);
}
assert.deepEqual(findings, [], `secrets found:\n${findings.join("\n")}`);
console.log(`02-secret-scan: ${files.length} tracked files scanned, 0 secrets, all checks passed`);
