/**
 * Fortune Cookie: tap (or Enter/Space) → wobble → it breaks into two halves with crumbs → a slip slides out.
 * Slip front: the fortune. Slip back: a fun fact (filtered, labelled) and the lucky number 1–99.
 */
import fortunes from "../content/fortunes.json";
import grownFortunes from "../content/fortunes-grownup.json";
import { $, announce, sleep } from "../lib/dom.ts";
import { luckyNumber, pickFresh } from "../lib/random.ts";
import { getFact, type Fact } from "../lib/api/facts.ts";
import { getSettings, reducedMotion } from "../lib/settings.ts";
import { cleanOwnFortune, MAX_OWN_FORTUNE, shareText } from "../lib/share.ts";

export function initCookie(): void {
  const btn = $<HTMLButtonElement>("#cookie-button");
  const svg = $(".cookie-svg", btn);
  const slip = $("#slip"), front = $("#slip-front"), back = $("#slip-back");
  const fortuneEl = $("#slip-fortune"), factEl = $("#slip-fact"), factLabel = $("#slip-fact-label"), factSrc = $<HTMLAnchorElement>("#slip-fact-source"), luckyEl = $("#slip-lucky");
  const flipBtn = $<HTMLButtonElement>("#slip-flip"), shareBtn = $<HTMLButtonElement>("#cookie-share"), newBtn = $<HTMLButtonElement>("#cookie-new");
  const status = $("#cookie-status"), live = $("#cookie-live");
  let state: "whole" | "opening" | "open" = "whole";
  let fortune = "";

  function showSide(side: "front" | "back", speak = true): void {
    const toBack = side === "back";
    slip.classList.toggle("flipped", toBack);
    back.hidden = false;
    front.setAttribute("aria-hidden", String(toBack)); back.setAttribute("aria-hidden", String(!toBack));
    front.toggleAttribute("inert", toBack); back.toggleAttribute("inert", !toBack);
    flipBtn.textContent = toBack ? "Show the fortune" : "Flip for a fun fact";
    if (speak) announce(live, toBack ? `Back of the slip. ${factLabel.textContent}: ${factEl.textContent} Lucky number ${luckyEl.textContent}.` : `Your fortune: ${fortune}`);
  }

  async function crack(): Promise<void> {
    if (state !== "whole") return;
    state = "opening"; btn.setAttribute("aria-busy", "true"); status.textContent = "";
    const list = getSettings().grownUp ? [...fortunes, ...grownFortunes] : fortunes;
    fortune = pickFresh(list, "fortunes").text;
    const factPromise = getFact();
    const calm = reducedMotion();
    if (!calm) { btn.classList.add("wobble"); await sleep(560); btn.classList.remove("wobble"); }
    btn.classList.add("open");
    if (calm) { svg.classList.remove("fade-in"); void svg.getBoundingClientRect(); svg.classList.add("fade-in"); } else await sleep(380);
    const fact: Fact = await factPromise;
    fortuneEl.textContent = fortune;
    factLabel.textContent = fact.label;
    factEl.textContent = fact.text;
    if (fact.sourceUrl) { factSrc.href = fact.sourceUrl; factSrc.hidden = false; } else factSrc.hidden = true;
    luckyEl.textContent = String(luckyNumber());
    slip.hidden = false;
    slip.classList.remove("animate-in", "fade-in", "flipped");
    void slip.offsetWidth;
    slip.classList.add(calm ? "fade-in" : "animate-in");
    showSide("front");
    btn.disabled = true; btn.setAttribute("aria-label", "Fortune cookie, cracked open");
    btn.removeAttribute("aria-busy");
    flipBtn.hidden = shareBtn.hidden = newBtn.hidden = false;
    state = "open";
    flipBtn.focus({ preventScroll: true });
  }

  function reset(): void {
    btn.classList.remove("open", "wobble"); svg.classList.remove("fade-in");
    slip.hidden = true; slip.classList.remove("flipped", "animate-in", "fade-in");
    flipBtn.hidden = shareBtn.hidden = newBtn.hidden = true;
    btn.disabled = false; btn.setAttribute("aria-label", "Crack open the fortune cookie");
    status.textContent = ""; state = "whole";
    if (reducedMotion()) svg.classList.add("fade-in");
    btn.focus({ preventScroll: true });
    announce(live, "A new fortune cookie is ready.");
  }

  btn.addEventListener("click", () => void crack());
  $(".slip-inner", slip).addEventListener("click", () => { if (state === "open") showSide(slip.classList.contains("flipped") ? "front" : "back"); });
  flipBtn.addEventListener("click", () => showSide(slip.classList.contains("flipped") ? "front" : "back"));
  newBtn.addEventListener("click", reset);
  shareBtn.addEventListener("click", async () => {
    const r = await shareText(`My fortune from Lucky Little Day: “${fortune}” (just for fun)`);
    status.textContent = r === "copied" ? "Copied. Paste it anywhere you like." : r === "shared" ? "Shared. Nice!" : r === "failed" ? "Sharing isn't available here. You can copy the text from the slip." : "";
  });

  // Write your own fortune
  const ownForm = $<HTMLFormElement>("#own-form"), own = $<HTMLTextAreaElement>("#own-text"), count = $("#own-count"), ownStatus = $("#own-status");
  const updateCount = () => { count.textContent = `${own.value.length} / ${MAX_OWN_FORTUNE}`; };
  own.addEventListener("input", updateCount); updateCount();
  ownForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const text = cleanOwnFortune(own.value);
    if (!text) { ownStatus.textContent = "Write a fortune first, then share it."; own.focus(); return; }
    const r = await shareText(`A fortune I wrote with Lucky Little Day: “${text}”`);
    ownStatus.textContent = r === "copied" ? "Copied to your clipboard. Paste it into a message." : r === "shared" ? "Shared. Someone's day just got luckier." : r === "failed" ? "Sharing isn't available here. Select the text and copy it." : "";
  });
}
