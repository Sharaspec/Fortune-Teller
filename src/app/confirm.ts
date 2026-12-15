/** Small accessible confirm dialog built on <dialog>. */
export function confirmDialog(title: string, text: string, yes: string, no: string): Promise<boolean> {
  const d = document.getElementById("confirm-dialog") as HTMLDialogElement;
  document.getElementById("confirm-title")!.textContent = title;
  document.getElementById("confirm-text")!.textContent = text;
  const y = document.getElementById("confirm-yes") as HTMLButtonElement, n = document.getElementById("confirm-no") as HTMLButtonElement;
  y.textContent = yes; n.textContent = no;
  return new Promise((resolve) => {
    const done = (v: boolean) => { d.close(); y.onclick = n.onclick = null; d.oncancel = null; resolve(v); };
    y.onclick = () => done(true); n.onclick = () => done(false); d.oncancel = (e) => { e.preventDefault(); done(false); };
    d.showModal(); n.focus();
  });
}
