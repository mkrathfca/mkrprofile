import type { AccentName, BuildKind, BuildStatus, HudState } from "@/types";
import { clamp, ease, VirtualClock } from "./clock";
import {
  ACCENTS,
  ACCENT_ORDER,
  createAgentRoster,
  createRng,
  DEFAULT_AGENTS,
  NEUTRAL_ACCENT,
  type AgentDescriptor,
} from "../agentConfig";
import { CursorAgent, type DriftEnv, type IdleMode } from "./CursorAgent";
import { Sfx } from "./sfx";
import { FinaleSwarm } from "./swarm";

class CancelledError extends Error {
  constructor() {
    super("cancelled");
    this.name = "CancelledError";
  }
}

interface BlockItem {
  el: HTMLElement;
  kind: BuildKind;
  wire: HTMLDivElement | null;
  parent: BlockItem | null;
  finish: () => void;
  done: Promise<void>;
}

interface Block {
  el: HTMLElement;
  items: BlockItem[];
  fin: boolean;
  promise: Promise<void> | null;
  isFinale: boolean;
}

type Job = (agent: CursorAgent) => Promise<void>;

interface Waiter {
  agent: CursorAgent;
  resolve: (job: Job) => void;
}

interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface EngineOptions {
  stage: HTMLElement;
  canvas: HTMLCanvasElement;
  accent: AccentName;
  finale: string[];
  agents: number;
  sound: boolean;
  initialSpeed?: number;
  /** Called when Space / play is pressed after the build has completed. */
  onReplay: () => void;
  onState: (state: HudState) => void;
}

const SEED = 20260214;

/**
 * Imperative build engine.
 *
 * It scans [data-block] / [data-b] elements in the server-rendered page and
 * choreographs 18 cursor agents that wireframe, type and click every layer
 * into existence — then finishes with the cursor-particle swarm.
 */
export class AgentEngine {
  private readonly root = document.documentElement;
  private readonly clock = new VirtualClock();
  private readonly rng: () => number;
  private readonly sfx: Sfx;
  private readonly swarm: FinaleSwarm;
  private readonly query = new URLSearchParams(window.location.search);

  private roster: AgentDescriptor[] = [];
  private agents: CursorAgent[] = [];
  private blocks: Block[] = [];
  private heroBlocks: Block[] = [];
  private itemOf = new Map<HTMLElement, BlockItem>();
  private typing = new Map<HTMLElement, string>();

  private total = 0;
  private done = 0;
  private queue: Job[] = [];
  private waiters: Waiter[] = [];
  private visible = new Set<Block>();
  private io: IntersectionObserver | null = null;

  private rafId = 0;
  private lastFrame = 0;
  private destroyed = false;

  private started = false;
  private paused = false;
  private touring = false;
  private cruising = false;
  private finished = false;
  private autoOn = true;
  private slow = false;
  private speed = 1;
  private prevSpeed = 1;
  private clean = false;
  private soundOn: boolean;
  private accentName: AccentName;

  private tourGen = 0;
  private idleMode: IdleMode = "orbit";
  private pickPromise: Promise<void> | null = null;
  private finaleRan = false;
  private finaleActive = false;
  private status: BuildStatus = "Ready";

  private lastPointerMove = -9999;
  private cursorHideTimer = 0;
  private sfxCloseTimer = 0;
  private disposers: Array<() => void> = [];
  private state: HudState;

  constructor(private readonly opts: EngineOptions) {
    this.rng = createRng(SEED);
    this.soundOn = opts.sound && !this.query.has("mute");
    this.sfx = new Sfx(this.soundOn, this.rng);

    const qAccent = this.query.get("accent");
    this.accentName =
      qAccent && ACCENT_ORDER.includes(qAccent as AccentName)
        ? (qAccent as AccentName)
        : opts.accent;
    const qSpeed = Number.parseFloat(this.query.get("speed") ?? "");
    this.speed =
      opts.initialSpeed && Number.isFinite(opts.initialSpeed)
        ? opts.initialSpeed
        : Number.isFinite(qSpeed) && qSpeed > 0
          ? clamp(qSpeed, 0.25, 4)
          : 1;
    this.slow = this.speed === 0.5;
    this.prevSpeed = this.slow ? 1 : this.speed;

    const qAgents = Number.parseInt(this.query.get("agents") ?? "", 10);
    const count = clamp(Number.isFinite(qAgents) && qAgents > 0 ? qAgents : opts.agents || DEFAULT_AGENTS, 4, 60);

    this.state = {
      status: "Ready",
      done: 0,
      total: 0,
      agents: count,
      started: false,
      paused: false,
      finished: false,
      autoOn: true,
      slow: this.slow,
      speed: this.speed,
      soundOn: this.soundOn,
      clean: false,
    };

    const swarmStage = document.querySelector<HTMLElement>("[data-swarm-stage]");
    if (!swarmStage) throw new Error("Missing [data-swarm-stage] element");
    this.swarm = new FinaleSwarm(opts.canvas, swarmStage, this.clock, this.rng, this.sfx, () =>
      this.displayFont(),
    );
  }

