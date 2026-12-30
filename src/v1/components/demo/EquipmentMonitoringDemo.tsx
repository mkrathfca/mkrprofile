"use client";

import { useCallback, useRef, useState } from "react";
import { useTelemetrySimulation } from "../../hooks/useTelemetrySimulation";
import type {
  ChannelConfig,
  ChannelStatus,
  CustomStepUpdater,
} from "../../lib/telemetry";
import { EventLogPanel, SimToolbar, StatusBadge, TrendChart, type SimAction } from "./ui";

const DISCLAIMER =
  "SIMULATED TELEMETRY — DEMONSTRATION ONLY — NOT CONNECTED TO LIVE EQUIPMENT";

interface AssetProfile {
  id: string;
  name: string;
  category: string;
  area: string;
  duty: string;
  runningHours: number;
  serviceNote: string;
  baseline: { vibration: number; temperature: number; current: number; health: number };
  thresholds: {
    vibWarn: number; vibCrit: number;
    tempWarn: number; tempCrit: number;
    curWarn: number; curCrit: number;
    healthWarn: number; healthCrit: number;
  };
  ranges: { vibration: [number, number]; temperature: [number, number]; current: [number, number] };
  volatility: { vibration: number; temperature: number; current: number };
}

/** Illustrative demo asset profiles — baselines, limits and metadata are fictional. */
const ASSETS: AssetProfile[] = [
  {
    id: "P-201", name: "Centrifugal Process Pump", category: "Rotating • Pump", area: "Utility Bay 1",
    duty: "Continuous transfer duty", runningHours: 3184,
    serviceNote: "Demo plan: seal & bearing inspection every 3,000 h (illustrative).",
    baseline: { vibration: 2.4, temperature: 58.5, current: 34.2, health: 93 },
    thresholds: { vibWarn: 5.2, vibCrit: 7.2, tempWarn: 78, tempCrit: 90, curWarn: 46, curCrit: 53, healthWarn: 78, healthCrit: 58 },
    ranges: { vibration: [0.3, 12], temperature: [20, 115], current: [10, 65] },
    volatility: { vibration: 0.16, temperature: 0.55, current: 0.45 },
  },
  {
    id: "F-102", name: "Induced-Draft Fan", category: "Rotating • Fan", area: "Dust Collection Roof",
    duty: "Intermittent ventilation", runningHours: 2450,
    serviceNote: "Demo plan: belt & bearing check every 2,000 h (illustrative).",
    baseline: { vibration: 3.1, temperature: 49.0, current: 21.6, health: 90 },
    thresholds: { vibWarn: 5.8, vibCrit: 7.8, tempWarn: 70, tempCrit: 82, curWarn: 30, curCrit: 36, healthWarn: 77, healthCrit: 57 },
    ranges: { vibration: [0.4, 14], temperature: [20, 105], current: [6, 46] },
    volatility: { vibration: 0.22, temperature: 0.65, current: 0.4 },
  },
  {
    id: "C-301", name: "Rotary Screw Air Compressor", category: "Rotating • Compressor", area: "Compressor Room",
    duty: "Load/unload cycling", runningHours: 5120,
    serviceNote: "Demo plan: cooler cleaning & oil analysis every 4,000 h (illustrative).",
    baseline: { vibration: 3.6, temperature: 79.5, current: 78.4, health: 88 },
    thresholds: { vibWarn: 6.2, vibCrit: 8.4, tempWarn: 98, tempCrit: 112, curWarn: 102, curCrit: 120, healthWarn: 76, healthCrit: 56 },
    ranges: { vibration: [0.5, 15], temperature: [35, 135], current: [20, 150] },
    volatility: { vibration: 0.27, temperature: 0.95, current: 1.5 },
  },
  {
    id: "CV-04", name: "Belt Conveyor Drive", category: "Material handling • Conveyor", area: "Packaging Line 2",
    duty: "Variable-speed batching", runningHours: 4022,
    serviceNote: "Demo plan: gearbox oil & belt tension check every 2,500 h (illustrative).",
    baseline: { vibration: 2.8, temperature: 46.2, current: 12.8, health: 91 },
    thresholds: { vibWarn: 5.4, vibCrit: 7.4, tempWarn: 68, tempCrit: 80, curWarn: 21, curCrit: 27, healthWarn: 77, healthCrit: 57 },
    ranges: { vibration: [0.3, 12], temperature: [20, 100], current: [3, 36] },
    volatility: { vibration: 0.2, temperature: 0.5, current: 0.3 },
  },
  {
    id: "CH-05", name: "Air-Cooled Process Chiller", category: "HVAC • Chiller", area: "Central Utility Yard",
    duty: "Continuous cooling", runningHours: 6380,
    serviceNote: "Demo plan: condenser coil clean & refrigerant check every 5,000 h (illustrative).",
    baseline: { vibration: 2.0, temperature: 41.5, current: 58.5, health: 86 },
    thresholds: { vibWarn: 4.8, vibCrit: 6.6, tempWarn: 62, tempCrit: 74, curWarn: 76, curCrit: 90, healthWarn: 75, healthCrit: 55 },
    ranges: { vibration: [0.2, 11], temperature: [15, 95], current: [15, 120] },
    volatility: { vibration: 0.14, temperature: 0.45, current: 0.85 },
  },
];

