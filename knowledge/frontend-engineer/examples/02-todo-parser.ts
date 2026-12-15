/**
 * Example 2: "paste a to-do list" → quest cards.
 *
 * Rules: one card per non-empty line; strip bullets, numbers and checkboxes; collapse
 * spaces; clip to 120 characters; at most 50 cards; drop exact duplicates
 * (case-insensitive). Output is plain text, rendered later with textContent.
 *
 * Run: node knowledge/frontend-engineer/examples/02-todo-parser.ts
 */
import assert from "node:assert/strict";

export function parseTodos(pasted: string, { max = 50, maxLen = 120 } = {}): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const raw of pasted.split(/\r?\n/)) {
    let t = raw
      .replace(/^\s*(?:[-*•‣◦▪]|\d+[.)]|[a-z][.)])\s+/i, "")   // bullets and numbering
      .replace(/^\s*\[(?: |x|X)\]\s*/, "")                      // markdown checkboxes
      .replace(/\s+/g, " ")
      .trim();
    if (!t) continue;
    if (t.length > maxLen) t = t.slice(0, maxLen - 1).trimEnd() + "…";
    const key = t.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(t);
    if (out.length === max) break;
  }
  return out;
}

const pasted = `
Groceries:
- [ ] buy oat milk
* Call   Grandma
1. Water the plants
2) water the plants
• [x] Reply to Sam's email

a) Book dentist
<img src=x onerror=alert(1)>
${"Plan the big spring cleaning of every single room in the whole house including the attic and the garage and the shed!".repeat(2)}
`;
const cards = parseTodos(pasted);
assert.deepEqual(cards.slice(0, 6), ["Groceries:", "buy oat milk", "Call Grandma", "Water the plants", "Reply to Sam's email", "Book dentist"]);
assert.equal(cards[6], "<img src=x onerror=alert(1)>", "kept as TEXT; safe because we render with textContent");
assert.equal(cards[7].length, 120); assert.ok(cards[7].endsWith("…"));
assert.equal(cards.length, 8, "the duplicate 'water the plants' was dropped");
assert.equal(parseTodos(Array.from({ length: 80 }, (_, i) => `task ${i}`).join("\n")).length, 50, "max 50 cards");
assert.deepEqual(parseTodos("\n\n   \n"), [], "empty paste → no cards");
assert.deepEqual(parseTodos("Windows line\r\nendings"), ["Windows line", "endings"]);
console.log(cards.map((c) => `• ${c.length > 40 ? c.slice(0, 40) + "…" : c}`).join("\n"));
console.log("02-todo-parser: all checks passed");
