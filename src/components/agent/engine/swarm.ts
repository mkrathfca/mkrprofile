import { HUES } from "../agentConfig";
import type { VirtualClock } from "./clock";
import type { Sfx } from "./sfx";

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  tx: number;
  ty: number;
  k: number;
  c: string;
  s: number;
  ph: number;
}

const HEART = "♥";

/**
 * Signature finale: hundreds of tiny cursor particles fly in from the edges
 * and spell out words above the contact heading, then drift away.
 */
export class FinaleSwarm {
  private particles: Particle[] = [];
  private on = false;
  private dpr = 1;
  private mouse = { x: -999, y: -999, t: -9999 };
  private readonly path = new Path2D("M0 0v15l4.2-3.8 2.8 6.6 2.4-1-2.8-6.5h5.6z");

  constructor(
    private readonly canvas: HTMLCanvasElement,
    private readonly stageEl: HTMLElement,
    private readonly clock: VirtualClock,
    private readonly rng: () => number,
    private readonly sfx: Sfx,
    private readonly fontFamily: () => string,
  ) {}

  size() {
    const d = Math.min(2, typeof window !== "undefined" ? window.devicePixelRatio || 1 : 1);
    this.canvas.width = Math.max(1, Math.round(window.innerWidth * d));
    this.canvas.height = Math.max(1, Math.round(window.innerHeight * d));
    this.dpr = d;
  }

  setMouse(clientX: number, clientY: number, time: number) {
    this.mouse = { x: clientX, y: clientY, t: time };
  }

  private points(word: string, n: number): Array<[number, number]> {
    const r = this.stageEl.getBoundingClientRect();
    const W = Math.max(2, Math.round(r.width));
    const H = Math.max(2, Math.round(r.height));
    const c = document.createElement("canvas");
    c.width = W;
    c.height = H;
    const x = c.getContext("2d", { willReadFrequently: true });
    if (!x) {
      return Array.from({ length: n }, () => [W / 2, H / 2] as [number, number]);
    }
    x.fillStyle = "#fff";

    if (word === HEART) {
      const s = H * 0.42;
      x.translate(W / 2, H * 0.5);
      x.beginPath();
      for (let t = 0; t <= Math.PI * 2 + 0.01; t += 0.05) {
        const px = 16 * Math.pow(Math.sin(t), 3);
        const py = -(
          13 * Math.cos(t) -
          5 * Math.cos(2 * t) -
          2 * Math.cos(3 * t) -
          Math.cos(4 * t)
        );
        x.lineTo((px * s) / 16, (py * s) / 16);
      }
      x.fill();
    } else {
      let fs = H * 1.04;
      x.font = `900 ${fs}px ${this.fontFamily()}`;
      const m = x.measureText(word);
      if (m.width > W * 0.9) {
        fs *= (W * 0.9) / m.width;
        x.font = `900 ${fs}px ${this.fontFamily()}`;
      }
      x.textAlign = "center";
      x.textBaseline = "alphabetic";
      const mm = x.measureText(word);
      x.fillText(word, W / 2, H / 2 + mm.actualBoundingBoxAscent / 2 - 6);
    }

    const data = x.getImageData(0, 0, W, H).data;
    const raw: Array<[number, number]> = [];
    let area = 0;
    for (let py = 0; py < H; py += 2) {
      for (let px = 0; px < W; px += 2) {
        if (data[(py * W + px) * 4 + 3] > 128) area += 4;
      }
    }
    const step = Math.max(2, Math.sqrt(area / n) * 0.98);
    for (let py = step / 2, row = 0; py < H; py += step, row++) {
      for (let px = row % 2 ? step / 2 : 0; px < W; px += step) {
        if (data[((py | 0) * W + (px | 0)) * 4 + 3] > 128) raw.push([px, py]);
      }
    }
    // Fisher–Yates with the seeded PRNG so every run spells identically.
    for (let i = raw.length - 1; i > 0; i--) {
      const k = Math.floor(this.rng() * (i + 1));
      [raw[i], raw[k]] = [raw[k], raw[i]];
    }
    const out: Array<[number, number]> = [];
    for (let i = 0; i < n; i++) {
      const p = raw[i % Math.max(1, raw.length)] ?? [W / 2, H / 2];
      const jitter = i >= raw.length ? (this.rng() * 2 - 1) * 3 : 0;
      out.push([p[0] - 3 + jitter, p[1] - 5 + jitter]);
    }
    return out;
  }

