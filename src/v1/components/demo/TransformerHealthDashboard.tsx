"use client";

import { useCallback, useState } from "react";
import { useTelemetrySimulation } from "../../hooks/useTelemetrySimulation";
import type {
  ChannelConfig,
  ChannelStatus,
  CustomStepUpdater,
} from "../../lib/telemetry";
import { EventLogPanel, SimToolbar, StatusBadge, TrendChart, type SimAction } from "./ui";

const DISCLAIMER =
  "SIMULATED TELEMETRY — DEMONSTRATION ONLY — NOT CONNECTED TO LIVE EQUIPMENT";

/** Illustrative demo limits — not manufacturer or plant-approved values. */
const DEMO_LIMITS = {
  oilWarn: 85,
  oilCrit: 95,
  windingWarn: 105,
  windingCrit: 118,
  loadWarn: 92,
  loadCrit: 105,
};

const TRANSFORMER_CHANNELS: Record<string, ChannelConfig> = {
  loadPct: {
    label: "Transformer Load",
    unit: "%",
    min: 0,
    max: 120,
    normalMin: 35,
    normalMax: 80,
    warnHigh: DEMO_LIMITS.loadWarn,
    critHigh: DEMO_LIMITS.loadCrit,
    initial: 64.0,
    decimals: 1,
    volatility: 1.5,
  },
  oilTemp: {
    label: "Top-Oil Temperature",
    unit: "°C",
    min: 25,
    max: 112,
    normalMin: 45,
    normalMax: 75,
    warnHigh: DEMO_LIMITS.oilWarn,
    critHigh: DEMO_LIMITS.oilCrit,
    initial: 63.5,
    decimals: 1,
    volatility: 0.8,
  },
  windingTemp: {
    label: "Winding Temperature",
    unit: "°C",
    min: 30,
    max: 132,
    normalMin: 55,
    normalMax: 90,
    warnHigh: DEMO_LIMITS.windingWarn,
    critHigh: DEMO_LIMITS.windingCrit,
    initial: 76.2,
    decimals: 1,
    volatility: 0.9,
  },
  health: {
    label: "Transformer Health Index",
    unit: "%",
    min: 20,
    max: 100,
    normalMin: 86,
    normalMax: 99,
    warnLow: 75,
    critLow: 55,
    initial: 96,
    decimals: 0,
    volatility: 0.6,
  },
};

/** Periodic OFFLINE laboratory oil tests — fixed illustrative records, never stepped by telemetry. */
const BDV_LAB_RECORDS = [
  { date: "2026-11-18", bdvKv: 64, moisturePpm: 9, acidity: 0.021, result: "Normal" },
  { date: "2026-08-19", bdvKv: 62, moisturePpm: 11, acidity: 0.024, result: "Normal" },
  { date: "2026-05-21", bdvKv: 58, moisturePpm: 14, acidity: 0.031, result: "Monitor" },
  { date: "2026-02-20", bdvKv: 61, moisturePpm: 12, acidity: 0.027, result: "Normal" },
  { date: "2025-11-22", bdvKv: 56, moisturePpm: 16, acidity: 0.036, result: "Monitor" },
];

const MAINTENANCE_HISTORY = [
  { date: "2026-10-04", activity: "Silica-gel breather replaced (demo record)", state: "Completed" },
  { date: "2026-06-12", activity: "Tap-changer inspection & oil top-up (demo record)", state: "Completed" },
  { date: "2026-03-08", activity: "Offline oil sample sent for BDV / moisture / acidity lab test", state: "Completed" },
  { date: "2027-01-15", activity: "Next periodic offline oil lab sample (illustrative schedule)", state: "Scheduled" },
];