  // ───────────────────────────────────────────────────────────── lifecycle ──

  init() {
    this.scanPage();
    if (this.total === 0) return;

    window.scrollTo(0, 0);
    this.root.style.setProperty("--acc", NEUTRAL_ACCENT);
    this.root.classList.remove("inked", "finale-on", "clean-mode", "hiding-cursor");
    this.opts.stage.classList.remove("ring");

    const origin = { x: window.innerWidth / 2, y: window.innerHeight / 2 };
    this.roster = createAgentRoster(this.state.agents, this.rng, origin);
    this.agents = this.roster.map(
      (desc, i) =>
        new CursorAgent(i, this.roster.length, desc, this.clock, this.rng, this.opts.stage, origin),
    );
    // Every agent runs a job loop that pulls work from the shared queue.
    for (const a of this.agents) void this.live(a);

    this.swarm.size();
    this.bindGlobalListeners();
    this.observeBlocks();

    this.bind(window, "wheel", this.onWheel, { passive: true });
    this.bind(window, "touchmove", this.onWheel, { passive: true });
    this.bind(window, "resize", this.onResize);
    this.bind(window, "pointermove", this.onPointerMove, { passive: true });
    this.bind(window, "click", this.onDocumentClick);

    this.update({ total: this.total, done: 0, agents: this.roster.length });

    this.lastFrame = performance.now();
    this.rafId = requestAnimationFrame(this.frame);
  }

  dispose() {
    if (this.destroyed) return;
    this.destroyed = true;
    cancelAnimationFrame(this.rafId);
    this.clock.dispose();
    this.io?.disconnect();
    this.io = null;
    for (const off of this.disposers) off();
    this.disposers = [];
    window.clearTimeout(this.cursorHideTimer);
    window.clearTimeout(this.sfxCloseTimer);
    this.sfxCloseTimer = 0;

    // Restore any text that was mid-typing when the engine was replaced.
    for (const [el, html] of this.typing) {
      el.innerHTML = html;
      this.itemOf.get(el)?.finish();
    }
    this.typing.clear();

    this.swarm.reset();
    this.swarm.dispose();
    this.sfx.on = false;
    this.sfx.close();
    this.opts.stage.classList.remove("ring");
    for (const a of this.agents) a.dispose();
    this.agents = [];
    this.opts.stage.replaceChildren();
    this.queue = [];
    this.waiters = [];
    this.root.classList.remove("hiding-cursor", "clean-mode");
  }

  private bind<K extends keyof WindowEventMap>(
    target: Window,
    type: K,
    listener: (ev: WindowEventMap[K]) => void,
    options?: AddEventListenerOptions,
  ) {
    target.addEventListener(type, listener, options);
    this.disposers.push(() => target.removeEventListener(type, listener, options));
  }

  private bindGlobalListeners() {
    const unlock = () => {
      if (this.sfx.hasContext) this.sfx.unlock();
    };
    const capture: AddEventListenerOptions = { capture: true, passive: true };
    window.addEventListener("pointerdown", unlock, capture);
    window.addEventListener("keydown", unlock, capture);
    this.disposers.push(() => {
      window.removeEventListener("pointerdown", unlock, capture);
      window.removeEventListener("keydown", unlock, capture);
    });
  }

  // ──────────────────────────────────────────────────────────────── scanning ──

