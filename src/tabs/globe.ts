/**
 * Stardust Globe: ask, shake (phone or the Shake button), stardust swirls inside the dome, settles,
 * then the answer and a piece of advice fade in on a frosted disc inside the globe.
 * The question is never stored or sent: it is read, then the field is cleared.
 */
import answers from "../content/globe-answers.json";
import grownAnswers from "../content/globe-answers-grownup.json";
import { $, announce, sleep } from "../lib/dom.ts";
import { pickFresh } from "../lib/random.ts";
import { getAdvice } from "../lib/api/advice.ts";
import { getSettings, reducedMotion } from "../lib/settings.ts";

const MAX_PARTICLES = 110;
const COLORS = ["#B9A8EE", "#F6B38E", "#8FD9BE", "#E2B45A", "#FFFFFF", "#D7CCF6", "#FFC9AE"];
type P = { x: number; y: number; vx: number; vy: number; r: number; c: string; star: boolean; rest: { x: number; y: number } };

export class Stardust {
  private ctx: CanvasRenderingContext2D | null;
  private ps: P[] = [];
  private raf = 0;
  private size = 0;
  private running: { start: number; resolve: () => void } | null = null;
  private readonly canvas: HTMLCanvasElement;
  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.resize();
    new ResizeObserver(() => this.resize()).observe(canvas);
    document.addEventListener("visibilitychange", () => { if (document.hidden) this.finishNow(); });
  }
  private resize(): void {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const css = this.canvas.clientWidth || 260;
    this.size = css * dpr;
    this.canvas.width = this.canvas.height = Math.round(this.size);
    this.seed();
    this.draw();
  }
  private seed(): void {
    const s = this.size, R = s / 2;
    const n = Math.min(MAX_PARTICLES, Math.round(s / 3));
    this.ps = Array.from({ length: n }, () => {
      // resting place: a soft pile on the snowy ground inside the dome
      const rx = R + (Math.random() - 0.5) * R * 1.5;
      const floor = R + Math.sqrt(Math.max(0, R * R - (rx - R) ** 2)) * 0.9;
      const ry = Math.min(floor, R * 1.62) - Math.random() * R * 0.18;
      return { x: rx, y: ry, vx: 0, vy: 0, r: (0.9 + Math.random() * 1.7) * (s / 300), c: COLORS[Math.floor(Math.random() * COLORS.length)], star: Math.random() < 0.18, rest: { x: rx, y: ry } };
    });
  }
  private draw(): void {
    const ctx = this.ctx; if (!ctx) return;
    const s = this.size, R = s / 2;
    ctx.clearRect(0, 0, s, s);
    ctx.save();
    ctx.beginPath(); ctx.arc(R, R, R - 1, 0, Math.PI * 2); ctx.clip(); // glitter stays INSIDE the dome
    for (const p of this.ps) {
      ctx.fillStyle = p.c;
      if (p.star) {
        const r = p.r * 2.2;
        ctx.beginPath(); ctx.moveTo(p.x, p.y - r); ctx.lineTo(p.x + r * 0.28, p.y - r * 0.28); ctx.lineTo(p.x + r, p.y); ctx.lineTo(p.x + r * 0.28, p.y + r * 0.28);
        ctx.lineTo(p.x, p.y + r); ctx.lineTo(p.x - r * 0.28, p.y + r * 0.28); ctx.lineTo(p.x - r, p.y); ctx.lineTo(p.x - r * 0.28, p.y - r * 0.28); ctx.closePath(); ctx.fill();
      } else { ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill(); }
    }
    ctx.restore();
  }
  /** Swirl for ~1.3 s, then let everything drift down and settle (~1.6 s). */
  play(): Promise<void> {
    this.finishNow();
    const s = this.size, R = s / 2;
    for (const p of this.ps) {
      const a = Math.random() * Math.PI * 2, d = Math.random() * R * 0.8;
      p.x = R + Math.cos(a) * d; p.y = R + Math.sin(a) * d;
      p.vx = (Math.random() - 0.5) * s * 0.02; p.vy = -Math.random() * s * 0.02;
    }
    return new Promise((resolve) => {
      this.running = { start: performance.now(), resolve };
      const tick = (now: number) => {
        if (!this.running) return;
        const t = now - this.running.start;
        for (const p of this.ps) {
          const dx = p.x - R, dy = p.y - R;
          if (t < 1300) { // swirl around the centre
            p.vx += (-dy * 0.0016 + (Math.random() - 0.5) * 0.6) * (s / 300); p.vy += (dx * 0.0016 + (Math.random() - 0.5) * 0.6) * (s / 300);
            p.vx *= 0.94; p.vy *= 0.94;
          } else { // settle: ease toward the resting pile like stardust sinking through water
            const k = Math.min(1, (t - 1300) / 1600);
            p.vx = p.vx * 0.86 + (p.rest.x - p.x) * 0.02 * k;
            p.vy = p.vy * 0.86 + (p.rest.y - p.y) * 0.02 * k + 0.05 * (s / 300);
          }
          p.x += p.vx; p.y += p.vy;
          const dist = Math.hypot(p.x - R, p.y - R);
          if (dist > R - 3) { const f = (R - 3) / dist; p.x = R + (p.x - R) * f; p.y = R + (p.y - R) * f; p.vx *= -0.4; p.vy *= -0.4; }
        }
        this.draw();
        if (t >= 2900) this.finishNow(); else this.raf = requestAnimationFrame(tick);
      };
      this.raf = requestAnimationFrame(tick);
    });
  }
  /** Jump to the settled state (used for reduced motion and when the tab is hidden). */
  finishNow(): void {
    cancelAnimationFrame(this.raf);
    for (const p of this.ps) { p.x = p.rest.x; p.y = p.rest.y; p.vx = p.vy = 0; }
    this.draw();
    const r = this.running; this.running = null; r?.resolve();
  }
}