function buildAssetChannels(a: AssetProfile): Record<string, ChannelConfig> {
  const b = a.baseline;
  const t = a.thresholds;
  return {
    vibration: {
      label: `${a.id} Vibration`, unit: "mm/s", min: a.ranges.vibration[0], max: a.ranges.vibration[1],
      normalMin: Math.max(a.ranges.vibration[0], b.vibration * 0.7),
      normalMax: Math.min(t.vibWarn * 0.9, b.vibration * 1.3),
      warnHigh: t.vibWarn, critHigh: t.vibCrit, initial: b.vibration, decimals: 2,
      volatility: a.volatility.vibration,
    },
    temperature: {
      label: `${a.id} Temperature`, unit: "°C", min: a.ranges.temperature[0], max: a.ranges.temperature[1],
      normalMin: Math.max(a.ranges.temperature[0], b.temperature * 0.8),
      normalMax: Math.min(t.tempWarn * 0.9, b.temperature * 1.2),
      warnHigh: t.tempWarn, critHigh: t.tempCrit, initial: b.temperature, decimals: 1,
      volatility: a.volatility.temperature,
    },
    current: {
      label: `${a.id} Motor Current`, unit: "A", min: a.ranges.current[0], max: a.ranges.current[1],
      normalMin: Math.max(a.ranges.current[0], b.current * 0.75),
      normalMax: Math.min(t.curWarn * 0.9, b.current * 1.25),
      warnHigh: t.curWarn, critHigh: t.curCrit, initial: b.current, decimals: 1,
      volatility: a.volatility.current,
    },
    health: {
      label: `${a.id} Health Index`, unit: "%", min: 20, max: 100,
      normalMin: Math.max(t.healthWarn + 6, b.health - 10), normalMax: Math.min(99, b.health + 5),
      warnLow: t.healthWarn, critLow: t.healthCrit, initial: b.health, decimals: 0, volatility: 0.6,
    },
  };
}

function worstStatus(statuses: ChannelStatus[]): ChannelStatus {
  if (statuses.includes("critical")) return "critical";
  if (statuses.includes("warning")) return "warning";
  return "normal";
}

const INITIAL_ASSET_CHANNELS = buildAssetChannels(ASSETS[0]);

function AssetKpi({
  label, value, unit, status, hint,
}: { label: string; value: string; unit: string; status: ChannelStatus; hint: string }) {
  return (
    <div className="iiot-kpi p-3.5">
      <div className="flex items-center justify-between gap-2">
        <span className="text-[11px] text-slate-400">{label}</span>
        <StatusBadge status={status} />
      </div>
      <div className="text-2xl sm:text-3xl font-mono-tech font-semibold text-white mt-2">
        {value}<span className="text-sm text-slate-400 ml-1">{unit}</span>
      </div>
      <div className="text-[10px] font-mono-tech text-slate-400 mt-1">{hint}</div>
    </div>
  );
}

