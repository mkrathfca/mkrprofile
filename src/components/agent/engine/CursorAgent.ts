import type { AgentDescriptor } from "../agentConfig";
import { clamp, ease, type VirtualClock } from "./clock";

export type AgentMode = "arrow" | "cross" | "ibeam";
export type IdleMode = "orbit" | "wander" | "ring" | "still";

export interface DriftEnv {
  mode: IdleMode;
  scrollX: number;
  scrollY: number;
  innerWidth: number;
  innerHeight: number;
  rng: () => number;
  /** Bounding box (page coords) of the primary contact button, for the ring finale. */
  ringRect: () => { x: number; y: number; w: number; h: number } | null;
}

export interface MoveOptions {
  dur?: number;
  straight?: boolean;
}

const arrowSvg = (color: string) =>
  `<svg class="arrow" viewBox="0 0 17 22" aria-hidden="true"><path d="M2 1.5v16l4.4-4 3 7 2.6-1.1-3-6.9h6z" fill="${color}" stroke="#fff" stroke-width="1.3" stroke-linejoin="round"/></svg>`;

const CROSS_SVG = `<svg class="cross" viewBox="0 0 18 18" aria-hidden="true"><path d="M9 1v16M1 9h16" stroke="#050506" stroke-width="4.4" stroke-linecap="round"/><path d="M9 1v16M1 9h16" stroke="#fff" stroke-width="2" stroke-linecap="round"/></svg>`;

const IBEAM_SVG = `<svg class="ibeam" viewBox="0 0 18 18" aria-hidden="true"><path d="M5.5 1.5h7M5.5 16.5h7M9 1.5v15" stroke="#050506" stroke-width="4.2" stroke-linecap="round"/><path d="M5.5 1.5h7M5.5 16.5h7M9 1.5v15" stroke="#fff" stroke-width="1.8" stroke-linecap="round"/></svg>`;

/** A single animated cursor agent that can be dispatched to build layers. */
export class CursorAgent {
  readonly el: HTMLDivElement;
  mode: AgentMode = "arrow";
  idle = true;
  x: number;
  y: number;
  vx = 0;
  vy = 0;
  targetPosition: { x: number; y: number } | null = null;

  private readonly phase: number;
  private readonly rad: number;
  private readonly omega: number;
  private wt: { x: number; y: number } | null = null;
  private wUntil = 0;

  constructor(
    readonly index: number,
    readonly count: number,
    readonly desc: AgentDescriptor,
    private readonly clock: VirtualClock,
    private readonly rng: () => number,
    stage: HTMLElement,
    origin: { x: number; y: number },
  ) {
    this.x = origin.x + desc.startOffset.x;
    this.y = origin.y + desc.startOffset.y;
    this.phase = desc.phase;
    this.rad = desc.radius;
    this.omega = desc.omega;

    const el = document.createElement("div");
    el.className = "agent";
    el.dataset.mode = "arrow";
    el.dataset.agent = desc.name;
    el.style.color = desc.color;
    el.innerHTML =
      arrowSvg(desc.color) +
      CROSS_SVG +
      IBEAM_SVG +
      '<span class="ring"></span>' +
      (desc.role ? `<label style="background:${desc.color}">${desc.role}</label>` : "");
    stage.appendChild(el);
    this.el = el;
  }

  setMode(mode: AgentMode) {
    this.mode = mode;
    this.el.dataset.mode = mode;
  }

  click() {
    this.el.classList.remove("click");
    // Force a reflow so the CSS ring animation restarts on every click.
    void this.el.offsetWidth;
    this.el.classList.add("click");
  }

  /** Curved (or straight) cursor travel to a page coordinate. */
  moveTo(x: number, y: number, opts: MoveOptions = {}): Promise<void> {
    const sx = this.x;
    const sy = this.y;
    const dx = x - sx;
    const dy = y - sy;
    const d = Math.hypot(dx, dy) || 1;
    const dur = opts.dur ?? clamp(170 + d * 0.5, 210, 760);
    const bend = opts.straight ? 0 : (this.rng() * 2 - 1) * Math.min(140, d * 0.3);
    const cx = (sx + x) / 2 - (dy / d) * bend;
    const cy = (sy + y) / 2 + (dx / d) * bend;
    this.vx = 0;
    this.vy = 0;
    this.targetPosition = { x, y };
    return this.clock.tween(dur, (k) => {
      const e = ease(k);
      const u = 1 - e;
      this.x = u * u * sx + 2 * u * e * cx + e * e * x;
      this.y = u * u * sy + 2 * u * e * cy + e * e * y;
    });
  }

  /** Free movement between jobs: orbit the centre, wander the viewport or ring the CTA. */
  drift(dt: number, now: number, env: DriftEnv) {
    if (env.mode === "still") return;

    let tx = this.x;
    let ty = this.y;

    if (env.mode === "ring") {
      const r = env.ringRect();
      if (r) {
        const a = (this.index / this.count) * Math.PI * 2 + now * 0.00035;
        tx = r.x + r.w / 2 + Math.cos(a) * (r.w / 2 + 52) - 4;
        ty = r.y + r.h / 2 + Math.sin(a) * (r.h / 2 + 30) - 7;
      }
    } else if (env.mode === "orbit") {
      const cx = env.scrollX + env.innerWidth / 2;
      const cy = env.scrollY + env.innerHeight / 2;
      const R = Math.min(env.innerWidth, env.innerHeight) * 0.14 * this.rad + 26;
      const a = this.phase + now * 0.0011 * this.omega;
      tx = cx + Math.cos(a) * R * (1 + 0.18 * Math.sin(now * 0.002 + this.index));
      ty = cy + Math.sin(a) * R;
    } else {
      const out =
        !this.wt ||
        this.wt.y < env.scrollY - 40 ||
        this.wt.y > env.scrollY + env.innerHeight + 40;
      if (
        out ||
        now > this.wUntil ||
        !this.wt ||
        Math.hypot(this.wt.x - this.x, this.wt.y - this.y) < 12
      ) {
        this.wt = {
          x: env.scrollX + 30 + env.rng() * Math.max(120, env.innerWidth - 70),
          y: env.scrollY + 70 + env.rng() * Math.max(120, env.innerHeight - 180),
        };
        this.wUntil = now + 1400 + env.rng() * 2200;
      }
      tx = this.wt.x;
      ty = this.wt.y;
    }

    const k = env.mode === "wander" ? 1.5 : 5;
    const max = env.mode === "wander" ? 520 : env.mode === "ring" ? 900 : 2200;
    let dvx = (tx - this.x) * k;
    let dvy = (ty - this.y) * k;
    const m = Math.hypot(dvx, dvy);
    if (m > max) {
      dvx *= max / m;
      dvy *= max / m;
    }
    const s = Math.min(1, dt * 0.006);
    this.vx += (dvx - this.vx) * s;
    this.vy += (dvy - this.vy) * s;
    this.x += (this.vx * dt) / 1000;
    this.y += (this.vy * dt) / 1000;
  }

  render() {
    this.el.style.transform = `translate3d(${this.x.toFixed(1)}px,${this.y.toFixed(1)}px,0)`;
  }

  dispose() {
    this.el.remove();
  }
}
