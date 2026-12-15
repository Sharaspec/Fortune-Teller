/**
 * Example 3: shared types that make the architecture's rules checkable by the compiler.
 *
 * - Content items are readonly, with branded ids, so ids can't be mixed up.
 * - Globe moods and quest minutes are closed sets.
 * - Proposal status changes go through a typed state machine (no "pending → committed" skip).
 * - The public agent summary type has NO systemPrompt field, so the API can't leak it.
 * - The handoff note every expert returns is typed.
 *
 * Proof: `03-shared-types.check.ts` uses `@ts-expect-error` on lines that MUST fail to compile.
 * Run: npx -p typescript tsc --noEmit --strict --target es2022 --module nodenext \
 *        --moduleResolution nodenext --allowImportingTsExtensions knowledge/software-architect/examples/03-shared-types.check.ts
 * (checked 2026-12-15 with TypeScript 7.0.2: passes, and every @ts-expect-error line fails as intended)
 */

type Brand<T, B extends string> = T & { readonly __brand: B };
export type FortuneId = Brand<string, "FortuneId">;
export type QuestId = Brand<string, "QuestId">;
export type ProposalId = Brand<string, "ProposalId">;

export type GlobeMood = "yes" | "maybe" | "notNow";
export interface GlobeAnswer { readonly id: string; readonly mood: GlobeMood; readonly text: string }
export interface Fortune { readonly id: FortuneId; readonly text: string; readonly grownUp?: true }
export type QuestMinutes = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10;
export interface Quest { readonly id: QuestId; readonly text: string; readonly minutes: QuestMinutes; readonly source: "bored" | "backup" | "pasted" }

/** Local calendar date, never a UTC ISO string. */
export type LocalDateKey = `${number}-${number}-${number}`;
export type QuestStatus = "open" | "done" | "skipped";
export interface DayLog { readonly date: LocalDateKey; readonly quests: Readonly<Record<string, QuestStatus>> }
// Deliberately no field for the globe question: it is never stored.

export type ProposalStatus = "pending" | "committing" | "committed" | "rejected" | "conflict" | "expired";
const NEXT = {
  pending: ["committing", "rejected", "expired", "conflict"],
  committing: ["committed", "conflict", "pending"],
  committed: [],
  rejected: [],
  conflict: [],
  expired: [],
} as const satisfies Record<ProposalStatus, readonly ProposalStatus[]>;
export type NextStatus<S extends ProposalStatus> = (typeof NEXT)[S][number];
export function transition<S extends ProposalStatus>(from: S, to: NextStatus<S>): NextStatus<S> {
  if (!(NEXT[from] as readonly string[]).includes(to)) throw new Error(`illegal ${from} → ${to}`);
  return to;
}

export type AgentModel = "opus" | "sonnet" | "haiku" | "fable";
/** What GET /api/agents may return. System prompts and skills stay server-side. */
export interface AgentSummary { readonly id: string; readonly name: string; readonly model: AgentModel; readonly personality: string; readonly description: string }

export type ExpertName =
  | "agent-builder" | "software-architect" | "free-api-integrator" | "pwa-mobile-engineer" | "security-engineer"
  | "agent-console-engineer" | "ui-designer-apple-liquid-glass" | "ux-designer-apple-hig" | "content-writer"
  | "qa-engineer" | "netlify-engineer" | "frontend-engineer";
export interface HandoffNote {
  readonly done: string;
  readonly checks: string;
  readonly needs: ReadonlyArray<{ readonly agent: ExpertName; readonly request: string }>;
  readonly risks: string;
}
