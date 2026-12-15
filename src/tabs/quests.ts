/**
 * Micro Quests: today's motivation (same all day) with a plain Google Calendar link, a little advice
 * (Advice Slip, filtered, with a backup list), quick quests,
 * paste-your-own-list and daily habits. Done / Skip / Undo, saved on this device only.
 */
import tips from "../content/tips.json";
import { $, el, announce } from "../lib/dom.ts";
import { load, save, localDate } from "../lib/storage.ts";
import { pickForDate, shuffle } from "../lib/random.ts";
import { googleCalendarLink } from "../lib/calendar.ts";
import { BACKUP_QUESTS, getQuestCatalogue, type Quest } from "../lib/api/quests.ts";
import { parseList } from "../lib/todo.ts";
import { getAdvice } from "../lib/api/advice.ts";
import { MAX_HABITS, lastSevenDone, statLine, type DayLog, type Mark } from "../lib/habits.ts";
import { showToast } from "../app/toast.ts";

type Picked = { id: string; text: string; minutes?: number };
type ListItem = { id: string; text: string; mark?: Mark };
type Habit = { id: string; name: string };
const uid = () => Math.random().toString(36).slice(2, 10);

export function initQuests(): void {
  const live = $("#quests-live");
  let today = localDate();

  // --- A little advice (never empty: the backup list covers any API trouble) ---
  const adviceText = $("#advice-text"), adviceBtn = $<HTMLButtonElement>("#advice-new");
  async function loadAdvice(): Promise<void> {
    adviceBtn.disabled = true;
    const a = await getAdvice();
    adviceText.textContent = a.text;
    adviceBtn.disabled = false;
  }
  adviceBtn.addEventListener("click", () => void loadAdvice());
  void loadAdvice();

  // --- Today's motivation ---
  function renderTip(): void {
    const tip = pickForDate(tips, today);
    $("#tip-text").textContent = tip.text;
    $<HTMLAnchorElement>("#tip-calendar").href = googleCalendarLink(`Lucky Little Day: ${tip.text}`, "Today's motivation from Lucky Little Day. Small steps still count.", today);
  }

  // --- Quick quests ---
  let catalogue: Quest[] = BACKUP_QUESTS;
  const questList = $("#quest-list"), summary = $("#quest-summary");
  const questLog = () => load<Record<string, Mark>>(`quests:log:${today}`, {});
  function pickQuests(): Picked[] {
    const log = questLog();
    return shuffle(catalogue).filter((q) => !log[q.id]).slice(0, 3).map((q) => ({ id: q.id, text: q.text, minutes: q.minutes }));
  }
  function renderQuests(): void {
    const picked = load<Picked[]>(`quests:picked:${today}`, []);
    const log = questLog();
    questList.replaceChildren(...picked.map((q) => itemRow({
      id: q.id, text: q.text, meta: q.minutes ? `About ${q.minutes} min` : undefined, mark: log[q.id],
      onMark: (m) => markQuest(q, m),
    })));
    const done = Object.values(log).filter((m) => m === "done").length, skipped = Object.values(log).filter((m) => m === "skip").length;
    summary.textContent = done || skipped ? `Today: ${done} done, ${skipped} skipped. All good.` : "";
  }
  function markQuest(q: Picked, m: Mark | undefined): void {
    const log = questLog(); const before = log[q.id];
    if (m) log[q.id] = m; else delete log[q.id];
    save(`quests:log:${today}`, log); renderQuests();
    if (m) {
      announce(live, `${m === "done" ? "Done" : "Skipped"}: ${q.text}`);
      showToast(m === "done" ? "Quest done. Nice!" : "Quest skipped. That's fine.", () => {
        const l = questLog(); if (before) l[q.id] = before; else delete l[q.id]; save(`quests:log:${today}`, l); renderQuests();
        announce(live, `Undone: ${q.text}`);
      });
    }
  }
  function newQuests(): void { save(`quests:picked:${today}`, pickQuests()); renderQuests(); announce(live, "Three new quests are ready."); }
  $("#quests-new").addEventListener("click", newQuests);

  // --- My list ---
  const myList = $("#mylist"), clearBtn = $<HTMLButtonElement>("#mylist-clear");
  const getList = () => load<ListItem[]>("mylist", []);
  function renderList(): void {
    const items = getList();
    myList.replaceChildren(...items.map((it) => itemRow({ id: it.id, text: it.text, mark: it.mark, onMark: (m) => markItem(it.id, m) })));
    clearBtn.hidden = !items.some((i) => i.mark);
  }
  function markItem(id: string, m: Mark | undefined): void {
    const items = getList(); const it = items.find((i) => i.id === id); if (!it) return;
    const before = it.mark; it.mark = m; save("mylist", items); renderList();
    if (m) showToast(m === "done" ? "Marked done." : "Skipped for now.", () => { const l = getList(); const x = l.find((i) => i.id === id); if (x) { x.mark = before; save("mylist", l); renderList(); } });
  }
  $<HTMLFormElement>("#mylist-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const ta = $<HTMLTextAreaElement>("#mylist-text");
    const lines = parseList(ta.value);
    if (!lines.length) { announce(live, "Paste or type at least one item, one per line."); ta.focus(); return; }
    const items = getList();
    const room = 20 - items.length;
    const added = lines.filter((t) => !items.some((i) => i.text.toLowerCase() === t.toLowerCase())).slice(0, Math.max(0, room));
    save("mylist", [...items, ...added.map((text) => ({ id: uid(), text }))]);
    ta.value = ""; renderList();
    announce(live, added.length ? `Added ${added.length} item${added.length === 1 ? "" : "s"} to your list.` : "Those items are already on your list, or it is full (20 items).");
  });
  clearBtn.addEventListener("click", () => {
    const before = getList(); save("mylist", before.filter((i) => !i.mark)); renderList();
    showToast("Cleared finished items.", () => { save("mylist", before); renderList(); });
  });

  // --- Daily habits ---
  const habitList = $("#habit-list"), limit = $("#habit-limit");
  const getHabits = () => load<Habit[]>("habits", []);
  const logFor = (d: string) => load<DayLog>(`habits:log:${d}`, {});
  function renderHabits(): void {
    const habits = getHabits(); const log = logFor(today);
    habitList.replaceChildren(...habits.map((h) => itemRow({
      id: h.id, text: h.name, meta: statLine(lastSevenDone(h.id, today, logFor)), mark: log[h.id],
      onMark: (m) => markHabit(h, m), onRemove: () => removeHabit(h),
    })));
    limit.hidden = habits.length < MAX_HABITS;
    $<HTMLButtonElement>("#habit-form button").disabled = habits.length >= MAX_HABITS;
  }
  function markHabit(h: Habit, m: Mark | undefined): void {
    const log = logFor(today); const before = log[h.id];
    if (m) log[h.id] = m; else delete log[h.id];
    save(`habits:log:${today}`, log); renderHabits();
    if (m) showToast(m === "done" ? `${h.name}: done today.` : `${h.name}: skipped today.`, () => {
      const l = logFor(today); if (before) l[h.id] = before; else delete l[h.id]; save(`habits:log:${today}`, l); renderHabits();
    });
  }
  function removeHabit(h: Habit): void {
    const before = getHabits(); save("habits", before.filter((x) => x.id !== h.id)); renderHabits();
    showToast(`Removed “${h.name}”.`, () => { save("habits", before); renderHabits(); });
  }
  $<HTMLFormElement>("#habit-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const input = $<HTMLInputElement>("#habit-name");
    const name = input.value.replace(/\s+/g, " ").trim().slice(0, 60);
    const habits = getHabits();
    if (!name) { input.focus(); return; }
    if (habits.length >= MAX_HABITS) return;
    if (habits.some((x) => x.name.toLowerCase() === name.toLowerCase())) { announce(live, "That habit is already on your list."); return; }
    save("habits", [...habits, { id: uid(), name }]); input.value = ""; renderHabits();
    announce(live, `Added habit: ${name}`);
  });

  // --- Rollover: a new local day is simply new keys (no midnight job) ---
  function refreshDay(): void {
    const d = localDate();
    if (d !== today) today = d;
    renderTip();
    if (!load<Picked[]>(`quests:picked:${today}`, []).length) save(`quests:picked:${today}`, pickQuests());
    renderQuests(); renderList(); renderHabits();
  }
  document.addEventListener("visibilitychange", () => { if (!document.hidden) refreshDay(); });
  refreshDay();
  getQuestCatalogue().then((c) => { catalogue = c; }).catch(() => {});
}

