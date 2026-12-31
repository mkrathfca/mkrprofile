"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AgentEngine } from "./engine/AgentEngine";
import { ACCENTS, ACCENT_ORDER, DEFAULT_AGENTS, NEUTRAL_ACCENT } from "./agentConfig";
import { AgentHud } from "./AgentHud";
import { ShortcutHelp } from "./ShortcutHelp";
import { useKeyboardShortcuts } from "@/hooks/useKeyboardShortcuts";
import { onBuildEvent } from "@/lib/buildBus";
import { clamp, cn } from "@/lib/utils";
import { profile } from "@/data/profile";
import type { AccentName, HudState } from "@/types";

type LayerMode = "pending" | "live" | "static";

const BASE_HUD: HudState = {
  status: "Ready",
  done: 0,
  total: 0,
  agents: profile.agents || DEFAULT_AGENTS,
  started: false,
  paused: false,
  finished: false,
  autoOn: true,
  slow: false,
  speed: 1,
  soundOn: profile.sound,
  clean: false,
};

function isAccentName(value: string | null): value is AccentName {
  return value !== null && (ACCENT_ORDER as string[]).includes(value);
}

/**
 * Orchestrates the signature 18-agent build:
 *  - owns the engine lifecycle (create → reset → replay without a page reload)
 *  - handles reduced-motion users with a fully built static page whose HUD can
 *    still launch the live build on request
 *  - maps keyboard shortcuts and HUD buttons to one consistent set of actions
 *  - renders the tool layer (stage, scan line, finale canvas, boot screen, HUD)
 */
