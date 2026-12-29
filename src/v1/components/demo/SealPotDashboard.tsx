"use client";

import { useCallback, useRef, useState } from "react";
import { useTelemetrySimulation } from "../../hooks/useTelemetrySimulation";
import type {
  ChannelConfig,
  CustomStepUpdater,
  TelemetrySimulationEngine,
} from "../../lib/telemetry";
import { EventLogPanel, SimToolbar, StatusBadge, TrendChart, type SimAction } from "./ui";

interface Thresholds {
  levelLowWarn: number;
  levelLowCrit: number;
  pressureHighWarn: number;
  pressureHighCrit: number;
  tempHighWarn: number;
  tempHighCrit: number;
}

const INITIAL_THRESHOLDS: Thresholds = {
  levelLowWarn: 42,
  levelLowCrit: 30,
  pressureHighWarn: 5.4,
  pressureHighCrit: 6.4,
  tempHighWarn: 68,
  tempHighCrit: 78,
};

const INITIAL_CHANNELS: Record<string, ChannelConfig> = {
  level: {
    label: "Seal-pot Liquid Level",
    unit: "%",
    min: 15,
    max: 100,
    normalMin: 55,
    normalMax: 85,
    warnLow: INITIAL_THRESHOLDS.levelLowWarn,
    critLow: INITIAL_THRESHOLDS.levelLowCrit,
    initial: 72.4,
    decimals: 1,
    volatility: 1.4,
  },
  pressure: {
    label: "Barrier Process Pressure",
    unit: "bar",
    min: 0.5,
    max: 8.0,
    normalMin: 3.4,
    normalMax: 4.8,
    warnHigh: INITIAL_THRESHOLDS.pressureHighWarn,
    critHigh: INITIAL_THRESHOLDS.pressureHighCrit,
    initial: 4.15,
    decimals: 2,
    volatility: 0.14,
  },
  temp: {
    label: "Seal Fluid Temperature",
    unit: "°C",
    min: 20,
    max: 95,
    normalMin: 42,
    normalMax: 58,
    warnHigh: INITIAL_THRESHOLDS.tempHighWarn,
    critHigh: INITIAL_THRESHOLDS.tempHighCrit,
    initial: 49.6,
    decimals: 1,
    volatility: 0.9,
  },
  health: {
    label: "Equipment Health Index",
    unit: "%",
    min: 20,
    max: 100,
    normalMin: 86,
    normalMax: 99,
    warnLow: 75,
    critLow: 55,
    initial: 94.0,
    decimals: 0,
    volatility: 0.8,
  },
};

function applyThresholds(engine: TelemetrySimulationEngine, t: Thresholds): void {
  const ch = engine.channels;
  ch.level.warnLow = t.levelLowWarn;
  ch.level.critLow = t.levelLowCrit;
  ch.pressure.warnHigh = t.pressureHighWarn;
  ch.pressure.critHigh = t.pressureHighCrit;
  ch.temp.warnHigh = t.tempHighWarn;
  ch.temp.critHigh = t.tempHighCrit;
}

/** Recompute the health index coherently from the three primary sensor states. */
function applyOverallCondition(engine: TelemetrySimulationEngine): void {
  const ch = engine.channels;
  const statuses = [ch.level.status, ch.pressure.status, ch.temp.status];
  const overallStatus = statuses.includes("critical")
    ? "critical"
    : statuses.includes("warning")
      ? "warning"
      : "normal";

  if (overallStatus === "critical") ch.health.value = Math.min(ch.health.value, 52);
  else if (overallStatus === "warning") ch.health.value = Math.min(ch.health.value, 74);
  else ch.health.value = Math.max(91, ch.health.value);
  ch.health.status = overallStatus;
}

