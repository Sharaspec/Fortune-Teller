/** Web Share with a copy-to-clipboard fallback. Returns what happened so the UI can say so. */
export async function shareText(text: string, title = "Lucky Little Day"): Promise<"shared" | "copied" | "cancelled" | "failed"> {
  if (typeof navigator !== "undefined" && typeof navigator.share === "function") {
    try { await navigator.share({ title, text }); return "shared"; }
    catch (e) { if ((e as Error).name === "AbortError") return "cancelled"; }
  }
  try { await navigator.clipboard.writeText(text); return "copied"; } catch { return "failed"; }
}
export const MAX_OWN_FORTUNE = 140;
export function cleanOwnFortune(raw: string): string {
  return raw.replace(/[\u0000-\u001f\u007f]/g, " ").replace(/\s+/g, " ").trim().slice(0, MAX_OWN_FORTUNE);
}
