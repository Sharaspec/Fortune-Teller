/** One toast at a time, with an optional Undo that stays for at least 5 s. */
let timer = 0;
export function showToast(text: string, undo?: () => void, ms = 6000): void {
  const toast = document.getElementById("toast")!, label = document.getElementById("toast-text")!, btn = document.getElementById("toast-undo") as HTMLButtonElement;
  clearTimeout(timer);
  label.textContent = text;
  btn.textContent = "Undo";
  btn.hidden = !undo;
  btn.onclick = undo ? () => { hide(); undo(); } : null;
  toast.hidden = false;
  timer = window.setTimeout(hide, ms);
  function hide() { toast.hidden = true; btn.onclick = null; }
}
