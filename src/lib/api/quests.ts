import { fetchJson } from "./fetch-timeout.ts";
import backup from "../../content/quests-backup.json";

export type Quest = { id: string; text: string; minutes?: number; source: "bored" | "backup" };
export function parseCatalogue(data: unknown): Quest[] {
  const list = (data as { quests?: unknown })?.quests;
  if (!Array.isArray(list)) return [];
  return list.filter((q): q is { key: string; text: string } => typeof q?.key === "string" && typeof q?.text === "string" && q.text.length <= 80)
    .map((q) => ({ id: `bored-${q.key}`, text: q.text, source: "bored" as const }));
}
export const BACKUP_QUESTS: Quest[] = backup.map((q) => ({ id: q.id, text: q.text, minutes: q.minutes, source: "backup" as const }));
/** Bored API only through our cached /api/quests function (no CORS upstream). Mixed with our own list. */
export async function getQuestCatalogue(): Promise<Quest[]> {
  const fromApi = parseCatalogue(await fetchJson("/api/quests"));
  return fromApi.length >= 10 ? [...fromApi, ...BACKUP_QUESTS] : BACKUP_QUESTS;
}
