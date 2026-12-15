/** Paste-your-own-list parser: one item per line; strips bullets, numbers and checkboxes; dedupes; caps. */
export const MAX_ITEMS = 20, MAX_LEN = 100;
export function parseList(raw: string): string[] {
  const out: string[] = [];
  for (let line of raw.split(/\r?\n/)) {
    line = line.replace(/[\u0000-\u001f\u007f]/g, "").trim()
      .replace(/^(?:[-*•·–—]|\d+[.)]|[a-z][.)])\s+/i, "")
      .replace(/^\[(?: |x|X)?\]\s*/, "")
      .trim();
    if (!line) continue;
    if (line.length > MAX_LEN) line = line.slice(0, MAX_LEN - 1).trimEnd() + "…";
    if (!out.some((x) => x.toLowerCase() === line.toLowerCase())) out.push(line);
    if (out.length >= MAX_ITEMS) break;
  }
  return out;
}