/** Shrink text to fit the disc; if advice is still too long, clamp it and show it in full under the globe. */
export function fitDisc(disc: HTMLElement, advice: HTMLElement, more: HTMLElement, fullAdvice: string): void {
  advice.classList.remove("clamped"); more.hidden = true;
  let fit = 1;
  disc.style.setProperty("--fit", "1");
  while (disc.scrollHeight > disc.clientHeight + 1 && fit > 0.74) { fit -= 0.04; disc.style.setProperty("--fit", fit.toFixed(2)); }
  if (disc.scrollHeight > disc.clientHeight + 1) {
    advice.classList.add("clamped");
    more.textContent = `Advice: ${fullAdvice}`; more.hidden = false;
  }
}

export function initGlobe(opts: { onShakeRegister: (fn: () => void) => void }): void {
  const form = $<HTMLFormElement>("#globe-form");
  const input = $<HTMLInputElement>("#globe-question");
  const button = $<HTMLButtonElement>("#globe-shake");
  const globe = $("#snowglobe");
  const disc = $("#globe-disc"), ans = $("#globe-answer"), adv = $("#globe-advice"), more = $("#globe-more");
  const live = $("#globe-live");
  const dust = new Stardust($<HTMLCanvasElement>("#globe-canvas"));
  let busy = false;

  async function reveal(): Promise<void> {
    if (busy) return;
    busy = true; button.disabled = true; globe.setAttribute("aria-busy", "true");
    input.value = ""; // the question is never kept, not even in memory after this point
    const advicePromise = getAdvice();
    const list = getSettings().grownUp ? [...answers, ...grownAnswers] : answers;
    const answer = pickFresh(list, "globe");
    disc.classList.remove("show");
    if (reducedMotion()) {
      dust.finishNow();
      await sleep(disc.hidden ? 0 : 250);
    } else {
      globe.classList.remove("wobble"); void globe.offsetWidth; globe.classList.add("wobble");
      await dust.play();
      globe.classList.remove("wobble");
    }
    const advice = await advicePromise;
    ans.textContent = answer.text;
    adv.textContent = advice.text;
    disc.hidden = false;
    fitDisc(disc, adv, more, advice.text);
    requestAnimationFrame(() => disc.classList.add("show"));
    announce(live, `The globe says: ${answer.text} Advice: ${advice.text}`);
    globe.removeAttribute("aria-busy");
    busy = false; button.disabled = false;
  }
  form.addEventListener("submit", (e) => { e.preventDefault(); void reveal(); });
  opts.onShakeRegister(() => { if (!document.querySelector<HTMLElement>("#panel-globe")!.hidden) void reveal(); });
}