export function AgentLayer() {
  const [hud, setHud] = useState<HudState>(BASE_HUD);
  const [helpOpen, setHelpOpen] = useState(false);
  const [coarse, setCoarse] = useState(false);

  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const engineRef = useRef<AgentEngine | null>(null);
  const modeRef = useRef<LayerMode>("pending");
  const hudRef = useRef<HudState>(BASE_HUD);
  const helpOpenRef = useRef(false);
  const accentRef = useRef<AccentName>(profile.accent);
  const startTimerRef = useRef<number | null>(null);
  const replayRef = useRef<() => void>(() => {});

  useEffect(() => {
    hudRef.current = hud;
  }, [hud]);

  // ─────────────────────────────────────────────────────────────── DOM reset ──

  const resetPageDom = useCallback(() => {
    const root = document.documentElement;
    root.classList.remove("is-static", "inked", "finale-on", "hiding-cursor");
    document.querySelectorAll<HTMLElement>("[data-b]").forEach((el) => {
      el.classList.remove("on");
      el.inert = false;
      if (el.dataset.b === "mega") {
        const t = el.querySelector<SVGTextElement>("text");
        if (t) t.style.strokeDashoffset = "";
      }
    });
  }, []);

  // ───────────────────────────────────────────────────────── engine lifecycle ──

  const createEngine = useCallback((speedOverride?: number) => {
    const stage = stageRef.current;
    const canvas = canvasRef.current;
    if (!stage || !canvas) return null;
    const engine = new AgentEngine({
      stage,
      canvas,
      accent: accentRef.current,
      finale: profile.finale,
      agents: profile.agents || DEFAULT_AGENTS,
      sound: hudRef.current.soundOn,
      initialSpeed: speedOverride,
      onReplay: () => replayRef.current(),
      onState: (state) => setHud(state),
    });
    engineRef.current = engine;
    return engine;
  }, []);

  const spawnEngine = useCallback(
    (opts: { autostart: boolean; speed?: number; slow?: boolean }) => {
      const engine = createEngine(opts.slow ? 0.5 : opts.speed);
      if (!engine) return null;
      modeRef.current = "live";
      engine.init();
      if (hudRef.current.clean) engine.toggleClean();
      if (opts.autostart) void engine.start();
      return engine;
    },
    [createEngine],
  );

  /** Leave reduced-motion static mode and start the real build. */
  const goLive = useCallback(
    (opts?: { slow?: boolean }) => {
      if (startTimerRef.current !== null) {
        window.clearTimeout(startTimerRef.current);
        startTimerRef.current = null;
      }
      const root = document.documentElement;
      root.classList.add("force-motion");
      root.classList.remove("is-started");
      engineRef.current?.dispose();
      engineRef.current = null;
      resetPageDom();
      root.style.setProperty("--acc", NEUTRAL_ACCENT);
      spawnEngine({
        autostart: true,
        speed: opts?.slow ? 0.5 : hudRef.current.speed || 1,
      });
    },
    [resetPageDom, spawnEngine],
  );

  /** Rebuild the whole page from scratch without reloading. */
  const replay = useCallback(() => {
    if (modeRef.current === "static") {
      goLive({ slow: hudRef.current.slow });
      return;
    }
    if (modeRef.current === "pending") return;
    if (startTimerRef.current !== null) {
      window.clearTimeout(startTimerRef.current);
      startTimerRef.current = null;
    }
    const root = document.documentElement;
    root.classList.remove("is-started");
    engineRef.current?.dispose();
    engineRef.current = null;
    resetPageDom();
    spawnEngine({
      autostart: true,
      speed: hudRef.current.speed || 1,
      slow: hudRef.current.slow,
    });
  }, [goLive, resetPageDom, spawnEngine]);

  useEffect(() => {
    replayRef.current = replay;
  }, [replay]);

  const enterStatic = useCallback(
    (query: URLSearchParams) => {
      const root = document.documentElement;
      modeRef.current = "static";
      engineRef.current?.dispose();
      engineRef.current = null;
      resetPageDom();
      if (isAccentName(query.get("accent"))) accentRef.current = query.get("accent") as AccentName;
      root.classList.add("is-static", "inked", "is-started");
      root.style.setProperty("--acc", ACCENTS[accentRef.current]);

      const total = document.querySelectorAll("[data-b]").length;
      const qAgents = Number.parseInt(query.get("agents") ?? "", 10);
      const agents = clamp(
        Number.isFinite(qAgents) && qAgents > 0 ? qAgents : profile.agents || DEFAULT_AGENTS,
        4,
        60,
      );
      const qSpeed = Number.parseFloat(query.get("speed") ?? "");
      const speed = Number.isFinite(qSpeed) && qSpeed > 0 ? clamp(qSpeed, 0.25, 4) : 1;

      setHud({
        status: "Built",
        done: total,
        total,
        agents,
        started: true,
        paused: false,
        finished: true,
        autoOn: false,
        slow: speed === 0.5,
        speed,
        soundOn: profile.sound && !query.has("mute"),
        clean: false,
      });
    },
    [resetPageDom],
  );

  // ─────────────────────────────────────────────────────────── mount / boot ──

  useEffect(() => {
    let cancelled = false;
    const root = document.documentElement;
    const query = new URLSearchParams(window.location.search);
    if (isAccentName(query.get("accent"))) accentRef.current = query.get("accent") as AccentName;

    const boot = async () => {
      try {
        await document.fonts.ready;
      } catch {
        /* fonts API can be unavailable in very old browsers */
      }
      if (cancelled) return;
      // Let the wordmark measure itself once fonts are in.
      await new Promise<void>((resolve) => {
        requestAnimationFrame(() => requestAnimationFrame(() => resolve()));
      });
      if (cancelled) return;

      if (window.matchMedia("(pointer: coarse)").matches) setCoarse(true);

      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const forced = query.has("play") || query.has("auto");
      if (reduced && !forced) {
        enterStatic(query);
        return;
      }

      modeRef.current = "live";
      const engine = spawnEngine({ autostart: false });
      if (!engine) return;

      if (profile.autostart || forced) {
        startTimerRef.current = window.setTimeout(() => {
          startTimerRef.current = null;
          if (!cancelled) void engine.start();
        }, 900);
      }
    };

    void boot();

    return () => {
      cancelled = true;
      if (startTimerRef.current !== null) {
        window.clearTimeout(startTimerRef.current);
        startTimerRef.current = null;
      }
      if (engineRef.current) {
        engineRef.current.dispose();
        engineRef.current = null;
      }
      modeRef.current = "pending";
      root.classList.remove(
        "is-static",
        "is-started",
        "force-motion",
        "inked",
        "finale-on",
        "clean-mode",
        "hiding-cursor",
      );
      resetPageDom();
    };
  }, [enterStatic, resetPageDom, spawnEngine]);

  // ───────────────────────────────────────────────────────────── HUD actions ──

  const handleToggle = useCallback(() => {
    if (modeRef.current === "static") {
      goLive({ slow: hudRef.current.slow });
      return;
    }
    engineRef.current?.toggle();
  }, [goLive]);

  const handleReplay = useCallback(() => {
    replayRef.current();
  }, []);

  const handleSlow = useCallback(() => {
    if (modeRef.current === "live" && engineRef.current) {
      engineRef.current.toggleSlow();
      return;
    }
    setHud((s) => {
      if (s.slow) {
        const restored = s.speed === 0.5 ? 1 : s.speed;
        return { ...s, slow: false, speed: restored === 0.5 ? 1 : restored };
      }
      return { ...s, slow: true, speed: 0.5 };
    });
  }, []);

  const handleSpeed = useCallback((speed: number) => {
    if (modeRef.current === "live" && engineRef.current) {
      engineRef.current.setSpeed(speed);
      return;
    }
    const next = clamp(speed, 0.25, 4);
    setHud((s) => ({ ...s, speed: next, slow: next === 0.5 }));
  }, []);

  const handleSpeedCycle = useCallback(() => {
    if (modeRef.current === "live" && engineRef.current) {
      engineRef.current.cycleSpeed();
      return;
    }
    setHud((s) => {
      const next = s.speed >= 2 ? 0.5 : s.speed >= 1 ? 2 : 1;
      return { ...s, speed: next, slow: next === 0.5 };
    });
  }, []);

  const handleAuto = useCallback(() => {
    if (modeRef.current === "live" && engineRef.current) {
      engineRef.current.toggleAuto();
      return;
    }
    // In the static built view, Auto launches the live guided build.
    goLive({});
  }, [goLive]);

  const handleSound = useCallback(() => {
    if (modeRef.current === "live" && engineRef.current) {
      engineRef.current.toggleSound();
      return;
    }
    setHud((s) => ({ ...s, soundOn: !s.soundOn }));
  }, []);

  const handleAccent = useCallback(() => {
    if (modeRef.current === "live" && engineRef.current) {
      engineRef.current.cycleAccent();
    }
    accentRef.current =
      ACCENT_ORDER[(ACCENT_ORDER.indexOf(accentRef.current) + 1) % ACCENT_ORDER.length];
    if (modeRef.current !== "live" || !engineRef.current) {
      document.documentElement.style.setProperty("--acc", ACCENTS[accentRef.current]);
      document.documentElement.classList.add("inked");
    }
  }, []);

  const handleClean = useCallback(() => {
    if (modeRef.current === "live" && engineRef.current) {
      engineRef.current.toggleClean();
    } else {
      setHud((s) => {
        const clean = !s.clean;
        document.documentElement.classList.toggle("clean-mode", clean);
        return { ...s, clean };
      });
    }
    if (helpOpenRef.current) {
      helpOpenRef.current = false;
      setHelpOpen(false);
    }
  }, []);

  const takeOver = useCallback(() => {
    engineRef.current?.takeOver();
  }, []);

  const toggleHelp = useCallback(() => {
    helpOpenRef.current = !helpOpenRef.current;
    setHelpOpen(helpOpenRef.current);
  }, []);

  const closeHelp = useCallback(() => {
    if (!helpOpenRef.current) return;
    helpOpenRef.current = false;
    setHelpOpen(false);
    requestAnimationFrame(() => {
      document.getElementById("hud-help")?.focus({ preventScroll: true });
    });
  }, []);

  useKeyboardShortcuts({
    toggle: handleToggle,
    replay: handleReplay,
    slow: handleSlow,
    setSpeed: handleSpeed,
    toggleSound: handleSound,
    cycleAccent: handleAccent,
    toggleClean: handleClean,
    toggleHelp,
    closeHelp,
    isHelpOpen: () => helpOpenRef.current,
    takeOver,
  });

  // External requests from navigation links and CTA buttons.
  useEffect(
    () =>
      onBuildEvent({
        takeover: () => engineRef.current?.takeOver(),
        replay: () => replayRef.current(),
        start: () => {
          if (modeRef.current === "static") {
            goLive({ slow: hudRef.current.slow });
            return;
          }
          const engine = engineRef.current;
          if (!engine) return;
          const state = engine.getState();
          if (!state.started) void engine.start();
          else if (state.paused) engine.toggle();
        },
      }),
    [goLive],
  );

  // ───────────────────────────────────────────────────────────────── render ──

  return (
    <>
      <div id="stage" className="tool-stage" ref={stageRef} aria-hidden="true" />
      <canvas id="swarm" className="finale-canvas" ref={canvasRef} aria-hidden="true" />
      <div className="scan" aria-hidden="true" />

      <div className={cn("boot", hud.started && "off")} aria-hidden={hud.started}>
        <div className="chip">{profile.initials}</div>
        <p>
          {coarse ? (
            <>
              Tap anywhere and <b>{hud.agents}</b> agents will build this page
            </>
          ) : (
            <>
              Click anywhere or press <kbd>Space</kbd> and {hud.agents} agents will build this page
            </>
          )}
        </p>
        <p className="boot-sub">
          {coarse ? (
            <>The help button below shows every control</>
          ) : (
            <>
              <kbd>?</kbd> shows every shortcut
            </>
          )}
        </p>
      </div>

      <AgentHud
        hud={hud}
        helpOpen={helpOpen}
        onToggle={handleToggle}
        onReplay={handleReplay}
        onSlow={handleSlow}
        onAuto={handleAuto}
        onSpeedCycle={handleSpeedCycle}
        onSound={handleSound}
        onHelp={toggleHelp}
      />

      <ShortcutHelp open={helpOpen} onClose={closeHelp} />
    </>
  );
}
