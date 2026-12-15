/** Tiny DOM helper. All text goes in with textContent, never innerHTML. */
type Attrs = Record<string, string | boolean | number | undefined | ((e: Event) => void)>;
export function el<K extends keyof HTMLElementTagNameMap>(tag: K, attrs: Attrs = {}, ...children: (Node | string | null | undefined | false)[]): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v === undefined || v === false) continue;
    if (typeof v === "function") node.addEventListener(k.replace(/^on/, ""), v as EventListener);
    else if (k === "text") node.textContent = String(v);
    else if (k === "class") node.className = String(v);
    else node.setAttribute(k, v === true ? "" : String(v));
  }
  for (const c of children) if (c !== null && c !== undefined && c !== false) node.append(typeof c === "string" ? document.createTextNode(c) : c);
  return node;
}
export const $ = <T extends Element = HTMLElement>(sel: string, root: ParentNode = document) => root.querySelector(sel) as T;
export const $$ = <T extends Element = HTMLElement>(sel: string, root: ParentNode = document) => [...root.querySelectorAll(sel)] as T[];

/** Polite live-region announcement: clear, then set text on the next frame. */
export function announce(region: HTMLElement, text: string): void {
  region.textContent = "";
  requestAnimationFrame(() => { region.textContent = text; });
}
export const sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
