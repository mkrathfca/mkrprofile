let audioCtx: AudioContext | null = null;

/** Short mechanical "switch click" synthesized with the Web Audio API. */
export function playSwitchClick(turningOn = true): void {
  try {
    if (!audioCtx) {
      const AudioContextClass =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioContextClass) return;
      audioCtx = new AudioContextClass();
    }
    if (audioCtx.state === "suspended") {
      void audioCtx.resume();
    }

    const ctx = audioCtx;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(turningOn ? 1450 : 980, now);
    osc.frequency.exponentialRampToValueAtTime(160, now + 0.035);

    gain.gain.setValueAtTime(0.16, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.038);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.04);

    const osc2 = ctx.createOscillator();
    const gain2 = ctx.createGain();
    osc2.type = "sine";
    osc2.frequency.setValueAtTime(turningOn ? 2100 : 1300, now + 0.022);
    osc2.frequency.exponentialRampToValueAtTime(240, now + 0.05);

    gain2.gain.setValueAtTime(0.09, now + 0.022);
    gain2.gain.exponentialRampToValueAtTime(0.001, now + 0.052);

    osc2.connect(gain2);
    gain2.connect(ctx.destination);
    osc2.start(now + 0.022);
    osc2.stop(now + 0.055);
  } catch {
    // Graceful fallback if audio is blocked
  }
}
