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

/** Illustrative demo limits — not manufacturer specifications or plant-approved setpoints. */
const DEMO_LIMITS = {
  vibWarn: 6.2,
  vibCrit: 8.8,
  curWarn: 108,
  curCrit: 126,
  voltLowWarn: 380,
  voltLowCrit: 368,
  voltHighWarn: 440,
  voltHighCrit: 450,
  pressLowWarn: 5.2,
  pressLowCrit: 4.4,
  pressHighWarn: 9.0,
  pressHighCrit: 9.8,
  tempWarn: 108,
  tempCrit: 120,
};

const COMPRESSOR_CHANNELS: Record<string, ChannelConfig> = {
  vibration: {
    label: "Compressor Vibration",
    unit: "mm/s",
    min: 0.2,
    max: 16,
    normalMin: 1.4,
    normalMax: 4.5,
    warnHigh: DEMO_LIMITS.vibWarn,
    critHigh: DEMO_LIMITS.vibCrit,
    initial: 3.1,
    decimals: 2,
    volatility: 0.2,
  },
  current: {
    label: "Motor Current",
    unit: "A",
    min: 20,
    max: 170,
    normalMin: 60,
    normalMax: 92,
    warnHigh: DEMO_LIMITS.curWarn,
    critHigh: DEMO_LIMITS.curCrit,
    initial: 78.4,
    decimals: 1,
    volatility: 1.4,
  },
  voltage: {
    label: "Supply Voltage",
    unit: "V",
    min: 350,
    max: 470,
    normalMin: 392,
    normalMax: 430,
    warnLow: DEMO_LIMITS.voltLowWarn,
    critLow: DEMO_LIMITS.voltLowCrit,
    warnHigh: DEMO_LIMITS.voltHighWarn,
    critHigh: DEMO_LIMITS.voltHighCrit,
    initial: 412.5,
    decimals: 1,
    volatility: 1.3,
  },
  pressure: {
    label: "Discharge Pressure",
    unit: "bar",
    min: 2.5,
    max: 12,
    normalMin: 6.2,
    normalMax: 8.2,
    warnLow: DEMO_LIMITS.pressLowWarn,
    critLow: DEMO_LIMITS.pressLowCrit,
    warnHigh: DEMO_LIMITS.pressHighWarn,
    critHigh: DEMO_LIMITS.pressHighCrit,
    initial: 7.3,
    decimals: 2,
    volatility: 0.1,
  },
  dischargeTemp: {
    label: "Discharge Temperature",
    unit: "°C",
    min: 45,
    max: 135,
    normalMin: 70,
    normalMax: 95,
    warnHigh: DEMO_LIMITS.tempWarn,
    critHigh: DEMO_LIMITS.tempCrit,
    initial: 86.5,
    decimals: 1,
    volatility: 0.8,
  },
  health: {
    label: "Compressor Health Index",
    unit: "%",
    min: 20,
    max: 100,
    normalMin: 86,
    normalMax: 99,
    warnLow: 75,
    critLow: 55,
    initial: 92,
    decimals: 0,
    volatility: 0.6,
  },
};

const BASELINE_ITEMS = [
  { label: "Vibration baseline", value: "3.10 mm/s" },
  { label: "Motor current baseline", value: "78.4 A" },
  { label: "Supply voltage baseline", value: "412.5 V" },
  { label: "Discharge pressure baseline", value: "7.30 bar" },
  { label: "Discharge temp baseline", value: "86.5 °C" },
  { label: "Health index baseline", value: "92 %" },
];

function worstStatus(statuses: ChannelStatus[]): ChannelStatus {
  if (statuses.includes("critical")) return "critical";
  if (statuses.includes("warning")) return "warning";
  return "normal";
}