  private scanPage() {
    const blockEls = Array.from(document.querySelectorAll<HTMLElement>("[data-block]"));
    for (const el of blockEls) {
      const candidates = [el, ...Array.from(el.querySelectorAll<HTMLElement>("[data-b]"))].filter(
        (x) => x.hasAttribute("data-b") && x.closest("[data-block]") === el,
      );
      const items: BlockItem[] = candidates.map((e) => {
        let finish: () => void = () => {};
        const promise = new Promise<void>((res) => (finish = res));
        const rawKind = e.dataset.b;
        const kind: BuildKind = rawKind === "text" || rawKind === "mega" ? rawKind : "box";
        const it: BlockItem = { el: e, kind, wire: null, parent: null, finish, done: promise };
        this.itemOf.set(e, it);
        // Unbuilt layers stay out of the tab order until the agents reveal them.
        e.inert = true;
        return it;
      });
      this.blocks.push({
        el,
        items,
        fin: false,
        promise: null,
        isFinale: el.hasAttribute("data-finale"),
      });
    }

    for (const it of this.itemOf.values()) {
      const parentEl = it.el.parentElement?.closest<HTMLElement>("[data-b]") ?? null;
      it.parent = parentEl ? (this.itemOf.get(parentEl) ?? null) : null;
      if (it.parent === it) it.parent = null;
    }

    this.heroBlocks = this.blocks.filter((b) => b.el.closest(".hero"));
    this.total = this.itemOf.size;
    this.done = 0;
  }

