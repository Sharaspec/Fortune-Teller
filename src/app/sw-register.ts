import { showToast } from "./toast.ts";
/** Register the service worker; when a new version is waiting, offer a refresh (never reload by itself). */
export function registerServiceWorker(withToast = true): void {
  if (!("serviceWorker" in navigator) || import.meta.env.DEV) return;
  window.addEventListener("load", async () => {
    try {
      const reg = await navigator.serviceWorker.register("/sw.js", { scope: "/" });
      const offer = (w: ServiceWorker) => {
        if (!withToast || !navigator.serviceWorker.controller) return;
        showToast("A new version is ready.", () => { w.postMessage("skip-waiting"); }, 15000);
        const undo = document.getElementById("toast-undo"); if (undo) undo.textContent = "Refresh";
      };
      if (reg.waiting) offer(reg.waiting);
      reg.addEventListener("updatefound", () => {
        const w = reg.installing; if (!w) return;
        w.addEventListener("statechange", () => { if (w.state === "installed") offer(w); });
      });
      let reloaded = false;
      navigator.serviceWorker.addEventListener("controllerchange", () => { if (withToast && !reloaded && sessionStorage.getItem("lld-refresh") === "1") { reloaded = true; location.reload(); } });
      document.getElementById("toast-undo")?.addEventListener("click", () => sessionStorage.setItem("lld-refresh", "1"));
    } catch { /* offline support is a bonus; the app works without it */ }
  });
}
