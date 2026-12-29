"use client";

import { useCallback, useEffect, useMemo, useReducer, useRef, useState } from "react";
import {
  TelemetrySimulationEngine,
  type ChannelConfig,
  type CustomStepUpdater,
} from "../lib/telemetry";

export interface UseTelemetrySimulationOptions {
  channels: Record<string, ChannelConfig>;
  tickMs?: number;
  maxHistory?: number;
  /** Custom per-channel step logic. Omit for the default mean-reverting random walk. */
  updater?: CustomStepUpdater;
  /** Optional side effect executed after every tick (timer, reset, or manual step). */
  onTick?: (engine: TelemetrySimulationEngine) => void;
}

export interface TelemetrySimulation {
  engine: TelemetrySimulationEngine;
  /** Force a re-render (for UI-only changes that do not tick the engine). */
  refresh: () => void;
  start: () => void;
  pause: () => void;
  reset: () => void;
  setSpeed: (multiplier: number) => void;
  /**
   * Advance the simulation one step immediately. Optional `overrides` overwrite
   * channel values first (scenario buttons); an optional updater replaces the
   * configured step logic for this call only.
   */
  stepNow: (overrides?: Record<string, number>, updaterOverride?: CustomStepUpdater) => void;
}

/**
 * Bridges the imperative TelemetrySimulationEngine with React rendering.
 * The engine lives in a single state slot for the component lifetime and
 * pings a reducer after every mutation so the dashboards stay in sync.
 */
export function useTelemetrySimulation({
  channels,
  tickMs,
  maxHistory,
  updater,
  onTick,
}: UseTelemetrySimulationOptions): TelemetrySimulation {
  const [, force] = useReducer((count: number) => count + 1, 0);

  const updaterRef = useRef<CustomStepUpdater | undefined>(updater);
  const onTickRef = useRef<((engine: TelemetrySimulationEngine) => void) | undefined>(onTick);

  useEffect(() => {
    updaterRef.current = updater;
    onTickRef.current = onTick;
  });

  const [engine] = useState(
    () =>
      new TelemetrySimulationEngine({
        channels,
        tickMs,
        maxHistory,
      }),
  );

  // Wire the tick callback after mount so the engine initializer never reads
  // refs during render.
  useEffect(() => {
    engine.setTickHandler((eng) => {
      force();
      onTickRef.current?.(eng);
    });
    return () => {
      engine.setTickHandler(null);
    };
  }, [engine]);

  // Only wrap the updater when custom logic exists. Passing a wrapper for the
  // default random-walk case would bypass the engine's built-in drift logic.
  const hasCustomUpdater = typeof updater === "function";
  const stableUpdater = useMemo<CustomStepUpdater | undefined>(() => {
    if (!hasCustomUpdater) return undefined;
    return (key, ch, eng) => {
      updaterRef.current?.(key, ch, eng);
    };
  }, [hasCustomUpdater]);

  useEffect(() => {
    engine.start(stableUpdater);
    return () => {
      // Only stop the timer: the same engine is restarted under StrictMode.
      engine.stop();
    };
  }, [engine, stableUpdater]);

  const refresh = useCallback(() => {
    force();
  }, []);

  const start = useCallback(() => {
    engine.start(stableUpdater);
    force();
  }, [engine, stableUpdater]);

  const pause = useCallback(() => {
    engine.stop();
    force();
  }, [engine]);

  const reset = useCallback(() => {
    engine.reset(true);
  }, [engine]);

  const setSpeed = useCallback(
    (multiplier: number) => {
      engine.setSpeed(multiplier, stableUpdater);
      force();
    },
    [engine, stableUpdater],
  );

  const stepNow = useCallback(
    (overrides?: Record<string, number>, updaterOverride?: CustomStepUpdater) => {
      if (overrides) engine.applyValues(overrides);
      engine.step(updaterOverride ?? stableUpdater);
    },
    [engine, stableUpdater],
  );

  return { engine, refresh, start, pause, reset, setSpeed, stepNow };
}