  private observeBlocks() {
    const vh = window.innerHeight;
    for (const b of this.blocks) {
      const r = this.rectOf(b.el);
      if (r.y < vh && r.y + r.h > 0) this.visible.add(b);
    }
    if (typeof IntersectionObserver === "undefined") return;
    this.io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const b = this.blocks.find((x) => x.el === entry.target);
          if (!b) continue;
          if (entry.isIntersecting) {
            this.visible.add(b);
            if (this.started && !this.touring && !this.finished) void this.buildBlock(b);
          } else {
            this.visible.delete(b);
          }
        }
      },
      { threshold: 0.12 },
    );
    for (const b of this.blocks) this.io.observe(b.el);
  }

  // ─────────────────────────────────────────────────────────────── HUD state ──

  private update(patch: Partial<HudState>) {
    let changed = false;
    const next = { ...this.state, ...patch } as HudState & { [k: string]: unknown };
    for (const key of Object.keys(patch) as Array<keyof HudState>) {
      if (this.state[key] !== patch[key]) {
        changed = true;
        break;
      }
    }
    this.state = next;
    if (changed && !this.destroyed) this.opts.onState(this.state);
  }

  private setStatus(status: BuildStatus) {
    this.status = status;
    if (!this.paused || status === "Paused") this.update({ status });
  }

  getState(): HudState {
    return this.state;
  }

  // ───────────────────────────────────────────────────────────── public API ──

  async start() {
    if (this.started || this.destroyed) return;
    this.started = true;
    this.sfx.unlock();
    this.root.classList.remove("is-booting");
    this.root.classList.add("is-started");
    window.scrollTo(0, 0);
    this.update({ started: true, total: this.total });
    this.setStatus("Scanning");
    this.refreshCursorPermission();
    this.sfx.whoosh();

    const scan = document.querySelector<HTMLElement>(".scan");
    if (scan) {
      scan.style.opacity = "1";
      await this.clock.tween(820, (k) => {
        scan.style.transform = `translateY(${ease(k) * window.innerHeight}px)`;
      });
      if (this.destroyed) return;
      scan.style.opacity = "0";
      scan.style.transform = "";
    } else {
      await this.clock.wait(320);
      if (this.destroyed) return;
    }

    this.idleMode = "wander";
    this.emitStarted();
    await this.clock.wait(260);
    if (this.destroyed) return;

    if (this.autoOn) {
      void this.tour();
    } else {
      for (const b of this.visible) void this.buildBlock(b);
    }
  }

  private emitStarted() {
    this.update({ started: true, total: this.total });
  }

  toggle() {
    if (this.finished) {
      this.opts.onReplay();
      return;
    }
    if (!this.started) {
      void this.start();
      return;
    }
    this.paused = !this.paused;
    if (!this.paused) this.sfx.unlock();
    const status: BuildStatus = this.paused
      ? "Paused"
      : this.touring
        ? "Touring"
        : this.autoOn
          ? "Building"
          : "Manual";
    this.update({ paused: this.paused, status });
    if (!this.paused && this.autoOn && !this.finished && !this.touring) void this.tour();
    this.refreshCursorPermission();
  }

  setSpeed(speed: number) {
    const s = clamp(speed, 0.25, 4);
    this.speed = s;
    this.slow = s === 0.5;
    if (!this.slow) this.prevSpeed = s;
    this.update({ speed: s, slow: this.slow });
  }

  cycleSpeed() {
    this.setSpeed(this.speed >= 2 ? 0.5 : this.speed >= 1 ? 2 : 1);
  }

  toggleSlow() {
    if (this.slow) {
      this.setSpeed(this.prevSpeed && this.prevSpeed !== 0.5 ? this.prevSpeed : 1);
    } else {
      this.prevSpeed = this.speed !== 0.5 ? this.speed : 1;
      this.setSpeed(0.5);
    }
  }

  toggleSound() {
    this.soundOn = !this.soundOn;
    this.sfx.on = this.soundOn;
    // Never create an AudioContext while the page is idle or finished.
    if (this.soundOn && this.started && !this.paused && !this.finished) this.sfx.unlock();
    this.update({ soundOn: this.soundOn });
  }

  toggleClean() {
    this.clean = !this.clean;
    this.root.classList.toggle("clean-mode", this.clean);
    if (this.clean) this.root.classList.remove("hiding-cursor");
    else this.refreshCursorPermission();
    this.update({ clean: this.clean });
  }

  cycleAccent() {
    const idx = ACCENT_ORDER.indexOf(this.accentName);
    this.accentName = ACCENT_ORDER[(idx + 1) % ACCENT_ORDER.length];
    this.setAccent(ACCENTS[this.accentName]);
    this.root.classList.add("inked");
  }

  private setAccent(hex: string) {
    this.root.style.setProperty("--acc", hex);
  }

  toggleAuto() {
    if (this.finished) {
      if (this.cruising) {
        this.tourGen++;
        this.cruising = false;
        this.update({ status: "Done" });
        this.refreshCursorPermission();
      } else {
        void this.cruise();
      }
      return;
    }
    this.autoOn = !this.autoOn;
    this.update({ autoOn: this.autoOn });
    if (!this.started) return;
    if (!this.autoOn) {
      if (this.touring || this.cruising) {
        this.tourGen++;
        this.touring = false;
        this.cruising = false;
        this.update({ status: this.paused ? "Paused" : "Manual" });
        this.refreshCursorPermission();
        for (const b of this.visible) void this.buildBlock(b);
      }
      return;
    }
    if (!this.touring && !this.cruising) void this.tour();
  }

  /** Manual interaction (scroll / nav click): autopilot yields to the visitor. */
  takeOver() {
    if (!this.started || this.finished) {
      if (this.cruising) {
        this.tourGen++;
        this.cruising = false;
        this.update({ status: "Done" });
        this.refreshCursorPermission();
      }
      return;
    }
    if (!this.touring && !this.autoOn) return;
    this.tourGen++;
    this.touring = false;
    this.cruising = false;
    this.autoOn = false;
    this.update({ autoOn: false, status: this.paused ? "Paused" : "Manual" });
    this.refreshCursorPermission();
    for (const b of this.visible) void this.buildBlock(b);
  }

  // ──────────────────────────────────────────────────────────────── events ──

  private onWheel = () => {
    if (this.started && !this.finished) this.takeOver();
  };

  private onResize = () => {
    this.swarm.size();
  };

  private onPointerMove = (e: PointerEvent) => {
    this.swarm.setMouse(e.clientX, e.clientY, performance.now());
    this.lastPointerMove = performance.now();
    this.root.classList.remove("hiding-cursor");
    if (this.cursorAllowed()) this.scheduleCursorHide();
  };

  private onDocumentClick = (e: MouseEvent) => {
    if (this.started || this.destroyed) return;
    const target = e.target as Element | null;
    if (target?.closest("[data-hud], [data-no-start]")) return;
    // On fine-pointer devices the boot screen asks for Space (or the HUD Play
    // button). Ignore stray content clicks so the idle landing page stays
    // silent; coarse/touch devices keep tap-anywhere to start.
    if (window.matchMedia("(pointer: fine)").matches) return;
    void this.start();
  };

  /** Close the WebAudio session shortly after a build/finale fully settles. */
  private scheduleSfxClose() {
    window.clearTimeout(this.sfxCloseTimer);
    this.sfxCloseTimer = window.setTimeout(() => {
      this.sfxCloseTimer = 0;
      if (this.destroyed) return;
      // Let the finale finish its words and chord before releasing the context.
      if (this.finaleActive) {
        this.scheduleSfxClose();
        return;
      }
      this.sfx.close();
    }, 1600);
  }

  private cursorAllowed() {
    return (
      this.started &&
      !this.paused &&
      !this.finished &&
      (this.touring || this.cruising) &&
      !this.clean &&
      !this.destroyed
    );
  }

  private scheduleCursorHide() {
    window.clearTimeout(this.cursorHideTimer);
    this.cursorHideTimer = window.setTimeout(() => {
      if (this.cursorAllowed()) this.root.classList.add("hiding-cursor");
    }, 1300);
  }

  private refreshCursorPermission() {
    window.clearTimeout(this.cursorHideTimer);
    if (!this.cursorAllowed()) {
      this.root.classList.remove("hiding-cursor");
      return;
    }
    if (performance.now() - this.lastPointerMove > 1300) {
      this.root.classList.add("hiding-cursor");
    } else {
      this.scheduleCursorHide();
    }
  }

  // ──────────────────────────────────────────────────────────────── main loop ──

  private frame = (now: number) => {
    if (this.destroyed) return;
    const dt = Math.min(50, now - this.lastFrame);
    this.lastFrame = now;

    if (!this.paused) {
      this.clock.advance(dt * this.speed);
      if (this.destroyed) return;
      const driftDt = dt * Math.min(2, this.speed);
      const env = this.driftEnv();
      for (const a of this.agents) if (a.idle) a.drift(driftDt, now, env);
    }
    this.swarm.step(this.paused ? 0 : dt, now, this.speed);
    for (const a of this.agents) a.render();

    this.rafId = requestAnimationFrame(this.frame);
  };

  private driftEnv(): DriftEnv {
    return {
      mode: this.idleMode,
      scrollX: window.scrollX,
      scrollY: window.scrollY,
      innerWidth: window.innerWidth,
      innerHeight: window.innerHeight,
      rng: this.rng,
      ringRect: () => {
        // The 18 agents gather around the primary contact button (the replay
        // button when no contact links are configured yet).
        const el =
          document.querySelector<HTMLElement>(".contact .cta .btn.pri") ??
          document.querySelector<HTMLElement>(".contact .cta .btn") ??
          document.querySelector<HTMLElement>(".contact h2");
        return el ? this.rectOf(el) : null;
      },
    };
  }

  private displayFont(): string {
    const tx = document.querySelector<SVGTextElement>(".mega text");
    if (tx) {
      const fam = getComputedStyle(tx).fontFamily;
      if (fam) return fam;
    }
    return getComputedStyle(this.root).getPropertyValue("--display").trim() || "sans-serif";
  }

  private maxScroll() {
    return Math.max(0, this.root.scrollHeight - window.innerHeight);
  }

  private rectOf(el: Element): Rect {
    const r = el.getBoundingClientRect();
    return { x: r.left + window.scrollX, y: r.top + window.scrollY, w: r.width, h: r.height };
  }

  // ─────────────────────────────────────────────────────────────── job queue ──

  private enqueue(job: Job, at?: { x: number; y: number }, prefer?: CursorAgent) {
    if (this.waiters.length) {
      let best = 0;
      let bestDist = Infinity;
      this.waiters.forEach((w, i) => {
        const d =
          prefer === w.agent
            ? -1
            : at
              ? Math.hypot(w.agent.x - at.x, w.agent.y - at.y)
              : 0;
        if (d < bestDist) {
          bestDist = d;
          best = i;
        }
      });
      this.waiters.splice(best, 1)[0].resolve(job);
    } else {
      this.queue.push(job);
    }
  }

  private dispatch(fn: Job, at?: { x: number; y: number }, prefer?: CursorAgent): Promise<void> {
    return new Promise<void>((resolveJob) => {
      this.enqueue(async (agent) => {
        try {
          await fn(agent);
        } catch (err) {
          if (!(err instanceof CancelledError)) console.error(err);
        }
        resolveJob();
      }, at, prefer);
    });
  }

  private async live(agent: CursorAgent) {
    while (!this.destroyed) {
      const job =
        this.queue.shift() ||
        (await new Promise<Job>((res) => this.waiters.push({ agent, resolve: res })));
      if (this.destroyed) return;
      agent.idle = false;
      try {
        await job(agent);
      } catch (err) {
        if (!(err instanceof CancelledError)) console.error(err);
      }
      if (this.destroyed) return;
      agent.setMode("arrow");
      agent.idle = true;
    }
  }

  // ──────────────────────────────────────────────────────────────── tour ──

  private scrollToY(y: number, dur: number, gen: number): Promise<void> {
    const from = window.scrollY;
    const to = clamp(y, 0, this.maxScroll());
    if (Math.abs(to - from) < 2) return Promise.resolve();
    return this.clock.tween(dur, (k) => {
      if (gen === this.tourGen) window.scrollTo(0, from + (to - from) * ease(k));
    });
  }

  private async tour() {
    const my = ++this.tourGen;
    const alive = () => my === this.tourGen && !this.destroyed;
    this.touring = true;
    this.update({ status: this.paused ? "Paused" : window.scrollY > 10 ? "Touring" : "Building" });
    this.refreshCursorPermission();

    for (let i = 0; i < this.blocks.length; ) {
      const vh = window.innerHeight;
      const top = this.rectOf(this.blocks[i].el).y;
      let j = i;
      let bottom = top + this.rectOf(this.blocks[i].el).h;
      while (j + 1 < this.blocks.length) {
        const r = this.rectOf(this.blocks[j + 1].el);
        if (r.y + r.h > top + vh - 62) break;
        j++;
        bottom = Math.max(bottom, r.y + r.h);
      }
      const gh = bottom - top;
      const first = i === 0;
      const target = first
        ? 0
        : gh < vh - 120
          ? top - Math.min((vh - 96 - gh) / 2, vh * 0.16)
          : top - 24;
      const group = this.blocks.slice(i, j + 1).filter((b) => !b.fin);

      if (group.length) {
        if (!this.paused) this.update({ status: first ? "Building" : "Touring" });
        const dist = Math.abs(target - window.scrollY);
        const sc = this.scrollToY(target, clamp(dist * 1.5, 500, 1500), my);
        if (!first) {
          await this.clock.wait(320);
          if (!alive()) return;
        }
        const builds = group.map((b, k) =>
          this.clock.wait(k * 130).then(() => (alive() ? this.buildBlock(b) : undefined)),
        );
        const tall =
          gh > vh - 40
            ? sc
                .then(() => this.clock.wait(900))
                .then(() => (alive() ? this.scrollToY(bottom - vh + 110, 2600, my) : undefined))
            : null;
        await Promise.all([sc, ...(tall ? [tall] : []), ...builds]);
        if (!alive()) return;
        if (first) {
          await this.ensurePick();
          if (!alive()) return;
        }
        await this.clock.wait(first ? 950 : 620);
        if (!alive()) return;
      }
      i = j + 1;
    }

    if (!alive()) return;
    this.touring = false;
    this.finished = true;
    this.update({ status: "Done", finished: true });
    this.scheduleSfxClose();
    this.refreshCursorPermission();
  }

  private async cruise() {
    const my = ++this.tourGen;
    this.cruising = true;
    this.update({ status: "Gliding" });
    this.refreshCursorPermission();
    await this.scrollToY(0, 900, my);
    if (my !== this.tourGen || this.destroyed) return;
    await this.clock.wait(450);
    if (my !== this.tourGen || this.destroyed) return;
    // Glide from the top down to the contact view — stop there instead of
    // scrolling past the final CTA into the footer.
    const contact = document.querySelector<HTMLElement>("#contact");
    let d = this.maxScroll();
    if (contact) {
      const r = this.rectOf(contact);
      d = clamp(r.y + r.h - window.innerHeight, 0, d);
    }
    await this.clock.tween(Math.max(900, d / 0.17), (k) => {
      if (my === this.tourGen) window.scrollTo(0, d * k);
    });
    if (my !== this.tourGen || this.destroyed) return;
    this.cruising = false;
    this.update({ status: "Done" });
    this.refreshCursorPermission();
  }

  // ─────────────────────────────────────────────────────────── building blocks ──

  private buildBlock(b: Block): Promise<void> {
    if (b.promise) return b.promise;
    b.promise = (async () => {
      const at = (it: BlockItem) => {
        const r = this.rectOf(it.el);
        return { x: r.x, y: r.y };
      };
      const p1: Promise<void>[] = [];
      for (const it of b.items) {
        p1.push(this.dispatch((a) => this.wireJob(a, it), at(it)));
        await this.clock.wait(42);
        if (this.destroyed) return;
      }
      await Promise.all(p1);
      if (this.destroyed) return;
      await this.clock.wait(240);
      if (this.destroyed) return;

      const p2: Promise<void>[] = [];
      for (const it of b.items) {
        p2.push(this.dispatch((a) => this.resolveJob(a, it), at(it)));
        await this.clock.wait(64);
        if (this.destroyed) return;
      }
      await Promise.all(p2);
      if (this.destroyed) return;

      b.fin = true;
      if (this.heroBlocks.length > 0 && this.heroBlocks.every((x) => x.fin)) void this.ensurePick();
      if (b.isFinale) void this.finale();

      if (!this.autoOn && !this.finished && this.blocks.every((x) => x.fin)) {
        this.finished = true;
        this.update({ status: "Done", finished: true });
        this.scheduleSfxClose();
        this.refreshCursorPermission();
      }
    })();
    return b.promise;
  }

  private mkWire(r: Rect): HTMLDivElement {
    const w = document.createElement("div");
    w.className = "wire" + (r.w < 46 ? " sm" : "");
    w.innerHTML = "<u></u><u></u><u></u><u></u><em></em>";
    w.style.cssText = `left:${r.x}px;top:${r.y}px;width:0;height:0`;
    this.opts.stage.appendChild(w);
    return w;
  }

  private async wireJob(a: CursorAgent, it: BlockItem) {
    const r = this.rectOf(it.el);
    await a.moveTo(r.x, r.y);
    if (this.destroyed) throw new CancelledError();
    a.setMode("cross");
    const w = (it.wire = this.mkWire(r));
    const dim = w.lastElementChild as HTMLElement;
    const sx = a.x;
    const sy = a.y;
    await this.clock.tween(clamp(150 + Math.hypot(r.w, r.h) * 0.3, 190, 560), (k) => {
      const e = ease(k);
      a.x = sx + r.w * e;
      a.y = sy + r.h * e;
      w.style.width = `${r.w * e}px`;
      w.style.height = `${r.h * e}px`;
      dim.textContent = `${Math.round(r.w * e)} × ${Math.round(r.h * e)}`;
    });
    if (this.destroyed) throw new CancelledError();
    this.sfx.tick();
    a.setMode("arrow");
  }

  private splitChars(el: HTMLElement) {
    const orig = el.innerHTML;
    const spans: HTMLSpanElement[] = [];
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    const nodes: Text[] = [];
    while (walker.nextNode()) nodes.push(walker.currentNode as Text);
    for (const node of nodes) {
      // Keep the character spans inside a single wrapper: if the typed element is
      // a flex/grid container, bare character spans would each become a layout
      // item and briefly blow up the element width while the build runs.
      const wrap = document.createElement("span");
      wrap.className = "ch-wrap";
      for (const ch of node.textContent ?? "") {
        const s = document.createElement("span");
        s.className = "ch";
        s.textContent = ch;
        wrap.appendChild(s);
        spans.push(s);
      }
      node.replaceWith(wrap);
    }
    return { orig, spans };
  }

  private async typeIn(el: HTMLElement, a: CursorAgent) {
    const { orig, spans } = this.splitChars(el);
    this.typing.set(el, orig);
    const n = spans.length;
    el.classList.add("on");
    let shown = 0;
    await this.clock.tween(clamp(n * 15, 170, 980), (k) => {
      const upto = Math.round(k * n);
      if (upto <= shown) return;
      for (let i = shown; i < upto; i++) spans[i]?.classList.add("v");
      shown = upto;
      const last = spans[upto - 1];
      if (last) {
        const r = last.getBoundingClientRect();
        if (r.height) {
          a.x = r.right + window.scrollX + 2;
          a.y = r.top + r.height / 2 + window.scrollY;
        }
      }
      this.sfx.tick();
    });
    if (this.destroyed) throw new CancelledError();
    el.innerHTML = orig;
    this.typing.delete(el);
  }

  private async resolveJob(a: CursorAgent, it: BlockItem) {
    if (it.parent) {
      await it.parent.done;
      if (this.destroyed) throw new CancelledError();
    }
    const el = it.el;
    const kind = it.kind;
    const r = this.rectOf(el);

    if (r.w === 0 && r.h === 0) {
      // Element is hidden (display:none) at this breakpoint — reveal it silently.
      el.classList.add("on");
      el.inert = false;
      this.completeItem(it);
      return;
    }

    if (kind === "text") {
      await a.moveTo(r.x + 3, r.y + Math.min(r.h / 2, 14));
      if (this.destroyed) throw new CancelledError();
      a.setMode("ibeam");
      it.wire?.classList.add("edit");
      await this.typeIn(el, a);
    } else if (kind === "mega") {
      await a.moveTo(r.x + r.w * (0.2 + this.rng() * 0.6), r.y + r.h * 0.5);
      if (this.destroyed) throw new CancelledError();
      a.click();
      el.classList.add("on");
      this.sfx.whoosh();
      const t = el.querySelector<SVGTextElement>("text");
      if (t) {
        it.wire?.classList.add("edit");
        void this.clock.tween(1500, (k) => {
          t.style.strokeDashoffset = `${2400 * (1 - ease(k))}`;
        });
      }
      await this.clock.wait(260);
      if (this.destroyed) throw new CancelledError();
    } else {
      await a.moveTo(r.x + r.w * (0.25 + this.rng() * 0.5), r.y + r.h * (0.3 + this.rng() * 0.4));
      if (this.destroyed) throw new CancelledError();
      a.click();
      el.classList.add("on");
      await this.clock.wait(110);
      if (this.destroyed) throw new CancelledError();
    }

    const w = it.wire;
    if (w) {
      w.classList.add("out");
      window.setTimeout(() => w.remove(), 200);
      it.wire = null;
    }
    el.inert = false;
    this.completeItem(it);
  }

  private completeItem(it: BlockItem) {
    this.done++;
    this.update({ done: this.done });
    this.sfx.pop(this.done / Math.max(1, this.total));
    it.finish();
  }

  // ───────────────────────────────────────────────────────── accent picker ──

  private ensurePick(): Promise<void> {
    if (!this.pickPromise) this.pickPromise = this.pickColour();
    return this.pickPromise;
  }

  private async pickColour() {
    const nameEl = document.querySelector<HTMLElement>(".name");
    if (!nameEl || this.destroyed) return;
    const anchor = this.rectOf(nameEl);
    const final = this.accentName;
    const order = ACCENT_ORDER.filter((n) => n !== final).slice(0, 2).concat(final);

    const picker = document.createElement("div");
    picker.className = "picker";
    picker.innerHTML = ACCENT_ORDER.map(
      (n) => `<i data-n="${n}" style="background:${ACCENTS[n]}"></i>`,
    ).join("");
    picker.style.left = `${anchor.x + anchor.w + 18}px`;
    picker.style.top = `${anchor.y + 6}px`;
    this.opts.stage.appendChild(picker);
    if (anchor.x + anchor.w + 18 + 160 > window.innerWidth) {
      picker.style.left = `${anchor.x}px`;
      picker.style.top = `${anchor.y + anchor.h + 12}px`;
    }
    await this.clock.wait(60);
    if (this.destroyed) return;
    picker.classList.add("show");

    const job = this.dispatch(
      async (a) => {
        for (const n of order) {
          const sw = picker.querySelector<HTMLElement>(`[data-n="${n}"]`);
          if (!sw) continue;
          const r = this.rectOf(sw);
          await a.moveTo(r.x + r.w / 2, r.y + r.h / 2, { dur: 300 });
          if (this.destroyed) throw new CancelledError();
          picker.querySelectorAll<HTMLElement>("i").forEach((i) => i.classList.toggle("sel", i === sw));
          this.setAccent(ACCENTS[n]);
          if (n === final) this.root.classList.add("inked");
          this.sfx.pop(n === final ? 0.9 : 0.4);
          await this.clock.wait(n === final ? 120 : 330);
          if (this.destroyed) throw new CancelledError();
        }
        a.click();
        this.sfx.chord();
        await this.clock.wait(420);
      },
      { x: anchor.x + anchor.w, y: anchor.y },
      this.agents[2],
    );
    await job;
    if (this.destroyed) return;
    picker.classList.remove("show");
    window.setTimeout(() => picker.remove(), 260);
  }

  // ────────────────────────────────────────────────────────────────── finale ──

  private async finale() {
    if (this.finaleRan || this.destroyed) return;
    this.finaleRan = true;
    this.finaleActive = true;
    await this.clock.wait(350);
    if (this.destroyed) return;
    this.root.classList.add("finale-on");
    await this.swarm.play(this.opts.finale, () => {
      if (this.destroyed) return;
      this.idleMode = "ring";
      this.opts.stage.classList.add("ring");
    });
    this.finaleActive = false;
    if (!this.destroyed) this.scheduleSfxClose();
  }
}
