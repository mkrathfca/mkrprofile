"use client";

import { CircleHelp, Pause, Play, RotateCcw, Snail, Volume2, VolumeX } from "lucide-react";
import { HUES } from "./agentConfig";
import { cn } from "@/lib/utils";
import type { HudState } from "@/types";

export interface AgentHudProps {
  hud: HudState;
  helpOpen: boolean;
  onToggle: () => void;
  onReplay: () => void;
  onSlow: () => void;
  onAuto: () => void;
  onSpeedCycle: () => void;
  onSound: () => void;
  onHelp: () => void;
}

function formatSpeed(speed: number): string {
  return `${Number.isInteger(speed) ? speed : Number.parseFloat(speed.toFixed(2))}x`;
}

export function AgentHud({
  hud,
  helpOpen,
  onToggle,
  onReplay,
  onSlow,
  onAuto,
  onSpeedCycle,
  onSound,
  onHelp,
}: AgentHudProps) {
  const pct = hud.total > 0 ? Math.min(100, Math.round((hud.done / hud.total) * 100)) : 0;

  const playLabel = hud.finished
    ? "Replay the build (R)"
    : !hud.started
      ? "Start the build (Space)"
      : hud.paused
        ? "Resume the build (Space)"
        : "Pause the build (Space)";

  return (
    <div className="hud" id="hud" data-hud role="group" aria-label="Build animation controls">
      <span className="avs" aria-hidden="true">
        {HUES.slice(0, 5).map((color) => (
          <i key={color} style={{ background: color }} />
        ))}
      </span>

      <span className="hud-item hide-s">
        <b>{hud.agents}</b> agents
      </span>
      <span className="hud-item hide-s">
        <b>{hud.done}</b> / <b>{hud.total}</b> layers
      </span>
      <span
        className="hud-bar hide-s"
        role="progressbar"
        aria-label="Build progress"
        aria-valuemin={0}
        aria-valuemax={Math.max(1, hud.total)}
        aria-valuenow={hud.done}
      >
        <i style={{ width: `${pct}%` }} />
      </span>
      <span className="st" role="status" aria-live="polite">
        {hud.status}
      </span>

      <button
        type="button"
        className="go"
        onClick={onToggle}
        aria-label={playLabel}
        title={playLabel}
      >
        {hud.finished ? (
          <RotateCcw aria-hidden="true" />
        ) : !hud.started || hud.paused ? (
          <Play aria-hidden="true" fill="currentColor" />
        ) : (
          <Pause aria-hidden="true" fill="currentColor" />
        )}
      </button>

      <button
        type="button"
        className={cn("tog slow", hud.slow && "on")}
        aria-pressed={hud.slow}
        aria-label="Slow mode, 0.5 times speed (A)"
        title="Slow mode — 0.5× (A)"
        onClick={onSlow}
      >
        <Snail aria-hidden="true" />
        <span className="btn-txt">Slow</span>
      </button>

      <button
        type="button"
        className={cn("tog auto", hud.autoOn && "on")}
        aria-pressed={hud.autoOn}
        aria-label="Auto-scroll tour"
        title={
          hud.finished
            ? "Auto glide — cruise the finished page"
            : "Auto-scroll tour on/off (HUD button)"
        }
        onClick={onAuto}
      >
        Auto
      </button>

      <button
        type="button"
        className="speed"
        onClick={onSpeedCycle}
        aria-label={`Playback speed ${formatSpeed(hud.speed)}. Click to change.`}
        title="Playback speed — click to cycle 1x → 2x → 0.5x (keys 1 / 2 / 3)"
      >
        {formatSpeed(hud.speed)}
      </button>

      <button
        type="button"
        className={cn("tog sound hide-s", !hud.soundOn && "off")}
        aria-pressed={hud.soundOn}
        aria-label={hud.soundOn ? "Mute sound (M)" : "Unmute sound (M)"}
        title={hud.soundOn ? "Sound on (M)" : "Sound off (M)"}
        onClick={onSound}
      >
        {hud.soundOn ? <Volume2 aria-hidden="true" /> : <VolumeX aria-hidden="true" />}
      </button>

      <button
        type="button"
        id="hud-help"
        className={cn("tog help", helpOpen && "on")}
        aria-expanded={helpOpen}
        aria-haspopup="dialog"
        aria-controls="shortcut-help"
        aria-label="Keyboard shortcuts (?)"
        title="Shortcuts (?)"
        onClick={onHelp}
      >
        <CircleHelp aria-hidden="true" />
      </button>

      <button
        type="button"
        className="replay"
        onClick={onReplay}
        aria-label="Replay the build (R)"
        title="Replay the build (R)"
      >
        <RotateCcw aria-hidden="true" />
      </button>
    </div>
  );
}