export function TransformerHealthDashboard() {
  const [timeRange, setTimeRange] = useState(50);

  const customStep = useCallback<CustomStepUpdater>((key, ch, eng) => {
    const c = eng.channels;
    if (key === "oilTemp" || key === "windingTemp") {
      // Gentle thermal coupling to load: winding runs hotter than top-oil.
      const loadDelta = c.loadPct.value - TRANSFORMER_CHANNELS.loadPct.initial;
      const coupling = key === "oilTemp" ? 0.3 : 0.52;
      const target = ch.initial + loadDelta * coupling;
      const next =
        ch.value + (Math.random() - 0.5) * (ch.volatility ?? 0.8) + (target - ch.value) * 0.08;
      ch.value = Number(Math.max(ch.min, Math.min(ch.max, next)).toFixed(ch.decimals ?? 1));
      return;
    }
    if (key === "loadPct") {
      const next =
        ch.value + (Math.random() - 0.5) * (ch.volatility ?? 1.5) + (ch.initial - ch.value) * 0.05;
      ch.value = Number(Math.max(ch.min, Math.min(ch.max, next)).toFixed(ch.decimals ?? 1));
      return;
    }
    if (key === "health") {
      // Health is recomputed last from the current sensor values and their rule status.
      const stress =
        Math.max(0, c.oilTemp.value - c.oilTemp.normalMax) * 0.7 +
        Math.max(0, c.windingTemp.value - c.windingTemp.normalMax) * 0.45 +
        Math.max(0, c.loadPct.value - c.loadPct.normalMax) * 0.3;
      let h = Math.max(32, Math.min(99, 97 - stress + (Math.random() - 0.5) * 1.4));
      const statuses: ChannelStatus[] = [c.oilTemp.status, c.windingTemp.status, c.loadPct.status];
      if (statuses.includes("critical")) h = Math.min(h, 52);
      else if (statuses.includes("warning")) h = Math.min(h, 74);
      ch.value = Number(h.toFixed(0));
    }
  }, []);

  const { engine, start, pause, setSpeed, stepNow } = useTelemetrySimulation({
    channels: TRANSFORMER_CHANNELS,
    tickMs: 1300,
    maxHistory: 80,
    updater: customStep,
  });

  const handleAction = (action: SimAction) => {
    if (action === "start") {
      start();
    } else if (action === "pause") {
      pause();
    } else if (action === "reset") {
      engine.reset(true);
    } else if (action === "warn") {
      stepNow({ loadPct: 98.5, oilTemp: 90.5, windingTemp: 112.5 });
    } else if (action === "crit") {
      stepNow({ loadPct: 111.0, oilTemp: 99.5, windingTemp: 124.5 });
    }
  };

  const ch = engine.channels;
  const primaryStatuses: ChannelStatus[] = [ch.oilTemp.status, ch.windingTemp.status, ch.loadPct.status];
  const overallStatus: ChannelStatus = primaryStatuses.includes("critical")
    ? "critical"
    : primaryStatuses.includes("warning")
      ? "warning"
      : "normal";

  const healthPct = Math.max(0, Math.min(100, ch.health.value));
  const healthBarCls =
    overallStatus === "critical"
      ? "bg-rose-500"
      : overallStatus === "warning"
        ? "bg-amber-400"
        : "bg-emerald-400";

  const indicators = [
    {
      label: "Thermal — top-oil temperature",
      channel: ch.oilTemp,
      note: `Demo band: warn ≥ ${DEMO_LIMITS.oilWarn} °C • crit ≥ ${DEMO_LIMITS.oilCrit} °C`,
    },
    {
      label: "Thermal — winding hot-spot temperature",
      channel: ch.windingTemp,
      note: `Demo band: warn ≥ ${DEMO_LIMITS.windingWarn} °C • crit ≥ ${DEMO_LIMITS.windingCrit} °C`,
    },
    {
      label: "Loading — demand vs. illustrative rating",
      channel: ch.loadPct,
      note: `Demo band: warn ≥ ${DEMO_LIMITS.loadWarn}% • crit ≥ ${DEMO_LIMITS.loadCrit}%`,
    },
    {
      label: "Insulation / overall health index",
      channel: ch.health,
      note: "Demo band: warn ≤ 75% • crit ≤ 55%",
    },
  ];

  return (
    <>
      <div
        role="note"
        className="iiot-panel px-3 py-2 mb-3 flex items-start sm:items-center gap-2 text-[10px] sm:text-[11px] font-mono-tech tracking-wide text-amber-200/90"
      >
        <span className="text-amber-400 shrink-0">◆</span>
        <span>{DISCLAIMER}</span>
      </div>

      <SimToolbar
        isRunning={engine.isRunning}
        speed={engine.speedMultiplier}
        timeRange={timeRange}
        onAction={handleAction}
        onSpeed={setSpeed}
        onRange={setTimeRange}
      />

      {/* Context strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 mb-4">
        <div className="iiot-panel p-3 flex items-center justify-between gap-2">
          <div>
            <div className="text-[10px] uppercase tracking-wider text-slate-400">Overall Condition</div>
            <div className="mt-1">
              <StatusBadge status={overallStatus} />
            </div>
          </div>
          <span className="text-xs font-mono-tech text-slate-400">TR-01</span>
        </div>
        <div className="iiot-panel p-3">
          <div className="text-[10px] uppercase tracking-wider text-slate-400">Continuous Sensors (Simulated)</div>
          <div className="text-xs font-mono-tech text-emerald-300 mt-1.5">
            ● 3/3 online — oil, winding, load
          </div>
        </div>
        <div className="iiot-panel p-3">
          <div className="text-[10px] uppercase tracking-wider text-slate-400">Monitoring Loop</div>
          <div className={`text-xs font-mono-tech mt-1.5 ${engine.isRunning ? "text-emerald-300" : "text-amber-300"}`}>
            ● {engine.isRunning ? "STREAMING (1.3 s)" : "PAUSED"}
          </div>
        </div>
        <div className="iiot-panel p-3">
          <div className="text-[10px] uppercase tracking-wider text-slate-400">BDV / Oil Lab Data</div>
          <div className="text-xs font-mono-tech text-sky-300 mt-1.5">◆ Offline periodic — not telemetry</div>
        </div>
      </div>

      {/* Primary KPI cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-4">
        <div className="iiot-kpi p-3.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] text-slate-400">Top-Oil Temperature</span>
            <StatusBadge status={ch.oilTemp.status} />
          </div>
          <div className="text-2xl sm:text-3xl font-mono-tech font-semibold text-white mt-2">
            {ch.oilTemp.value.toFixed(1)}
            <span className="text-sm text-slate-400 ml-1">°C</span>
          </div>
          <div className="text-[10px] font-mono-tech text-slate-400 mt-1">
            Demo warn ≥ {DEMO_LIMITS.oilWarn} °C • crit ≥ {DEMO_LIMITS.oilCrit} °C
          </div>
        </div>

        <div className="iiot-kpi p-3.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] text-slate-400">Winding Temperature</span>
            <StatusBadge status={ch.windingTemp.status} />
          </div>
          <div className="text-2xl sm:text-3xl font-mono-tech font-semibold text-white mt-2">
            {ch.windingTemp.value.toFixed(1)}
            <span className="text-sm text-slate-400 ml-1">°C</span>
          </div>
          <div className="text-[10px] font-mono-tech text-slate-400 mt-1">
            Demo warn ≥ {DEMO_LIMITS.windingWarn} °C • crit ≥ {DEMO_LIMITS.windingCrit} °C
          </div>
        </div>

        <div className="iiot-kpi p-3.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] text-slate-400">Load</span>
            <StatusBadge status={ch.loadPct.status} />
          </div>
          <div className="text-2xl sm:text-3xl font-mono-tech font-semibold text-white mt-2">
            {ch.loadPct.value.toFixed(1)}
            <span className="text-sm text-slate-400 ml-1">%</span>
          </div>
          <div className="text-[10px] font-mono-tech text-slate-400 mt-1">
            Demo warn ≥ {DEMO_LIMITS.loadWarn}% • crit ≥ {DEMO_LIMITS.loadCrit}%
          </div>
        </div>

        <div className="iiot-kpi p-3.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] text-slate-400">Health Index</span>
            <StatusBadge status={ch.health.status} />
          </div>
          <div className="text-2xl sm:text-3xl font-mono-tech font-semibold text-white mt-2">
            {ch.health.value.toFixed(0)}
            <span className="text-sm text-slate-400 ml-1">%</span>
          </div>
          <div className="text-[10px] font-mono-tech text-slate-400 mt-1">
            Rule-derived from simulated sensors
          </div>
        </div>
      </div>

      {/* Trends + condition indicators */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 mb-4">
        <div className="lg:col-span-7 space-y-4">
          <div className="iiot-panel p-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
              <span className="text-xs font-semibold text-slate-200">
                Oil &amp; Winding Temperature Trend (°C)
              </span>
              <div className="flex items-center gap-3 text-[10px] font-mono-tech">
                <span className="text-amber-400">● Top-oil</span>
                <span className="text-rose-400">● Winding</span>
              </div>
            </div>
            <TrendChart
              height={128}
              series={[
                {
                  label: "Top-oil",
                  color: "#f59e0b",
                  values: ch.oilTemp.history.slice(-timeRange).map((d) => d.value),
                  min: 25,
                  max: 125,
                  decimals: 0,
                },
                {
                  label: "Winding",
                  color: "#fb7185",
                  values: ch.windingTemp.history.slice(-timeRange).map((d) => d.value),
                  min: 25,
                  max: 125,
                  decimals: 0,
                },
              ]}
            />
          </div>

          <div className="iiot-panel p-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
              <span className="text-xs font-semibold text-slate-200">
                Load Trend (% of Illustrative Rating)
              </span>
              <span className="text-[10px] font-mono-tech text-sky-300">Simulated Continuous Stream</span>
            </div>
            <TrendChart
              height={104}
              series={[
                {
                  label: "Load",
                  color: "#38bdf8",
                  values: ch.loadPct.history.slice(-timeRange).map((d) => d.value),
                  min: 0,
                  max: 120,
                  decimals: 0,
                },
              ]}
            />
          </div>
        </div>

        <div className="lg:col-span-5 space-y-4">
          <div className="iiot-panel p-4">
            <div className="flex items-center justify-between mb-2.5">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-200">
                Condition Indicators
              </h3>
              <span className="text-[10px] font-mono-tech text-slate-400">Rule-Based (Demo)</span>
            </div>

            <div className="mb-3">
              <div className="flex items-center justify-between text-[11px] mb-1">
                <span className="text-slate-300">Composite Health Index</span>
                <span className="font-mono-tech text-white">{ch.health.value.toFixed(0)}%</span>
              </div>
              <div className="h-2 w-full rounded-full bg-slate-800 overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all ${healthBarCls}`}
                  style={{ width: `${healthPct}%` }}
                ></div>
              </div>
            </div>

            <div className="space-y-2">
              {indicators.map((item) => (
                <div
                  key={item.label}
                  className="rounded-lg bg-slate-900/80 border border-slate-800 px-2.5 py-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-medium text-slate-200">{item.label}</span>
                    <StatusBadge status={item.channel.status} />
                  </div>
                  <div className="flex items-center justify-between gap-2 mt-1">
                    <span className="text-[10px] font-mono-tech text-slate-400">{item.note}</span>
                    <span className="text-[11px] font-mono-tech text-white shrink-0">
                      {item.channel.value.toFixed(item.channel.decimals ?? 1)} {item.channel.unit}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="iiot-panel p-4">
            <div className="flex items-center justify-between mb-2.5">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-200">
                Simulated Sensor Event Log
              </h3>
              <span className="text-[10px] font-mono-tech text-slate-400">{engine.events.length} entries</span>
            </div>
            <EventLogPanel events={engine.events} />
          </div>
        </div>
      </div>

      {/* Offline lab results + maintenance history */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="iiot-panel p-4 lg:col-span-7 overflow-x-auto">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-200">
              BDV &amp; Oil Quality — Offline Laboratory Tests
            </h3>
            <span className="text-[10px] font-mono-tech px-2 py-0.5 rounded status-info">
              PERIODIC LAB RESULTS • NOT TELEMETRY
            </span>
          </div>
          <p className="text-[10px] text-slate-400 mb-2.5 leading-relaxed">
            Breakdown voltage (BDV), moisture and acidity come from periodic offline oil samples tested in
            a laboratory. These fixed illustrative records are not continuous sensors and do not update with
            the simulation stream.
          </p>
          <table className="w-full text-left border-collapse text-[11px] min-w-[430px]">
            <thead>
              <tr className="border-b border-slate-800 text-[10px] uppercase tracking-wider text-slate-400">
                <th className="py-1.5 pr-2">Test Date (Offline Sample)</th>
                <th className="py-1.5 px-2 font-mono-tech">BDV (kV)</th>
                <th className="py-1.5 px-2 font-mono-tech">Moisture (ppm)</th>
                <th className="py-1.5 px-2 font-mono-tech">Acidity (mg KOH/g)</th>
                <th className="py-1.5 pl-2">Result</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              {BDV_LAB_RECORDS.map((rec) => (
                <tr key={rec.date} className="hover:bg-white/[0.02]">
                  <td className="py-2 pr-2 font-mono-tech text-slate-300">{rec.date}</td>
                  <td className="py-2 px-2 font-mono-tech text-sky-300">{rec.bdvKv.toFixed(0)}</td>
                  <td className="py-2 px-2 font-mono-tech text-slate-300">{rec.moisturePpm.toFixed(0)}</td>
                  <td className="py-2 px-2 font-mono-tech text-slate-300">{rec.acidity.toFixed(3)}</td>
                  <td className="py-2 pl-2">
                    <StatusBadge
                      status={rec.result === "Normal" ? "normal" : "warning"}
                      label={rec.result.toUpperCase()}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="text-[10px] text-slate-500 mt-2.5">
            Illustrative lab values only — not real test certificates and not taken from any specific
            transformer standard.
          </p>
        </div>

        <div className="iiot-panel p-4 lg:col-span-5">
          <div className="flex items-center justify-between mb-2.5">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-200">
              Maintenance History
            </h3>
            <span className="text-[10px] font-mono-tech text-slate-400">Demo Records</span>
          </div>
          <ul className="space-y-2">
            {MAINTENANCE_HISTORY.map((entry) => (
              <li
                key={entry.date}
                className="rounded-lg bg-slate-900/80 border border-slate-800 px-2.5 py-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-mono-tech text-sky-300">{entry.date}</span>
                  <StatusBadge
                    status={entry.state === "Completed" ? "normal" : "info"}
                    label={entry.state.toUpperCase()}
                  />
                </div>
                <p className="text-[11px] text-slate-300 mt-1 leading-snug">{entry.activity}</p>
              </li>
            ))}
          </ul>
          <p className="text-[10px] text-slate-500 mt-2.5">
            Last telemetry update: <span className="font-mono-tech text-slate-400">{engine.lastUpdated}</span>
          </p>
        </div>
      </div>
    </>
  );
}
