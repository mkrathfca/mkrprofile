export { clamp } from "@/lib/utils";

/**
 * Virtual clock: timers, tweens and pausing all run on virtual time, so
 * playback speed and pause affect every choreographed step consistently.
 */
export function ease(k: number): number {
  return k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
}

interface Timer {
  t: number;
  res: () => void;
}

interface Tween {
  t0: number;
  dur: number;
  fn: (k: number) => void;
  res: () => void;
}

export class VirtualClock {
  vt = 0;
  private timers = new Set<Timer>();
  private tweens = new Set<Tween>();

  wait(ms: number): Promise<void> {
    return new Promise((res) => this.timers.add({ t: this.vt + ms, res }));
  }

  tween(durationMs: number, fn: (k: number) => void): Promise<void> {
    return new Promise((res) =>
      this.tweens.add({ t0: this.vt, dur: Math.max(1, durationMs), fn, res }),
    );
  }

  advance(dt: number) {
    this.vt += dt;
    for (const tm of [...this.timers]) {
      if (this.vt >= tm.t) {
        this.timers.delete(tm);
        tm.res();
      }
    }
    for (const tw of [...this.tweens]) {
      const k = Math.min(1, (this.vt - tw.t0) / tw.dur);
      tw.fn(k);
      if (k >= 1) {
        this.tweens.delete(tw);
        tw.res();
      }
    }
  }

  /** Drops pending timers/tweens without resolving them (engine is being replaced). */
  dispose() {
    this.timers.clear();
    this.tweens.clear();
  }
}
