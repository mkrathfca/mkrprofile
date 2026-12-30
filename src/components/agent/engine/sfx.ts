type Ctor = typeof AudioContext;

/**
 * Tiny WebAudio synth for build sounds: cursor ticks, completion pops, a chord
 * for the finale. No audio assets are loaded.
 */
export class Sfx {
  on: boolean;
  private ctx: AudioContext | null = null;
  private out: GainNode | null = null;
  private lastTick = 0;

  constructor(on: boolean, private rng: () => number) {
    this.on = on;
  }

  /** True once an AudioContext has been created (user gesture unlocked audio). */
  get hasContext(): boolean {
    return this.ctx !== null;
  }

  unlock() {
    if (this.ctx) {
      if (this.ctx.state === "suspended") void this.ctx.resume().catch(() => {});
      return;
    }
    try {
      const w = window as Window & { webkitAudioContext?: Ctor };
      const AudioCtor = window.AudioContext || w.webkitAudioContext;
      if (!AudioCtor) return;
      this.ctx = new AudioCtor();
      this.out = this.ctx.createGain();
      this.out.gain.value = 0.5;
      this.out.connect(this.ctx.destination);
    } catch {
      this.ctx = null;
      this.out = null;
    }
  }

  /** Release the AudioContext so no idle audio session survives the build. */
  close() {
    const ctx = this.ctx;
    this.ctx = null;
    this.out = null;
    if (!ctx) return;
    try {
      void ctx.close().catch(() => {});
    } catch {
      /* already closed */
    }
  }

  private tone(
    freq: number,
    dur = 0.13,
    type: OscillatorType = "triangle",
    vol = 0.07,
    when = 0,
  ) {
    if (!this.on || !this.ctx || this.ctx.state !== "running" || !this.out) return;
    const t = this.ctx.currentTime + when;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    gain.gain.setValueAtTime(0, t);
    gain.gain.linearRampToValueAtTime(vol, t + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(gain);
    gain.connect(this.out);
    osc.start(t);
    osc.stop(t + dur + 0.02);
  }

  tick() {
    const n = typeof performance !== "undefined" ? performance.now() : 0;
    if (n - this.lastTick < 34) return;
    this.lastTick = n;
    this.tone(1700 + this.rng() * 600, 0.025, "square", 0.012);
  }

  pop(progress: number) {
    const scale = [0, 2, 4, 7, 9];
    const step = Math.floor(progress * 12) + Math.floor(this.rng() * 3);
    const semis = scale[step % 5] + 12 * Math.floor(step / 5);
    this.tone(220 * Math.pow(2, semis / 12), 0.16, "triangle", 0.06);
  }

  chord() {
    [0, 4, 7, 12, 16].forEach((s, i) =>
      this.tone(330 * Math.pow(2, s / 12), 0.9, "triangle", 0.05, i * 0.07),
    );
  }

  whoosh() {
    this.tone(180, 0.5, "sawtooth", 0.02);
    this.tone(90, 0.6, "sine", 0.06);
  }
}