export function EquipmentMonitoringDemo() {
  const [selectedId, setSelectedId] = useState(ASSETS[0].id);
  const [timeRange, setTimeRange] = useState(50);
  const selectedRef = useRef(ASSETS[0].id);
  const reseedRef = useRef(false);

  const customStep = useCallback<CustomStepUpdater>((key, ch, eng) => {
    const asset = ASSETS.find((a) => a.id === selectedRef.current) ?? ASSETS[0];
    if (reseedRef.current) {
      // Apply the selected asset's own config + baseline, then seed a short history buffer.
      const cfg = buildAssetChannels(asset)[key];
      if (cfg) {
        ch.label = cfg.label;
        ch.unit = cfg.unit;
        ch.min = cfg.min;
        ch.max = cfg.max;
        ch.normalMin = cfg.normalMin;
        ch.normalMax = cfg.normalMax;
        ch.warnLow = cfg.warnLow;
        ch.warnHigh = cfg.warnHigh;
        ch.critLow = cfg.critLow;
        ch.critHigh = cfg.critHigh;
        ch.initial = cfg.initial;
        ch.decimals = cfg.decimals;
        ch.volatility = cfg.volatility;
        ch.online = true;
        ch.value = cfg.initial;
        ch.history.length = 0;
        const now = Date.now();
        const vol = cfg.volatility ?? (cfg.max - cfg.min) * 0.012;
        let seeded = cfg.initial;
        for (let i = 24; i >= 0; i--) {
          seeded = Math.max(cfg.normalMin, Math.min(cfg.normalMax, seeded + (Math.random() - 0.5) * vol));
          ch.history.push({ ts: now - i * eng.baseTickMs, value: Number(seeded.toFixed(cfg.decimals ?? 1)) });
        }
        ch.history[ch.history.length - 1].value = cfg.initial;
      }
      return;
    }
    if (key === "health") {
      // Health is derived from the selected asset's simulated channels and its own demo limits.
      const c = eng.channels;
      const t = asset.thresholds;
      const stress =
        Math.max(0, c.vibration.value - t.vibWarn * 0.85) * 4.5 +
        Math.max(0, c.temperature.value - t.tempWarn * 0.85) * 0.8 +
        Math.max(0, c.current.value - t.curWarn * 0.85) * 0.55;
      let h = Math.max(
        24,
        Math.min(asset.baseline.health + 4, asset.baseline.health + 4 - stress + (Math.random() - 0.5) * 1.2),
      );
      const statuses: ChannelStatus[] = [c.vibration.status, c.temperature.status, c.current.status];
      if (statuses.includes("critical")) h = Math.min(h, t.healthCrit - 4);
      else if (statuses.includes("warning")) h = Math.min(h, t.healthWarn - 3);
      ch.value = Number(h.toFixed(0));
      return;
    }
    const span = ch.max - ch.min;
    const vol = ch.volatility ?? span * 0.012;
    const pull = (ch.initial - ch.value) * 0.05;
    const next = Math.max(ch.min, Math.min(ch.max, ch.value + (Math.random() - 0.5) * vol + pull));
    ch.value = Number(next.toFixed(ch.decimals ?? 1));
  }, []);

  const { engine, refresh, start, pause, setSpeed, stepNow } = useTelemetrySimulation({
    channels: INITIAL_ASSET_CHANNELS,
    tickMs: 1400,
    maxHistory: 80,
    updater: customStep,
  });

  const loadAsset = (id: string) => {
    const asset = ASSETS.find((a) => a.id === id) ?? ASSETS[0];
    selectedRef.current = asset.id;
    setSelectedId(asset.id);
    // Clear the engine, then re-seed channels from the selected asset baseline via one step.
    engine.reset(true);
    reseedRef.current = true;
    stepNow();
    reseedRef.current = false;
    engine.logEvent("info", `Baseline loaded for ${asset.id} — ${asset.name} (illustrative demo values).`);
    refresh();
  };

  const handleAction = (action: SimAction) => {
    const asset = ASSETS.find((a) => a.id === selectedRef.current) ?? ASSETS[0];
    const t = asset.thresholds;
    if (action === "start") {
      start();
    } else if (action === "pause") {
      pause();
    } else if (action === "reset") {
      loadAsset(asset.id);
    } else if (action === "warn") {
      stepNow({
        vibration: Number((t.vibWarn + (t.vibCrit - t.vibWarn) * 0.35).toFixed(2)),
        temperature: Number((t.tempWarn + (t.tempCrit - t.tempWarn) * 0.35).toFixed(1)),
        current: Number((t.curWarn + (t.curCrit - t.curWarn) * 0.35).toFixed(1)),
      });
    } else if (action === "crit") {
      stepNow({
        vibration: Math.min(asset.ranges.vibration[1], t.vibCrit + (t.vibCrit - t.vibWarn) * 0.6),
        temperature: Math.min(asset.ranges.temperature[1], t.tempCrit + (t.tempCrit - t.tempWarn) * 0.6),
        current: Math.min(asset.ranges.current[1], t.curCrit + (t.curCrit - t.curWarn) * 0.6),
      });
    }
  };

  const asset = ASSETS.find((a) => a.id === selectedId) ?? ASSETS[0];
  const ch = engine.channels;
  const overallStatus = worstStatus([ch.vibration.status, ch.temperature.status, ch.current.status, ch.health.status]);

  const baselineRows = [
    { label: "Vibration", unit: "mm/s", base: asset.baseline.vibration, live: ch.vibration.value, decimals: 2, status: ch.vibration.status },
    { label: "Temperature", unit: "°C", base: asset.baseline.temperature, live: ch.temperature.value, decimals: 1, status: ch.temperature.status },
    { label: "Motor current", unit: "A", base: asset.baseline.current, live: ch.current.value, decimals: 1, status: ch.current.status },
    { label: "Health index", unit: "%", base: asset.baseline.health, live: ch.health.value, decimals: 0, status: ch.health.status },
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

      {/* Asset selector */}
      <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-200">
          Monitored Assets — Select a Demo Asset
        </h3>
        <span className="text-[10px] font-mono-tech text-slate-400">
          One simulated engine runs for the selected asset at a time
        </span>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2 mb-4">
        {ASSETS.map((a) => {
          const active = a.id === selectedId;
          return (
            <button
              key={a.id}
              type="button"
              aria-pressed={active}
              aria-label={`Monitor ${a.name} ${a.id} using simulated telemetry`}
              onClick={() => loadAsset(a.id)}
              className={`text-left rounded-xl p-3 border transition cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400 ${
                active
                  ? "bg-sky-500/10 border-sky-400/60"
                  : "bg-slate-900/70 border-slate-800 hover:border-slate-600"
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className={`text-xs font-mono-tech font-semibold ${active ? "text-sky-300" : "text-slate-200"}`}>
                  {a.id}
                </span>
                <span
                  className={`text-[9px] font-mono-tech px-1.5 py-0.5 rounded ${
                    active ? "bg-sky-500/20 text-sky-200" : "bg-slate-800 text-slate-400"
                  }`}
                >
                  {active ? "● LIVE DEMO" : "STANDBY"}
                </span>
              </div>
              <div className="text-[11px] text-slate-300 mt-1 leading-snug">{a.name}</div>
              <div className="text-[10px] font-mono-tech text-slate-500 mt-1.5">
                Baseline health {a.baseline.health}% • {a.runningHours.toLocaleString("en-US")} run h
              </div>
            </button>
          );
        })}
      </div>

      {/* Selected asset metadata */}
      <div className="iiot-panel p-3.5 mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-sm font-semibold text-white">{asset.id} — {asset.name}</h3>
            <StatusBadge status={overallStatus} />
          </div>
          <p className="text-[10px] font-mono-tech text-slate-400 mt-1">{asset.serviceNote}</p>
        </div>
        <div className="flex flex-wrap gap-1.5 text-[10px] font-mono-tech">
          {[asset.area, asset.duty, asset.category, `${asset.runningHours.toLocaleString("en-US")} run h (demo)`].map((tag) => (
            <span key={tag} className="px-2 py-1 rounded bg-slate-900 border border-slate-800 text-slate-300">
              {tag}
            </span>
          ))}
        </div>
      </div>

      {/* Selected asset KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-4">
        <AssetKpi
          label="Vibration"
          value={ch.vibration.value.toFixed(2)}
          unit="mm/s"
          status={ch.vibration.status}
          hint={`Baseline ${asset.baseline.vibration.toFixed(2)} • demo warn ≥ ${asset.thresholds.vibWarn} • crit ≥ ${asset.thresholds.vibCrit}`}
        />
        <AssetKpi
          label="Temperature"
          value={ch.temperature.value.toFixed(1)}
          unit="°C"
          status={ch.temperature.status}
          hint={`Baseline ${asset.baseline.temperature.toFixed(1)} • demo warn ≥ ${asset.thresholds.tempWarn} • crit ≥ ${asset.thresholds.tempCrit}`}
        />
        <AssetKpi
          label="Motor Current"
          value={ch.current.value.toFixed(1)}
          unit="A"
          status={ch.current.status}
          hint={`Baseline ${asset.baseline.current.toFixed(1)} • demo warn ≥ ${asset.thresholds.curWarn} • crit ≥ ${asset.thresholds.curCrit}`}
        />
        <div className="iiot-kpi p-3.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] text-slate-400">Health Index</span>
            <StatusBadge status={ch.health.status} />
          </div>
          <div className="text-2xl sm:text-3xl font-mono-tech font-semibold text-white mt-2">
            {ch.health.value.toFixed(0)}<span className="text-sm text-slate-400 ml-1">%</span>
          </div>
          <div className="flex items-center justify-between gap-2 mt-1">
            <span className="text-[10px] font-mono-tech text-slate-400">
              Baseline {asset.baseline.health} • demo warn ≤ {asset.thresholds.healthWarn}
            </span>
            <span className="text-[10px] font-mono-tech text-slate-500">{engine.lastUpdated}</span>
          </div>
          <div className="h-1.5 w-full rounded-full bg-slate-800 overflow-hidden mt-1.5">
            <div
              className={`h-full rounded-full transition-all ${
                overallStatus === "critical" ? "bg-rose-500" : overallStatus === "warning" ? "bg-amber-400" : "bg-emerald-400"
              }`}
              style={{ width: `${Math.max(0, Math.min(100, ch.health.value))}%` }}
            ></div>
          </div>
        </div>
      </div>

      {/* Trends + baseline comparison + events */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="iiot-panel p-3.5 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-200">
              {asset.id} Condition Trends
            </h3>
            <span className="text-[10px] font-mono-tech text-slate-400">
              Simulated Stream • {engine.isRunning ? "Live" : "Paused"}
            </span>
          </div>

          <div className="flex items-center justify-between gap-2 mb-0.5">
            <span className="text-[10px] font-mono-tech text-rose-300">● Vibration (mm/s)</span>
            <span className="text-[10px] font-mono-tech text-slate-500">
              Demo warn {asset.thresholds.vibWarn} • crit {asset.thresholds.vibCrit}
            </span>
          </div>
          <TrendChart
            height={100}
            series={[
              {
                label: "Vibration",
                color: "#fb7185",
                values: ch.vibration.history.slice(-timeRange).map((d) => d.value),
                min: 0,
                max: Math.max(10, asset.ranges.vibration[1]),
                decimals: 1,
              },
            ]}
          />

          <div className="flex flex-wrap items-center justify-between gap-2 mt-3 pt-3 border-t border-slate-800 mb-0.5">
            <div className="flex items-center gap-3 text-[10px] font-mono-tech">
              <span className="text-amber-400">● Temperature (°C)</span>
              <span className="text-emerald-400">● Motor Current (A)</span>
            </div>
            <span className="text-[10px] font-mono-tech text-slate-500">Dual-scale overlay</span>
          </div>
          <TrendChart
            height={112}
            series={[
              {
                label: "Temperature",
                color: "#f59e0b",
                values: ch.temperature.history.slice(-timeRange).map((d) => d.value),
                min: asset.ranges.temperature[0],
                max: asset.ranges.temperature[1],
                decimals: 0,
              },
              {
                label: "Current",
                color: "#34d399",
                values: ch.current.history.slice(-timeRange).map((d) => d.value),
                min: 0,
                max: asset.ranges.current[1],
                decimals: 0,
              },
            ]}
          />
        </div>

        <div className="lg:col-span-5 space-y-4">
          <div className="iiot-panel p-4">
            <div className="flex items-center justify-between mb-2.5">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-200">
                Baseline vs Live — {asset.id}
              </h3>
              <span className="text-[10px] font-mono-tech text-slate-400">Illustrative</span>
            </div>
            <div className="space-y-1.5">
              {baselineRows.map((row) => {
                const delta = row.live - row.base;
                const deltaStr = `${delta >= 0 ? "+" : ""}${delta.toFixed(row.decimals)}`;
                return (
                  <div
                    key={row.label}
                    className="flex items-center justify-between gap-2 rounded-lg bg-slate-900/80 border border-slate-800 px-2.5 py-1.5 text-[11px]"
                  >
                    <div className="min-w-0">
                      <div className="text-slate-300">{row.label}</div>
                      <div className="text-[10px] font-mono-tech text-slate-500">
                        baseline {row.base.toFixed(row.decimals)} {row.unit} • Δ {deltaStr}
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className="font-mono-tech text-white">
                        {row.live.toFixed(row.decimals)} {row.unit}
                      </span>
                      <StatusBadge status={row.status} />
                    </div>
                  </div>
                );
              })}
            </div>
            <p className="text-[10px] text-slate-500 mt-2.5 leading-relaxed">
              Each asset uses its own baseline values, volatility and illustrative demo limits. Switching or
              resetting reloads the selected baseline.
            </p>
          </div>

          <div className="iiot-panel p-4">
            <div className="flex items-center justify-between mb-2.5">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-200">
                Simulated Condition Events — {asset.id}
              </h3>
              <span className="text-[10px] font-mono-tech text-slate-400">{engine.events.length} entries</span>
            </div>
            <EventLogPanel events={engine.events} />
          </div>
        </div>
      </div>
    </>
  );
}