export function SealPotDashboard() {
  const [timeRange, setTimeRange] = useState(50);
  const [thresholds, setThresholds] = useState<Thresholds>(INITIAL_THRESHOLDS);
  const thresholdsRef = useRef<Thresholds>(INITIAL_THRESHOLDS);

  const customStep = useCallback<CustomStepUpdater>((key, ch, eng) => {
    const t = thresholdsRef.current;
    if (key === "level") {
      ch.warnLow = t.levelLowWarn;
      ch.critLow = t.levelLowCrit;
    } else if (key === "pressure") {
      ch.warnHigh = t.pressureHighWarn;
      ch.critHigh = t.pressureHighCrit;
    } else if (key === "temp") {
      ch.warnHigh = t.tempHighWarn;
      ch.critHigh = t.tempHighCrit;
    }

    // Default mean-reverting random walk (same as the engine's built-in drift)
    const span = ch.max - ch.min;
    const vol = ch.volatility ?? span * 0.018;
    const pullToBase = (ch.initial - ch.value) * 0.045;
    const delta = (Math.random() - 0.5) * vol + pullToBase;
    const nextVal = Math.max(ch.min, Math.min(ch.max, ch.value + delta));
    ch.value = Number(nextVal.toFixed(ch.decimals ?? 1));

    // Channels are stepped in insertion order (level, pressure, temp, health),
    // so the primary sensor statuses are already current when health is reached.
    if (key === "health") {
      applyOverallCondition(eng);
    }
  }, []);

  const { engine, refresh, start, pause, setSpeed, stepNow } = useTelemetrySimulation({
    channels: INITIAL_CHANNELS,
    tickMs: 1300,
    updater: customStep,
  });

  const handleAction = (action: SimAction) => {
    if (action === "start") {
      start();
    } else if (action === "pause") {
      pause();
    } else if (action === "reset") {
      engine.reset(true);
      applyThresholds(engine, thresholdsRef.current);
      applyOverallCondition(engine);
      refresh();
    } else if (action === "warn") {
      stepNow({
        level: Math.max(thresholds.levelLowCrit + 2, thresholds.levelLowWarn - 4),
        temp: thresholds.tempHighWarn + 2.5,
      });
    } else if (action === "crit") {
      stepNow({
        level: Math.max(18, thresholds.levelLowCrit - 5),
        pressure: thresholds.pressureHighCrit + 0.45,
      });
    }
  };

  const handleThresholdChange = (key: keyof Thresholds, rawValue: string) => {
    const value = parseFloat(rawValue);
    if (Number.isNaN(value)) return;
    const next = { ...thresholdsRef.current, [key]: value };
    thresholdsRef.current = next;
    setThresholds(next);
    applyThresholds(engine, next);
    applyOverallCondition(engine);
    engine.logEvent("info", `Updated demo threshold ${key} to ${value}`);
    refresh();
  };

  const ch = engine.channels;
  const levelStatus = ch.level.status;
  const pressureStatus = ch.pressure.status;
  const tempStatus = ch.temp.status;
  const overallStatus = [levelStatus, pressureStatus, tempStatus].includes("critical")
    ? "critical"
    : [levelStatus, pressureStatus, tempStatus].includes("warning")
      ? "warning"
      : "normal";

  const activeAlarms = engine.events
    .filter((e) => e.severity === "warning" || e.severity === "critical")
    .slice(0, 5).length;
  const levelPct = Math.max(5, Math.min(100, ch.level.value));
  const vesselFillY = 150 - (levelPct / 100) * 104;
  const fluidColor =
    overallStatus === "critical" ? "#ef4444" : overallStatus === "warning" ? "#f59e0b" : "#06b6d4";

  return (
    <>
      <SimToolbar
        isRunning={engine.isRunning}
        speed={engine.speedMultiplier}
        timeRange={timeRange}
        onAction={handleAction}
        onSpeed={setSpeed}
        onRange={setTimeRange}
      />

      {/* Top Operational Context Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 mb-4">
        <div className="iiot-panel p-3 flex items-center justify-between">
          <div>
            <div className="text-[10px] uppercase tracking-wider text-slate-400">Overall Condition</div>
            <div className="mt-1">
              <StatusBadge status={overallStatus} />
            </div>
          </div>
          <span className="text-xs font-mono-tech text-slate-400">SP-104A</span>
        </div>
        <div className="iiot-panel p-3">
          <div className="text-[10px] uppercase tracking-wider text-slate-400">Monitoring Loop</div>
          <div className="text-xs font-mono-tech text-emerald-300 mt-1">
            ● {engine.isRunning ? "STREAMING (1.3s)" : "PAUSED"}
          </div>
        </div>
        <div className="iiot-panel p-3">
          <div className="text-[10px] uppercase tracking-wider text-slate-400">Recent Alarm Events</div>
          <div className="text-sm font-mono-tech font-semibold text-white mt-0.5">
            {activeAlarms} <span className="text-[10px] font-normal text-slate-400">logged</span>
          </div>
        </div>
        <div className="iiot-panel p-3">
          <div className="text-[10px] uppercase tracking-wider text-slate-400">Last Telemetry Update</div>
          <div className="text-sm font-mono-tech font-semibold text-sky-300 mt-0.5">{engine.lastUpdated}</div>
        </div>
      </div>

      {/* Large Primary KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-4">
        <div className="iiot-kpi p-3.5">
          <div className="flex items-center justify-between">
            <span className="text-[11px] text-slate-400">Seal-pot Liquid Level</span>
            <StatusBadge status={ch.level.status} />
          </div>
          <div className="text-2xl sm:text-3xl font-mono-tech font-semibold text-white mt-2">
            {ch.level.value.toFixed(1)}
            <span className="text-sm text-slate-400 ml-1">%</span>
          </div>
          <div className="text-[10px] font-mono-tech text-slate-400 mt-1">
            Demo Warn &lt; {thresholds.levelLowWarn}% • Crit &lt; {thresholds.levelLowCrit}%
          </div>
        </div>

        <div className="iiot-kpi p-3.5">
          <div className="flex items-center justify-between">
            <span className="text-[11px] text-slate-400">Process Pressure</span>
            <StatusBadge status={ch.pressure.status} />
          </div>
          <div className="text-2xl sm:text-3xl font-mono-tech font-semibold text-white mt-2">
            {ch.pressure.value.toFixed(2)}
            <span className="text-sm text-slate-400 ml-1">bar</span>
          </div>
          <div className="text-[10px] font-mono-tech text-slate-400 mt-1">
            Demo Warn &gt; {thresholds.pressureHighWarn} • Crit &gt; {thresholds.pressureHighCrit} bar
          </div>
        </div>

        <div className="iiot-kpi p-3.5">
          <div className="flex items-center justify-between">
            <span className="text-[11px] text-slate-400">Fluid Temperature</span>
            <StatusBadge status={ch.temp.status} />
          </div>
          <div className="text-2xl sm:text-3xl font-mono-tech font-semibold text-white mt-2">
            {ch.temp.value.toFixed(1)}
            <span className="text-sm text-slate-400 ml-1">°C</span>
          </div>
          <div className="text-[10px] font-mono-tech text-slate-400 mt-1">
            Demo Warn &gt; {thresholds.tempHighWarn}°C • Crit &gt; {thresholds.tempHighCrit}°C
          </div>
        </div>

        <div className="iiot-kpi p-3.5">
          <div className="flex items-center justify-between">
            <span className="text-[11px] text-slate-400">Equipment Health Index</span>
            <StatusBadge status={ch.health.status} />
          </div>
          <div className="text-2xl sm:text-3xl font-mono-tech font-semibold text-white mt-2">
            {ch.health.value.toFixed(0)}
            <span className="text-sm text-slate-400 ml-1">%</span>
          </div>
          <div className="text-[10px] font-mono-tech text-emerald-300/90 mt-1">
            3/3 Sensors Online (Simulated)
          </div>
        </div>
      </div>

      {/* Middle Row: Equipment Schematic + Real-Time Trend Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 mb-4">
        {/* Vector Seal-pot Equipment Schematic */}
        <div className="iiot-panel p-4 lg:col-span-4 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-200">
                Seal-pot Vessel Schematic
              </h3>
              <span className="text-[10px] font-mono-tech text-slate-400">Illustrative P&amp;ID</span>
            </div>
            <svg viewBox="0 0 240 190" className="w-full max-w-[240px] mx-auto block my-1">
              {/* Piping */}
              <path
                d="M22 52 H74 M166 52 H218 M120 154 V178 H195"
                fill="none"
                stroke="#475569"
                strokeWidth="4"
                strokeLinecap="round"
              />
              {/* Vessel Body */}
              <rect x="74" y="34" width="92" height="120" rx="18" fill="#0b111c" stroke="#64748b" strokeWidth="2" />
              {/* Dynamic Liquid Level Fill */}
              <clipPath id="sealpot-clip">
                <rect x="76" y="36" width="88" height="116" rx="16" />
              </clipPath>
              <rect
                x="76"
                y={Number(vesselFillY.toFixed(1))}
                width="88"
                height="120"
                fill={fluidColor}
                opacity="0.35"
                clipPath="url(#sealpot-clip)"
              />
              <line
                x1="76"
                y1={Number(vesselFillY.toFixed(1))}
                x2="164"
                y2={Number(vesselFillY.toFixed(1))}
                stroke={fluidColor}
                strokeWidth="2"
                clipPath="url(#sealpot-clip)"
              />
              {/* Sensor Callouts */}
              <circle cx="178" cy="52" r="11" fill="#0f172a" stroke="#38bdf8" strokeWidth="1.4" />
              <text x="178" y="55" textAnchor="middle" fill="#38bdf8" fontSize="8" fontFamily="JetBrains Mono">
                PT
              </text>
              <circle cx="52" cy="96" r="11" fill="#0f172a" stroke="#06b6d4" strokeWidth="1.4" />
              <text x="52" y="99" textAnchor="middle" fill="#06b6d4" fontSize="8" fontFamily="JetBrains Mono">
                LT
              </text>
              <line x1="63" y1="96" x2="74" y2="96" stroke="#06b6d4" strokeWidth="1.4" />
              <circle cx="178" cy="128" r="11" fill="#0f172a" stroke="#f59e0b" strokeWidth="1.4" />
              <text x="178" y="131" textAnchor="middle" fill="#f59e0b" fontSize="8" fontFamily="JetBrains Mono">
                TT
              </text>
              <line x1="166" y1="128" x2="167" y2="128" stroke="#f59e0b" strokeWidth="1.4" />
              <text
                x="120"
                y="98"
                textAnchor="middle"
                fill="#f8fafc"
                fontSize="13"
                fontWeight="600"
                fontFamily="JetBrains Mono"
              >
                {ch.level.value.toFixed(1)}%
              </text>
              <text x="120" y="113" textAnchor="middle" fill="#94a3b8" fontSize="9" fontFamily="JetBrains Mono">
                {ch.pressure.value.toFixed(2)} bar
              </text>
            </svg>
          </div>

          {/* Sensor Communication Health List */}
          <div className="space-y-1.5 pt-2 border-t border-slate-800 text-[11px]">
            <div className="flex items-center justify-between">
              <span className="text-slate-300">LT-101 Level Transmitter</span>
              <span className="font-mono-tech text-emerald-400">● Online</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-300">PT-102 Pressure Sensor</span>
              <span className="font-mono-tech text-emerald-400">● Online</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-300">TT-103 RTD Temp Probe</span>
              <span className="font-mono-tech text-emerald-400">● Online</span>
            </div>
          </div>
        </div>

        {/* Real-Time Trends */}
        <div className="lg:col-span-8 space-y-3">
          <div className="iiot-panel p-3.5">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-xs font-semibold text-slate-200">Real-Time Liquid Level Trend (%)</span>
              <span className="text-[10px] font-mono-tech text-cyan-300">LT-101 • Simulated Stream</span>
            </div>
            <TrendChart
              height={120}
              series={[
                {
                  label: "Level",
                  color: "#06b6d4",
                  values: ch.level.history.slice(-timeRange).map((d) => d.value),
                  min: 15,
                  max: 100,
                  decimals: 0,
                },
              ]}
            />
          </div>

          <div className="iiot-panel p-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
              <span className="text-xs font-semibold text-slate-200">
                Barrier Pressure (bar) &amp; Fluid Temperature (°C)
              </span>
              <div className="flex items-center gap-3 text-[10px] font-mono-tech">
                <span className="text-sky-400">● Pressure (bar)</span>
                <span className="text-amber-400">● Temperature (°C)</span>
              </div>
            </div>
            <TrendChart
              height={120}
              series={[
                {
                  label: "Pressure",
                  color: "#38bdf8",
                  values: ch.pressure.history.slice(-timeRange).map((d) => d.value),
                  min: 0.5,
                  max: 8.0,
                  decimals: 1,
                },
                {
                  label: "Temp",
                  color: "#f59e0b",
                  values: ch.temp.history.slice(-timeRange).map((d) => d.value),
                  min: 20,
                  max: 95,
                  decimals: 0,
                },
              ]}
            />
          </div>
        </div>
      </div>

      {/* Bottom Row: Configurable Illustrative Thresholds + Event Log */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="iiot-panel p-4 lg:col-span-5">
          <div className="flex items-center justify-between mb-2.5">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-200">
              Illustrative Demo Thresholds
            </h3>
            <span className="text-[10px] text-amber-300/90 font-mono-tech">Configurable</span>
          </div>
          <div className="grid grid-cols-2 gap-2.5 text-[11px]">
            <div>
              <label className="block text-slate-400 mb-1" htmlFor="sp-levelLowWarn">
                Level Low Warn (%)
              </label>
              <input
                id="sp-levelLowWarn"
                type="number"
                data-sp-thresh="levelLowWarn"
                value={thresholds.levelLowWarn}
                onChange={(e) => handleThresholdChange("levelLowWarn", e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 rounded px-2.5 py-1 font-mono-tech text-white"
              />
            </div>
            <div>
              <label className="block text-slate-400 mb-1" htmlFor="sp-levelLowCrit">
                Level Low Crit (%)
              </label>
              <input
                id="sp-levelLowCrit"
                type="number"
                data-sp-thresh="levelLowCrit"
                value={thresholds.levelLowCrit}
                onChange={(e) => handleThresholdChange("levelLowCrit", e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 rounded px-2.5 py-1 font-mono-tech text-white"
              />
            </div>
            <div>
              <label className="block text-slate-400 mb-1" htmlFor="sp-pressureHighWarn">
                Pressure Warn (bar)
              </label>
              <input
                id="sp-pressureHighWarn"
                type="number"
                step="0.1"
                data-sp-thresh="pressureHighWarn"
                value={thresholds.pressureHighWarn}
                onChange={(e) => handleThresholdChange("pressureHighWarn", e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 rounded px-2.5 py-1 font-mono-tech text-white"
              />
            </div>
            <div>
              <label className="block text-slate-400 mb-1" htmlFor="sp-tempHighWarn">
                Temp Warn (°C)
              </label>
              <input
                id="sp-tempHighWarn"
                type="number"
                data-sp-thresh="tempHighWarn"
                value={thresholds.tempHighWarn}
                onChange={(e) => handleThresholdChange("tempHighWarn", e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 rounded px-2.5 py-1 font-mono-tech text-white"
              />
            </div>
          </div>
          <p className="text-[10px] text-slate-500 mt-2.5">
            Note: Thresholds are illustrative simulation parameters only and do not represent plant-approved
            operating limits.
          </p>
        </div>

        <div className="iiot-panel p-4 lg:col-span-7">
          <div className="flex items-center justify-between mb-2.5">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-200">
              Simulated Alarm &amp; Event Log
            </h3>
            <span className="text-[10px] font-mono-tech text-slate-400">{engine.events.length} entries</span>
          </div>
          <EventLogPanel events={engine.events} />
        </div>
      </div>
    </>
  );
}
