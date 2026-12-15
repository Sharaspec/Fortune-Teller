import "../styles/app.css";
import { $, $$ } from "../lib/dom.ts";
import { getSettings, onSettings, reducedMotion, setSettings } from "../lib/settings.ts";
import { load, localDate, pruneOld, save } from "../lib/storage.ts";
import { listenForShake, motionNeedsPermission, requestMotionPermission } from "../lib/shake.ts";
import { forgetRecent } from "../lib/random.ts";
import { initGlobe } from "../tabs/globe.ts";
import { initCookie } from "../tabs/cookie.ts";
import { initQuests } from "../tabs/quests.ts";
import { confirmDialog } from "./confirm.ts";
import { registerServiceWorker } from "./sw-register.ts";

const TABS = ["globe", "cookie", "quests"] as const;
type Tab = (typeof TABS)[number];
type View = Tab | "home";
const TITLES: Record<Tab, string> = { globe: "Stardust Globe", cookie: "Fortune Cookie", quests: "Micro Quests" };

function applyMotionClass(): void { document.documentElement.classList.toggle("calm", reducedMotion()); }
applyMotionClass();
onSettings(applyMotionClass);
matchMedia("(prefers-reduced-motion: reduce)").addEventListener?.("change", applyMotionClass);
pruneOld(localDate());

// --- Welcome screen first, then exactly three tabs ---
function greet(): void {
  const h = new Date().getHours();
  $("#greeting").textContent = h < 5 ? "Hello, night owl" : h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening";
}
function showTab(view: View, focus: boolean): void {
  $("#panel-home").hidden = view !== "home";
  for (const t of TABS) $(`#panel-${t}`).hidden = t !== view;
  for (const a of $$<HTMLAnchorElement>(".tab-bar a")) {
    if (a.dataset.tab === view) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current");
  }
  if (view === "home") greet();
  document.title = view === "home" ? "Lucky Little Day" : `${TITLES[view]} · Lucky Little Day`;
  if (focus) $(`#h-${view}`).focus({ preventScroll: false });
}
const fromHash = (): View => (TABS as readonly string[]).includes(location.hash.slice(1)) ? (location.hash.slice(1) as Tab) : "home";
window.addEventListener("hashchange", () => { showTab(fromHash(), true); window.scrollTo({ top: 0 }); });
showTab(fromHash(), false);

// --- Shake (optional; the Shake button always works) ---
let shakeHandler: () => void = () => {};
let stopShake = () => {};
function updateShakeListener(): void {
  stopShake();
  stopShake = getSettings().shakeSensor ? listenForShake(() => shakeHandler()) : () => {};
}
initGlobe({ onShakeRegister: (fn) => { shakeHandler = fn; } });
initCookie();
initQuests();
updateShakeListener();
// iPhone/iPad: motion permission can only be asked inside a tap. Ask once, on the first Shake tap.
$("#globe-shake").addEventListener("click", () => {
  if (getSettings().shakeSensor && motionNeedsPermission() && !load("motion-asked", false)) {
    save("motion-asked", true);
    void requestMotionPermission();
  }
});

// --- Menu and settings ---
const sheet = $<HTMLDialogElement>("#menu-sheet");
$("#menu-button").addEventListener("click", () => sheet.showModal());
sheet.querySelector("[data-close]")!.addEventListener("click", () => sheet.close());
sheet.addEventListener("click", (e) => { if (e.target === sheet) sheet.close(); });
const shakeBox = $<HTMLInputElement>("#set-shake"), calmBox = $<HTMLInputElement>("#set-calm"), grownBox = $<HTMLInputElement>("#set-grownup");
const shakeNote = $("#shake-note");
function syncBoxes(): void {
  const s = getSettings();
  shakeBox.checked = s.shakeSensor;
  calmBox.checked = s.calmMotion; grownBox.checked = s.grownUp;
  shakeNote.textContent = typeof DeviceMotionEvent === "undefined" ? "This device has no motion sensor. The Shake button works the same." : "The Shake button always works too.";
}
shakeBox.addEventListener("change", async () => {
  if (shakeBox.checked && motionNeedsPermission()) {
    const ok = await requestMotionPermission(); // iOS asks only inside a tap
    if (!ok) { shakeBox.checked = false; shakeNote.textContent = "Motion access was not allowed. You can change that in your browser settings, or just use the Shake button."; return; }
  }
  setSettings({ shakeSensor: shakeBox.checked });
  updateShakeListener();
});
calmBox.addEventListener("change", () => setSettings({ calmMotion: calmBox.checked }));
grownBox.addEventListener("change", async () => {
  if (grownBox.checked) {
    const ok = await confirmDialog("Turn on grown-up mode?", "It adds cheekier lines about work, dating and adult life. Still never explicit. Only turn it on if you're 18 or older.", "I'm 18 or older, turn it on", "Not now");
    grownBox.checked = ok;
    if (ok) setSettings({ grownUp: true });
  } else {
    setSettings({ grownUp: false });
    for (const k of ["globe", "fortunes"]) forgetRecent(k, (id) => !id.includes("-gu-"));
  }
});
syncBoxes();

// --- Install: Android prompt in the menu; a quiet iOS hint in the menu ---
let installEvent: (Event & { prompt: () => Promise<void> }) | null = null;
window.addEventListener("beforeinstallprompt", (e) => { e.preventDefault(); installEvent = e as typeof installEvent; $("#install-button").hidden = false; });
$("#install-button").addEventListener("click", async () => { if (installEvent) { await installEvent.prompt(); installEvent = null; $("#install-button").hidden = true; } });
const standalone = matchMedia("(display-mode: standalone)").matches || (navigator as Navigator & { standalone?: boolean }).standalone === true;
$("#ios-hint").hidden = standalone || !/iPhone|iPad|iPod/.test(navigator.userAgent);

registerServiceWorker();
