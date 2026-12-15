/**
 * Post-build secret scan (Free plan: env vars are visible to builds, so check the output).
 * Fails on Anthropic keys, GitHub tokens, Supabase SECRET keys, legacy service_role JWTs and private keys.
 * The Supabase PUBLISHABLE key is public by design and is allowed.
 *
 * Run: node scripts/scan-dist-secrets.ts dist
 */
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

export const PATTERNS: [string, RegExp][] = [
  ["Anthropic API key", /sk-ant-[A-Za-z0-9_-]{20,}/],
  ["GitHub fine-grained PAT", /github_pat_[A-Za-z0-9_]{22,}/],
  ["GitHub classic token", /\bgh[pousr]_[A-Za-z0-9]{36,}\b/],
  ["Supabase secret key", /sb_secret_[A-Za-z0-9_-]{20,}/],
  ["Private key block", /-----BEGIN [A-Z ]*PRIVATE KEY-----/],
];

/** Legacy Supabase keys are JWTs; flag any whose payload says role service_role. */
export function serviceRoleJwts(text: string): number {
  let n = 0;
  for (const m of text.matchAll(/eyJ[A-Za-z0-9_-]{10,}\.(eyJ[A-Za-z0-9_-]{10,})\.[A-Za-z0-9_-]{10,}/g)) {
    try { if (JSON.parse(Buffer.from(m[1], "base64url").toString("utf8")).role === "service_role") n++; } catch { /* not JSON */ }
  }
  return n;
}

export function scanText(text: string): string[] {
  const hits = PATTERNS.filter(([, re]) => re.test(text)).map(([name]) => name);
  if (serviceRoleJwts(text)) hits.push("Supabase service_role JWT");
  return hits;
}

function* walk(dir: string): Generator<string> {
  for (const f of readdirSync(dir)) {
    const p = join(dir, f);
    if (statSync(p).isDirectory()) yield* walk(p); else yield p;
  }
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const dir = process.argv[2] ?? "dist";
  const findings: string[] = [];
  let n = 0;
  for (const f of walk(dir)) {
    n++;
    const hits = scanText(readFileSync(f, "utf8"));
    if (hits.length) findings.push(`${f}: ${hits.join(", ")}`);
  }
  if (findings.length) { console.error(`secret scan FAILED:\n${findings.join("\n")}`); process.exit(1); }
  console.log(`secret scan: ${n} files in ${dir}, 0 secrets`);
}