  private shape(word: string) {
    const pts = this.points(word, this.particles.length);
    this.particles.forEach((p, i) => {
      p.tx = pts[i][0];
      p.ty = pts[i][1];
      p.vx += this.rng() * 840 - 420;
      p.vy += this.rng() * 840 - 420;
    });
  }

  async play(words: string[], onFinished?: () => void): Promise<void> {
    if (!words.length) return;
    this.size();
    const W = window.innerWidth;
    const H = window.innerHeight;
    const n = W < 700 ? 380 : 760;
    this.particles = [];
    for (let i = 0; i < n; i++) {
      const side = Math.floor(this.rng() * 4);
      const x = side === 0 ? -30 : side === 1 ? W + 30 : this.rng() * W;
      const y = side === 2 ? -30 : side === 3 ? H + 30 : this.rng() * H;
      this.particles.push({
        x,
        y,
        vx: 0,
        vy: 0,
        tx: 0,
        ty: 0,
        k: 20 + this.rng() * 26,
        c: HUES[i % HUES.length],
        s: W < 700 ? 0.36 + this.rng() * 0.14 : 0.46 + this.rng() * 0.18,
        ph: this.rng() * 6.28,
      });
    }
    this.on = true;

    for (let i = 0; i < words.length; i++) {
      this.shape(words[i]);
      this.sfx.whoosh();
      const last = i === words.length - 1;
      await this.clock.wait(last ? 700 : i === 0 ? 2300 : 1700);
      if (last) {
        this.sfx.chord();
        onFinished?.();
      }
    }
  }

  step(dtMs: number, now: number, speed: number) {
    if (!this.on) return;
    const ctx = this.canvas.getContext("2d");
    if (!ctx) return;
    const d = this.dpr;
    const r = this.stageEl.getBoundingClientRect();
    const h = Math.min(0.032, (dtMs / 1000) * Math.max(1, speed * 0.8));

    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

    for (const p of this.particles) {
      const tx = r.left + p.tx + Math.sin(now * 0.002 + p.ph) * 1.6;
      const ty = r.top + p.ty + Math.cos(now * 0.0017 + p.ph) * 1.6;
      let ax = (tx - p.x) * p.k - p.vx * 8.2;
      let ay = (ty - p.y) * p.k - p.vy * 8.2;
      const mx = p.x - this.mouse.x;
      const my = p.y - this.mouse.y;
      const md = mx * mx + my * my;
      if (md < 9000 && now - this.mouse.t < 2200) {
        const f = ((9000 - md) * 0.9) / (Math.sqrt(md) + 1);
        ax += mx * f;
        ay += my * f;
      }
      p.vx += ax * h;
      p.vy += ay * h;
      p.x += p.vx * h;
      p.y += p.vy * h;

      ctx.setTransform(d * p.s, 0, 0, d * p.s, p.x * d, p.y * d);
      ctx.fillStyle = p.c;
      ctx.fill(this.path);
      ctx.lineWidth = 1.1;
      ctx.strokeStyle = "rgba(255,255,255,.85)";
      ctx.stroke(this.path);
    }
  }

  reset() {
    this.on = false;
    this.particles = [];
    const ctx = this.canvas.getContext("2d");
    if (ctx) {
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    }
  }

  dispose() {
    this.on = false;
    this.particles = [];
  }
}
