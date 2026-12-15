/**
 * Compile-time proof for 03-shared-types.ts. Every `@ts-expect-error` line MUST fail to
 * compile; if one compiles, tsc reports "Unused '@ts-expect-error' directive" and the check fails.
 */
import { transition, type AgentSummary, type Fortune, type FortuneId, type GlobeAnswer, type HandoffNote, type Quest, type QuestId } from "./03-shared-types.ts";

const fid = "fortune-0001" as FortuneId;
const qid = "quest-0001" as QuestId;

// Valid uses compile.
const ok1: GlobeAnswer = { id: "globe-0001", mood: "maybe", text: "Ask again after a snack." };
const ok2: Quest = { id: qid, text: "Drink a full glass of water", minutes: 1, source: "backup" };
const ok3: Fortune = { id: fid, text: "Rest counts as progress." };
const step = transition("pending", "committing");
const ok4: HandoffNote = { done: "x", checks: "npm test", needs: [{ agent: "qa-engineer", request: "e2e" }], risks: "none" };

// @ts-expect-error — "Signs point to yes" style moods are not in our closed set
const bad1: GlobeAnswer = { id: "g", mood: "signsPointToYes", text: "…" };
// @ts-expect-error — quests must take 1–10 minutes
const bad2: Quest = { id: qid, text: "Read a novel", minutes: 240, source: "backup" };
// @ts-expect-error — a QuestId can't be used as a FortuneId
const bad3: Fortune = { id: qid, text: "…" };
// @ts-expect-error — proposals can't skip from pending straight to committed
transition("pending", "committed");
// @ts-expect-error — the public agent summary has no systemPrompt
const bad4: AgentSummary = { id: "a", name: "a", model: "opus", personality: "p", description: "d", systemPrompt: "secret" };
// @ts-expect-error — experts route to experts, never to the orchestrator itself
const bad5: HandoffNote = { done: "", checks: "", needs: [{ agent: "orchestrator", request: "" }], risks: "" };
// @ts-expect-error — content is readonly
ok1.text = "changed";

void [ok1, ok2, ok3, ok4, step, bad1, bad2, bad3, bad4, bad5];