export function CompressorDashboard() {
  const [timeRange, setTimeRange] = useState(50);

  const customStep = useCallback<CustomStepUpdater>((key, ch, eng) => {
    if (key === "health") {
      // Health is recomputed last from the current simulated process channels.
      const c = eng.channels;
      const stress =
        Math.max(0, c.vibration.value - c.vibration.normalMax) * 2.2 +
        Math.max(0, c.dischargeTemp.value - c.dischargeTemp.normalMax) * 0.6 +
        Math.max(0, c.current.value - c.current.normalMax) * 0.45 +
        Math.max(0, c.pressure.value - c.pressure.normalMax) * 3.0 +
        Math.max(0, c.voltage.normalMin - c.voltage.value) * 0.5 +
        Math.max(0, c.voltage.value - c.voltage.normalMax) * 0.5;
      let h = Math.max(28, Math.min(99, 97 - stress + (Math.random() - 0.5) * 1.2));
      const statuses: ChannelStatus[] = [
        c.vibration.status,
        c.current.status,
        c.voltage.status,
        c.pressure.status,
        c.dischargeTemp.status,
      ];
      if (statuses.includes("critical")) h = Math.min(h, 52);
      else if (statuses.includes("warning")) h = Math.min(h, 74);
      ch.value = Number(h.toFixed(0));
      return;
    }
    const span = ch.max - ch.min;
    const vol = ch.volatility ?? span * 0.015;
    const pull = (ch.initial - ch.value) * 0.05;
    const next = Math.max(ch.min, Math.min(ch.max, ch.value + (Math.random() - 0.5) * vol + pull));
    ch.value = Number(next.toFixed(ch.decimals ?? 1));
  }, []);

  const { engine, start, pause, setSpeed, stepNow } = useTelemetrySimulation({
    channels: COMPRESSOR_CHANNELS,
    tickMs: 1400,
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
      stepNow({ vibration: 6.9, current: 112, dischargeTemp: 111.5, pressure: 9.35 });
    } else if (action === "crit") {
      stepNow({
        vibration: 10.6,
        current: 136,
        dischargeTemp: 125.5,
        pressure: 10.3,
        voltage: 454,
      });
    }
  };

  const ch = engine.channels;
  const processChannels = [ch.vibration, ch.current, ch.voltage, ch.pressure, ch.dischargeTemp];
  const overallStatus = worstStatus([...processChannels.map((c) => c.status), ch.health.status]);
  const abnormalChannels = processChannels.filter((c) => c.status !== "normal");

  const rules: {
    id: string;
    name: string;
    rule: string;
    status: ChannelStatus;
    action: string;
  }[] = [
    {
      id: "mechanical",
      name: "Bearing & mechanical condition",
      rule: `IF vibration ≥ ${DEMO_LIMITS.vibWarn} mm/s (warn) or ≥ ${DEMO_LIMITS.vibCrit} mm/s (crit)`,
      status: ch.vibration.status,
      action: "Inspect bearings, alignment, balance and mounting fasteners.",
    },
    {
      id: "electrical",
      name: "Motor electrical stress",
      rule: `IF current ≥ ${DEMO_LIMITS.curWarn} A OR voltage outside ${DEMO_LIMITS.voltLowWarn}–${DEMO_LIMITS.voltHighWarn} V`,
      status: worstStatus([ch.current.status, ch.voltage.status]),
      action: "Verify supply voltage, terminal torque and motor loading.",
    },
    {
      id: "thermal",
      name: "Discharge cooling performance",
      rule: `IF discharge temperature ≥ ${DEMO_LIMITS.tempWarn} °C (warn) or ≥ ${DEMO_LIMITS.tempCrit} °C (crit)`,
      status: ch.dischargeTemp.status,
      action: "Check cooler fins, cooling fan operation and lubricant level.",
    },
    {
      id: "pressure",
      name: "Pressure / unloader response",
      rule: `IF pressure outside ${DEMO_LIMITS.pressLowWarn}–${DEMO_LIMITS.pressHighWarn} bar`,
      status: ch.pressure.status,
      action: "Check unloader valve response and downstream air demand.",
    },
  ];
  const triggeredRules = rules.filter((r) => r.status !== "normal").length;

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
            <div className="text-[10px] uppercase tracking-wider text-slate-400">Equipment Condition</div>
            <div className="mt-1">
              <StatusBadge status={overallStatus} />
            </div>
          </div>
          <span className="text-xs font-mono-tech text-slate-400">AC-201</span>
        </div>
        <div className="iiot-panel p-3">
          <div className="text-[10px] uppercase tracking-wider text-slate-400">Operating State</div>
          <div className={`text-xs font-mono-tech mt-1.5 ${engine.isRunning ? "text-emerald-300" : "text-amber-300"}`}>
            ● {engine.isRunning ? "STREAMING (1.4 s)" : "PAUSED"}
          </div>
        </div>
        <div className="iiot-panel p-3">
          <div className="text-[10px] uppercase tracking-wider text-slate-400">Rule Indicators Triggered</div>
          <div className="text-sm font-mono-tech font-semibold text-white mt-0.5">
            {triggeredRules}/{rules.length}{" "}
            <span className="text-[10px] font-normal text-slate-400">rule-based</span>
          </div>
        </div>
        <div className="iiot-panel p-3">
          <div className="text-[10px] uppercase tracking-wider text-slate-400">Last Telemetry Update</div>
          <div className="text-sm font-mono-tech font-semibold text-sky-300 mt-0.5">{engine.lastUpdated}</div>
        </div>
      </div>

      {/* Primary KPIs */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5 mb-4">
        <div className="iiot-kpi p-3">
          <div className="flex items-start justify-between gap-1.5">
            <span className="text-[10px] uppercase tracking-wider text-slate-400">Vibration</span>
            <StatusBadge status={ch.vibration.status} />
          </div>
          <div className="text-xl sm:text-2xl font-mono-tech font-semibold text-white mt-1.5">
            {ch.vibration.value.toFixed(2)} <span className="text-xs text-slate-400">mm/s</span>
          </div>
          <div className="text-[10px] font-mono-tech text-slate-500 mt-1">
            Demo warn ≥ {DEMO_LIMITS.vibWarn} • crit ≥ {DEMO_LIMITS.vibCrit}
          </div>
        </div>

        <div className="iiot-kpi p-3">
          <div className="flex items-start justify-between gap-1.5">
            <span className="text-[10px] uppercase tracking-wider text-slate-400">Motor Current</span>
            <StatusBadge status={ch.current.status} />
          </div>
          <div className="text-xl sm:text-2xl font-mono-tech font-semibold text-white mt-1.5">
            {ch.current.value.toFixed(1)} <span className="text-xs text-slate-400">A</span>
          </div>
          <div className="text-[10px] font-mono-tech text-slate-500 mt-1">
            Demo warn ≥ {DEMO_LIMITS.curWarn} • crit ≥ {DEMO_LIMITS.curCrit}
          </div>
        </div>

        <div className="iiot-kpi p-3">
          <div className="flex items-start justify-between gap-1.5">
            <span className="text-[10px] uppercase tracking-wider text-slate-400">Supply Voltage</span>
            <StatusBadge status={ch.voltage.status} />
          </div>
          <div className="text-xl sm:text-2xl font-mono-tech font-semibold text-white mt-1.5">
            {ch.voltage.value.toFixed(1)} <span className="text-xs text-slate-400">V</span>
          </div>
          <div className="text-[10px] font-mono-tech text-slate-500 mt-1">
            Demo band {DEMO_LIMITS.voltLowWarn}–{DEMO_LIMITS.voltHighWarn} V
          </div>
        </div>

        <div className="iiot-kpi p-3">
          <div className="flex items-start justify-between gap-1.5">
            <span className="text-[10px] uppercase tracking-wider text-slate-400">Discharge Pressure</span>
            <StatusBadge status={ch.pressure.status} />
          </div>
          <div className="text-xl sm:text-2xl font-mono-tech font-semibold text-sky-300 mt-1.5">
            {ch.pressure.value.toFixed(2)} <span className="text-xs text-slate-400">bar</span>
          </div>
          <div className="text-[10px] font-mono-tech text-slate-500 mt-1">
            Demo band {DEMO_LIMITS.pressLowWarn}–{DEMO_LIMITS.pressHighWarn} bar
          </div>
        </div>

        <div className="iiot-kpi p-3">
          <div className="flex items-start justify-between gap-1.5">
            <span className="text-[10px] uppercase tracking-wider text-slate-400">Discharge Temp</span>
            <StatusBadge status={ch.dischargeTemp.status} />
          </div>
          <div className="text-xl sm:text-2xl font-mono-tech font-semibold text-white mt-1.5">
            {ch.dischargeTemp.value.toFixed(1)} <span className="text-xs text-slate-400">°C</span>
          </div>
          <div className="text-[10px] font-mono-tech text-slate-500 mt-1">
            Demo warn ≥ {DEMO_LIMITS.tempWarn} • crit ≥ {DEMO_LIMITS.tempCrit}
          </div>
        </div>

        <div className="iiot-kpi p-3">
          <div className="flex items-start justify-between gap-1.5">
            <span className="text-[10px] uppercase tracking-wider text-slate-400">Health Index</span>
            <StatusBadge status={ch.health.status} />
          </div>
          <div className="text-xl sm:text-2xl font-mono-tech font-semibold text-emerald-300 mt-1.5">
            {ch.health.value.toFixed(0)} <span className="text-xs text-slate-400">%</span>
          </div>
          <div className="text-[10px] font-mono-tech text-slate-500 mt-1">
            Derived from rule statuses
          </div>
        </div>
      </div>

      {/* Trends + rules + abnormal conditions */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 mb-4">
        <div className="lg:col-span-7 space-y-4">
          <div className="iiot-panel p-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
              <span className="text-xs font-semibold text-slate-200">Vibration Trend (mm/s)</span>
              <span className="text-[10px] font-mono-tech text-rose-300">Simulated • Bearing Housing</span>
            </div>
            <TrendChart
              height={118}
              series={[
                {
                  label: "Vibration",
                  color: "#fb7185",
                  values: ch.vibration.history.slice(-timeRange).map((d) => d.value),
                  min: 0,
                  max: 12,
                  decimals: 1,
                },
              ]}
            />
          </div>

          <div className="iiot-panel p-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
              <span className="text-xs font-semibold text-slate-200">
                Discharge Pressure (bar) &amp; Discharge Temperature (°C)
              </span>
              <div className="flex items-center gap-3 text-[10px] font-mono-tech">
                <span className="text-sky-400">● Pressure (bar)</span>
                <span className="text-amber-400">● Temp (°C)</span>
              </div>
            </div>
            <TrendChart
              height={126}
              series={[
                {
                  label: "Pressure",
                  color: "#38bdf8",
                  values: ch.pressure.history.slice(-timeRange).map((d) => d.value),
                  min: 2.5,
                  max: 12,
                  decimals: 1,
                },
                {
                  label: "Discharge Temp",
                  color: "#f59e0b",
                  values: ch.dischargeTemp.history.slice(-timeRange).map((d) => d.value),
                  min: 45,
                  max: 135,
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
                Rule-Based Predictive Maintenance Indicators
              </h3>
              <span className="text-[10px] font-mono-tech text-amber-300/90">Illustrative Rules</span>
            </div>
            <div className="space-y-2">
              {rules.map((rule) => {
                const active = rule.status !== "normal";
                return (
                  <div
                    key={rule.id}
                    className={`rounded-lg border px-2.5 py-2 ${
                      active
                        ? "bg-amber-500/[0.06] border-amber-400/25"
                        : "bg-slate-900/80 border-slate-800"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-medium text-slate-200">{rule.name}</span>
                      <StatusBadge status={rule.status} />
                    </div>
                    <div className="text-[10px] font-mono-tech text-slate-400 mt-1 leading-snug">
                      {rule.rule}
                    </div>
                    <div className={`text-[10px] mt-1 leading-snug ${active ? "text-amber-200" : "text-slate-500"}`}>
                      → {rule.action}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="iiot-panel p-4">
            <div className="flex items-center justify-between mb-2.5">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-200">
                Abnormal Condition Indicators
              </h3>
              <span className="text-[10px] font-mono-tech text-slate-400">
                {abnormalChannels.length} active
              </span>
            </div>
            {abnormalChannels.length === 0 ? (
              <p className="text-[11px] text-slate-400 leading-relaxed">
                No abnormal process conditions. All five simulated process channels are within their
                illustrative normal bands.
              </p>
            ) : (
              <div className="space-y-1.5">
                {abnormalChannels.map((c) => (
                  <div
                    key={c.label}
                    className="flex items-center justify-between gap-2 rounded-lg bg-slate-900/90 border border-slate-800 px-2.5 py-1.5"
                  >
                    <div className="min-w-0">
                      <div className="text-[11px] text-slate-200">{c.label}</div>
                      <div className="text-[10px] font-mono-tech text-slate-400">
                        {c.value.toFixed(c.decimals ?? 1)} {c.unit} • outside illustrative demo band
                      </div>
                    </div>
                    <StatusBadge status={c.status} />
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Event log + baseline notes */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="iiot-panel p-4 lg:col-span-7">
          <div className="flex items-center justify-between mb-2.5">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-200">
              Simulated Condition &amp; Event Log
            </h3>
            <span className="text-[10px] font-mono-tech text-slate-400">{engine.events.length} entries</span>
          </div>
          <EventLogPanel events={engine.events} />
        </div>

        <div className="iiot-panel p-4 lg:col-span-5">
          <div className="flex items-center justify-between mb-2.5">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-200">
              Demo Baseline &amp; Notes
            </h3>
            <span className="text-[10px] font-mono-tech text-slate-400">AC-201 • Illustrative</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
            {BASELINE_ITEMS.map((item) => (
              <div
                key={item.label}
                className="rounded-lg bg-slate-900/80 border border-slate-800 px-2.5 py-1.5"
              >
                <div className="text-[10px] text-slate-400">{item.label}</div>
                <div className="text-[11px] font-mono-tech text-slate-200">{item.value}</div>
              </div>
            ))}
          </div>
          <p className="text-[10px] text-slate-500 mt-2.5 leading-relaxed">
            Units, baselines, limits and maintenance rules are illustrative simulation parameters for a
            generic rotary-screw air compressor. They are not manufacturer specifications and are not
            connected to real equipment.
          </p>
        </div>
      </div>
    </>
  );
}