function itemRow(o: { id: string; text: string; meta?: string; mark?: Mark; onMark: (m: Mark | undefined) => void; onRemove?: () => void }): HTMLLIElement {
  const li = el("li", { class: `item ${o.mark ?? ""}`, "data-id": o.id });
  const text = el("span", { class: "item-text" }, el("span", { text: o.text }));
  if (o.meta) text.append(el("span", { class: "item-meta", text: o.meta }));
  const actions = el("span", { class: "item-actions" });
  if (o.mark) {
    actions.append(el("span", { class: "badge", text: o.mark === "done" ? "Done" : "Skipped" }),
      el("button", { class: "btn btn-small", type: "button", "aria-label": `Undo for “${o.text}”`, text: "Undo", onclick: () => o.onMark(undefined) }));
  } else {
    actions.append(
      el("button", { class: "btn btn-small", type: "button", "aria-label": `Mark “${o.text}” as done`, text: "Done", onclick: () => o.onMark("done") }),
      el("button", { class: "btn btn-small", type: "button", "aria-label": `Skip “${o.text}”`, text: "Skip", onclick: () => o.onMark("skip") }));
  }
  if (o.onRemove) actions.append(el("button", { class: "btn btn-small", type: "button", "aria-label": `Remove habit “${o.text}”`, text: "Remove", onclick: o.onRemove }));
  li.append(text, actions);
  return li;
}
