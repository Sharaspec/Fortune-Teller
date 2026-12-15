/** Every API call: 4 s timeout, no-store, never throws to the UI (callers fall back to backups). */
export const API_TIMEOUT_MS = 4000;
export async function fetchJson(url: string, timeoutMs = API_TIMEOUT_MS): Promise<unknown | null> {
  try {
    const res = await fetch(url, { cache: "no-store", signal: AbortSignal.timeout(timeoutMs), headers: { Accept: "application/json" } });
    if (!res.ok) return null;
    return await res.json();
  } catch { return null; }
}
