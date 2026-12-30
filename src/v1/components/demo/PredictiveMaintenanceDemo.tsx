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

type Scenario = "normal" | "vibration" | "temperature" | "combined" | "warning" | "critical";
type ScenarioTarget = {
  vibration: number;
  bearingTemp: number;
  motorCurrent: number;
  acoustic: number;
};
type SensorCause = "vibration" | "thermal" | "electrical" | "acoustic";
type DominantCause = "none" | SensorCause | "combined";

const SCENARIO_TARGETS: Record<Scenario, ScenarioTarget> = {
  normal: { vibration: 2.6, bearingTemp: 58.0, motorCurrent: 13.8, acoustic: 73.0 },
  vibration: { vibration: 6.5, bearingTemp: 63.0, motorCurrent: 15.2, acoustic: 82.0 },
  temperature: { vibration: 3.0, bearingTemp: 88.0, motorCurrent: 16.5, acoustic: 79.0 },
  combined: { vibration: 7.3, bearingTemp: 89.0, motorCurrent: 22.6, acoustic: 91.0 },
  warning: { vibration: 6.8, bearingTemp: 87.0, motorCurrent: 21.5, acoustic: 89.5 },
  critical: { vibration: 9.4, bearingTemp: 99.0, motorCurrent: 28.2, acoustic: 100.0 },
};

const SCENARIO_INFO: Record<Scenario, string> = {
  normal: "Healthy baseline. All simulated parameters sit inside their illustrative normal bands.",
  vibration: "Bearing vibration ramps into the warning band while the other parameters stay near normal.",
  temperature: "Bearing temperature ramps into the warning band — a thermal-dominant degradation pattern.",
  combined: "Several parameters ramp together into warning bands over successive ticks.",
  warning: "Warning-level target applied immediately so warning events are logged now.",
  critical: "Critical-level target applied immediately so critical alarms are logged now.",
};

const SCENARIO_BUTTONS: { id: Scenario; label: string; activeCls: string; aria: string }[] = [
  { id: "normal", label: "Reset / Start Normal", activeCls: "bg-emerald-500/20 text-emerald-200 border-emerald-400/50", aria: "Reset simulation and start from the normal baseline" },
  { id: "vibration", label: "Increase Vibration", activeCls: "bg-amber-500/20 text-amber-200 border-amber-400/50", aria: "Scenario: gradually increase vibration into the warning band" },
  { id: "temperature", label: "Increase Temperature", activeCls: "bg-amber-500/20 text-amber-200 border-amber-400/50", aria: "Scenario: gradually increase bearing temperature into the warning band" },
  { id: "combined", label: "Combined Degradation", activeCls: "bg-amber-500/20 text-amber-200 border-amber-400/50", aria: "Scenario: gradually degrade several parameters into warning bands together" },
  { id: "warning", label: "Generate Warning", activeCls: "bg-amber-500/25 text-amber-100 border-amber-400/60", aria: "Scenario: immediately apply warning-level values and log warning events" },
  { id: "critical", label: "Generate Critical Alarm", activeCls: "bg-rose-500/20 text-rose-200 border-rose-400/60", aria: "Scenario: immediately apply critical-level values and log critical alarms" },
];

const DEMO_PARAMS = { vibWarn: 5.8, vibCrit: 8.5, tempWarn: 82, tempCrit: 96, curWarn: 22, curCrit: 27, acoWarn: 88, acoCrit: 98 };

const PRED_MAINT_CHANNELS: Record<string, ChannelConfig> = {
  vibration: { label: "Bearing Vibration", unit: "mm/s", min: 0.2, max: 16, normalMin: 1.2, normalMax: 4.2, warnHigh: DEMO_PARAMS.vibWarn, critHigh: DEMO_PARAMS.vibCrit, initial: 2.6, decimals: 2, volatility: 0.14 },
  bearingTemp: { label: "Bearing Temperature", unit: "°C", min: 25, max: 130, normalMin: 40, normalMax: 70, warnHigh: DEMO_PARAMS.tempWarn, critHigh: DEMO_PARAMS.tempCrit, initial: 58.0, decimals: 1, volatility: 0.45 },
  motorCurrent: { label: "Motor Current", unit: "A", min: 2, max: 40, normalMin: 8, normalMax: 18, warnHigh: DEMO_PARAMS.curWarn, critHigh: DEMO_PARAMS.curCrit, initial: 13.8, decimals: 1, volatility: 0.3 },
  acoustic: { label: "Acoustic Level", unit: "dB", min: 45, max: 120, normalMin: 55, normalMax: 80, warnHigh: DEMO_PARAMS.acoWarn, critHigh: DEMO_PARAMS.acoCrit, initial: 73.0, decimals: 1, volatility: 0.4 },
  health: { label: "Equipment Health Index", unit: "%", min: 20, max: 100, normalMin: 86, normalMax: 99, warnLow: 75, critLow: 55, initial: 97, decimals: 0, volatility: 0.5 },
};

const CAUSE_LABELS: Record<DominantCause, string> = {
  none: "None — all within bands",
  vibration: "Vibration",
  thermal: "Bearing temperature",
  electrical: "Motor current",
  acoustic: "Acoustic level",
  combined: "Combined (multiple parameters)",
};

const COMPARISON_ROWS = [
  { label: "Vibration", normalBand: "1.2–4.2 mm/s", abnormalBand: `warn ≥ ${DEMO_PARAMS.vibWarn} • crit ≥ ${DEMO_PARAMS.vibCrit}`, unit: "mm/s", decimals: 2 },
  { label: "Bearing temperature", normalBand: "40–70 °C", abnormalBand: `warn ≥ ${DEMO_PARAMS.tempWarn} • crit ≥ ${DEMO_PARAMS.tempCrit}`, unit: "°C", decimals: 1 },
  { label: "Motor current", normalBand: "8–18 A", abnormalBand: `warn ≥ ${DEMO_PARAMS.curWarn} • crit ≥ ${DEMO_PARAMS.curCrit}`, unit: "A", decimals: 1 },
  { label: "Acoustic level", normalBand: "55–80 dB", abnormalBand: `warn ≥ ${DEMO_PARAMS.acoWarn} • crit ≥ ${DEMO_PARAMS.acoCrit}`, unit: "dB", decimals: 1 },
];

const RULE_LINES = [
  "vibration ≥ 5.8 mm/s → WARN | ≥ 8.5 mm/s → CRIT",
  "bearing temp ≥ 82 °C → WARN | ≥ 96 °C → CRIT",
  "motor current ≥ 22 A → WARN | ≥ 27 A → CRIT",
  "acoustic ≥ 88 dB → WARN | ≥ 98 dB → CRIT",
  "health = 98 − weighted exceedance penalty (clamped 22–99)",
  "health ≤ 75% → WARN | ≤ 55% → CRIT",
];

function worstStatus(statuses: ChannelStatus[]): ChannelStatus {
  if (statuses.includes("critical")) return "critical";
  if (statuses.includes("warning")) return "warning";
  return "normal";
}

function statusTextCls(status: ChannelStatus): string {
  if (status === "critical") return "text-rose-300";
  if (status === "warning") return "text-amber-300";
  return "text-emerald-300";
}

function ParamKpi({
  label, value, unit, status, hint,
}: { label: string; value: string; unit: string; status: ChannelStatus; hint: string }) {
  return (
    <div className="iiot-kpi p-3">
      <div className="flex items-start justify-between gap-1.5">
        <span className="text-[10px] uppercase tracking-wider text-slate-400">{label}</span>
        <StatusBadge status={status} />
      </div>
      <div className="text-xl sm:text-2xl font-mono-tech font-semibold text-white mt-1.5">
        {value} <span className="text-xs text-slate-400">{unit}</span>
      </div>
      <div className="text-[10px] font-mono-tech text-slate-500 mt-1">{hint}</div>
    </div>
  );
}

export function PredictiveMaintenanceDemo() {
  const [timeRange, setTimeRange] = useState(50);
  const [scenario, setScenario] = useState<Scenario>("normal");
  const scenarioRef = useRef<Scenario>("normal");

  const customStep = useCallback<CustomStepUpdater>((key, ch, eng) => {
    if (key === "health") {
      // Health is derived last from the simulated parameters and the rule statuses below.
      const c = eng.channels;
      const penalty =
        Math.max(0, c.vibration.value - c.vibration.normalMax) * 3.2 +
        Math.max(0, c.bearingTemp.value - c.bearingTemp.normalMax) * 0.7 +
        Math.max(0, c.motorCurrent.value - c.motorCurrent.normalMax) * 1.6 +
        Math.max(0, c.acoustic.value - c.acoustic.normalMax) * 0.5;
      let h = Math.max(22, Math.min(99, 98 - penalty + (Math.random() - 0.5) * 1.2));
      const statuses: ChannelStatus[] = [c.vibration.status, c.bearingTemp.status, c.motorCurrent.status, c.acoustic.status];
      if (statuses.includes("critical")) h = Math.min(h, 48);
      else if (statuses.includes("warning")) h = Math.min(h, 74);
      ch.value = Number(h.toFixed(0));
      return;
    }

    // First-order lag toward the active scenario target plus a little simulated noise.
    const target = SCENARIO_TARGETS[scenarioRef.current];
    let targetValue = ch.value;
    if (key === "vibration") targetValue = target.vibration;
    else if (key === "bearingTemp") targetValue = target.bearingTemp;
    else if (key === "motorCurrent") targetValue = target.motorCurrent;
    else if (key === "acoustic") targetValue = target.acoustic;
    const response = key === "bearingTemp" ? 0.22 : key === "acoustic" ? 0.3 : 0.34;
    const noise = (Math.random() - 0.5) * (ch.volatility ?? 0.3);
    const next = ch.value + (targetValue - ch.value) * response + noise;
    ch.value = Number(Math.max(ch.min, Math.min(ch.max, next)).toFixed(ch.decimals ?? 1));
  }, []);

  const { engine, start, pause, setSpeed, stepNow } = useTelemetrySimulation({
    channels: PRED_MAINT_CHANNELS,
    tickMs: 1300,
    maxHistory: 70,
    updater: customStep,
  });

  const applyScenario = (next: Scenario, immediate = false) => {
    scenarioRef.current = next;
    setScenario(next);
    if (next === "normal") {
      engine.reset(true);
      return;
    }
    if (immediate) stepNow(SCENARIO_TARGETS[next]);
    else stepNow();
  };

  const handleAction = (action: SimAction) => {
    if (action === "start") start();
    else if (action === "pause") pause();
    else if (action === "reset") applyScenario("normal");
    else if (action === "warn") applyScenario("warning", true);
    else if (action === "crit") applyScenario("critical", true);
  };

  const ch = engine.channels;
  const sensorList = [ch.vibration, ch.bearingTemp, ch.motorCurrent, ch.acoustic];
  const overallStatus = worstStatus([...sensorList.map((s) => s.status), ch.health.status]);
  const triggeredSensors = sensorList.filter((s) => s.status !== "normal");
  const anyAbnormal = triggeredSensors.length > 0;

  // Normalized exceedance above each illustrative warning threshold identifies the dominant cause.
  const causeScores: { id: SensorCause; score: number }[] = [
    { id: "vibration", score: Math.max(0, ch.vibration.value - DEMO_PARAMS.vibWarn) / (DEMO_PARAMS.vibCrit - DEMO_PARAMS.vibWarn) },
    { id: "thermal", score: Math.max(0, ch.bearingTemp.value - DEMO_PARAMS.tempWarn) / (DEMO_PARAMS.tempCrit - DEMO_PARAMS.tempWarn) },
    { id: "electrical", score: Math.max(0, ch.motorCurrent.value - DEMO_PARAMS.curWarn) / (DEMO_PARAMS.curCrit - DEMO_PARAMS.curWarn) },
    { id: "acoustic", score: Math.max(0, ch.acoustic.value - DEMO_PARAMS.acoWarn) / (DEMO_PARAMS.acoCrit - DEMO_PARAMS.acoWarn) },
  ];
  const topCause = causeScores.reduce((best, cur) => (cur.score > best.score ? cur : best), causeScores[0]);
  const dominantId: DominantCause = !anyAbnormal ? "none" : triggeredSensors.length >= 3 ? "combined" : topCause.id;

  let recStatus: ChannelStatus = "normal";
  let recPriority = "ROUTINE";
  let recTitle = "Continue normal operation";
  let recDetail =
    "No rule thresholds are exceeded. Keep trending vibration, bearing temperature, current and acoustic level, and follow the illustrative periodic inspection plan.";
  let recWindow = "Next planned service window";

  if (overallStatus !== "normal") {
    recStatus = overallStatus;
    const urgent = overallStatus === "critical";
    recPriority = urgent ? "P1 — CRITICAL" : "P2 — WARNING";
    recWindow = urgent ? "Immediate — escalate (demo)" : "Within 24 h (demo)";
    if (dominantId === "combined") {
      recTitle = "Multi-parameter degradation — plan combined inspection";
      recDetail = `${triggeredSensors.length} of 4 simulated parameters are outside their illustrative bands. Rule-based guidance: inspect bearings, lubrication/cooling and motor loading together; isolate the asset if critical.`;
    } else if (dominantId === "vibration") {
      recTitle = "Inspect bearings & rotating assembly";
      recDetail = "Vibration shows the largest normalized rule exceedance. Rule-based guidance: check bearing condition, shaft alignment, balance and mounting fasteners before the next production run.";
    } else if (dominantId === "thermal") {
      recTitle = "Inspect lubrication & cooling";
      recDetail = "Bearing temperature shows the largest normalized rule exceedance. Rule-based guidance: verify lubricant level and condition, cooling airflow and bearing preload.";
    } else if (dominantId === "electrical") {
      recTitle = "Inspect motor electrical load";
      recDetail = "Motor current shows the largest normalized rule exceedance. Rule-based guidance: check supply voltage balance, terminal tightness and mechanical drag on the driven equipment.";
    } else if (dominantId === "acoustic") {
      recTitle = "Inspect for abnormal noise or leakage";
      recDetail = "Acoustic level shows the largest normalized rule exceedance. Rule-based guidance: perform an audible/ultrasonic leak and wear check around bearings and seals.";
    }
  }

  const recAccentCls =
    recStatus === "critical"
      ? "bg-rose-500/[0.08] border-rose-400/35"
      : recStatus === "warning"
        ? "bg-amber-500/[0.08] border-amber-400/35"
        : "bg-emerald-500/[0.07] border-emerald-400/30";
  const warningEvents = engine.events.filter((e) => e.severity === "warning").length;
  const criticalEvents = engine.events.filter((e) => e.severity === "critical").length;
  const currentValues: Record<string, { value: number; status: ChannelStatus }> = {
    Vibration: { value: ch.vibration.value, status: ch.vibration.status },
    "Bearing temperature": { value: ch.bearingTemp.value, status: ch.bearingTemp.status },
    "Motor current": { value: ch.motorCurrent.value, status: ch.motorCurrent.status },
    "Acoustic level": { value: ch.acoustic.value, status: ch.acoustic.status },
  };
  const paramCards = [
    { label: "Vibration", value: ch.vibration.value.toFixed(2), unit: "mm/s", status: ch.vibration.status, hint: `Demo warn ≥ ${DEMO_PARAMS.vibWarn} • crit ≥ ${DEMO_PARAMS.vibCrit}` },
    { label: "Bearing Temp", value: ch.bearingTemp.value.toFixed(1), unit: "°C", status: ch.bearingTemp.status, hint: `Demo warn ≥ ${DEMO_PARAMS.tempWarn} • crit ≥ ${DEMO_PARAMS.tempCrit}` },
    { label: "Motor Current", value: ch.motorCurrent.value.toFixed(1), unit: "A", status: ch.motorCurrent.status, hint: `Demo warn ≥ ${DEMO_PARAMS.curWarn} • crit ≥ ${DEMO_PARAMS.curCrit}` },
    { label: "Acoustic Level", value: ch.acoustic.value.toFixed(1), unit: "dB", status: ch.acoustic.status, hint: `Demo warn ≥ ${DEMO_PARAMS.acoWarn} • crit ≥ ${DEMO_PARAMS.acoCrit}` },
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

      <div className="iiot-panel p-3.5 mb-3 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-sm font-semibold text-white">Industrial Predictive Maintenance Lab</h2>
          <p className="text-[10px] sm:text-[11px] text-slate-400 mt-0.5 leading-relaxed">
            Simulated equipment degradation driven by transparent threshold rules — rule-based simulation,
            NOT an actual predictive AI/ML model.
          </p>
        </div>
        <span className="text-[10px] font-mono-tech px-2 py-1 rounded status-info">RULE-BASED • NO ML MODEL</span>
      </div>

      <SimToolbar
        isRunning={engine.isRunning}
        speed={engine.speedMultiplier}
        timeRange={timeRange}
        showAlarmTriggers={true}
        onAction={handleAction}
        onSpeed={setSpeed}
        onRange={setTimeRange}
      />

      {/* Scenario controls */}
      <div className="iiot-panel p-3.5 mb-4">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-200">
            Degradation Scenario Controls (Simulated)
          </h3>
          <span className="text-[10px] font-mono-tech text-slate-400">
            Active: {scenario.toUpperCase()} • max history 70 samples
          </span>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {SCENARIO_BUTTONS.map((btn) => {
            const active = scenario === btn.id;
            return (
              <button
                key={btn.id}
                type="button"
                aria-pressed={active}
                aria-label={btn.aria}
                onClick={() => applyScenario(btn.id, btn.id === "warning" || btn.id === "critical")}
                className={`px-2.5 py-1.5 rounded-md text-[11px] font-mono-tech border cursor-pointer transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400 ${
                  active
                    ? btn.activeCls
                    : "bg-slate-900/80 text-slate-300 border-slate-700 hover:border-slate-500 hover:text-white"
                }`}
              >
                {btn.label}
              </button>
            );
          })}
        </div>
        <p className="text-[10px] text-slate-400 mt-2 leading-relaxed">{SCENARIO_INFO[scenario]}</p>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-2.5 mb-4">
        <div className="iiot-kpi p-3 col-span-2 lg:col-span-1">
          <div className="flex items-start justify-between gap-1.5">
            <span className="text-[10px] uppercase tracking-wider text-slate-400">Health Index</span>
            <StatusBadge status={ch.health.status} />
          </div>
          <div className="text-2xl sm:text-3xl font-mono-tech font-semibold text-white mt-1.5">
            {ch.health.value.toFixed(0)}<span className="text-sm text-slate-400 ml-1">%</span>
          </div>
          <div className="h-1.5 w-full rounded-full bg-slate-800 overflow-hidden mt-1.5">
            <div
              className={`h-full rounded-full transition-all ${
                ch.health.status === "critical" ? "bg-rose-500" : ch.health.status === "warning" ? "bg-amber-400" : "bg-emerald-400"
              }`}
              style={{ width: `${Math.max(0, Math.min(100, ch.health.value))}%` }}
            ></div>
          </div>
          <div className="text-[10px] font-mono-tech text-slate-500 mt-1">
            Rule-derived • demo warn ≤ 75% • crit ≤ 55%
          </div>
        </div>
        {paramCards.map((card) => (
          <ParamKpi key={card.label} {...card} />
        ))}
      </div>

      {/* Trends + recommendation + comparison */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 mb-4">
        <div className="iiot-panel p-3.5 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-200">
              Rolling Degradation Trends (Simulated)
            </h3>
            <span className="text-[10px] font-mono-tech text-slate-400">
              {engine.isRunning ? "● Streaming" : "❚❚ Paused"} • {engine.lastUpdated}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-3 text-[10px] font-mono-tech mb-0.5">
            <span className="text-rose-400">● Vibration (mm/s)</span>
            <span className="text-amber-400">● Bearing temp (°C)</span>
          </div>
          <TrendChart
            height={110}
            series={[
              { label: "Vibration", color: "#fb7185", values: ch.vibration.history.slice(-timeRange).map((d) => d.value), min: 0, max: 12, decimals: 1 },
              { label: "Bearing Temp", color: "#f59e0b", values: ch.bearingTemp.history.slice(-timeRange).map((d) => d.value), min: 30, max: 115, decimals: 0 },
            ]}
          />

          <div className="flex flex-wrap items-center justify-between gap-2 mt-3 pt-3 border-t border-slate-800 mb-0.5">
            <div className="flex flex-wrap items-center gap-3 text-[10px] font-mono-tech">
              <span className="text-emerald-400">● Motor current (A)</span>
              <span className="text-violet-400">● Acoustic (dB)</span>
            </div>
            <span className="text-[10px] font-mono-tech text-slate-500">Dual-scale overlay</span>
          </div>
          <TrendChart
            height={112}
            series={[
              { label: "Motor Current", color: "#34d399", values: ch.motorCurrent.history.slice(-timeRange).map((d) => d.value), min: 0, max: 34, decimals: 0 },
              { label: "Acoustic", color: "#a78bfa", values: ch.acoustic.history.slice(-timeRange).map((d) => d.value), min: 45, max: 115, decimals: 0 },
            ]}
          />
        </div>

        <div className="lg:col-span-5 space-y-4">
          <div className="iiot-panel p-4">
            <div className="flex items-center justify-between gap-2 mb-2.5">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-200">
                Maintenance Recommendation
              </h3>
              <StatusBadge status={recStatus} label={recPriority} />
            </div>
            <div className={`rounded-lg border p-3 ${recAccentCls}`}>
              <div className="text-[13px] font-semibold text-white leading-snug">{recTitle}</div>
              <p className="text-[11px] text-slate-200 leading-relaxed mt-1.5">{recDetail}</p>
              <div className="flex flex-wrap items-center justify-between gap-2 mt-2.5 pt-2 border-t border-slate-700/60 text-[10px] font-mono-tech">
                <span className="text-slate-300">Window: {recWindow}</span>
                <span className="text-slate-400">Dominant cause: {CAUSE_LABELS[dominantId]}</span>
              </div>
            </div>
            <p className="text-[10px] text-slate-500 mt-2.5 leading-relaxed">
              Recommendation is selected by severity and the largest normalized exceedance above the
              illustrative warning thresholds. This is rule-based logic — no trained model is running.
            </p>
          </div>

          <div className="iiot-panel p-4 overflow-x-auto">
            <div className="flex items-center justify-between mb-2.5">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-200">
                Normal vs Abnormal Reference
              </h3>
              <span className="text-[10px] font-mono-tech text-slate-400">Illustrative Bands</span>
            </div>
            <table className="w-full text-left border-collapse text-[11px] min-w-[440px]">
              <thead>
                <tr className="border-b border-slate-800 text-[10px] uppercase tracking-wider text-slate-400">
                  <th className="py-1.5 pr-2">Parameter</th>
                  <th className="py-1.5 px-2">Normal (Demo)</th>
                  <th className="py-1.5 px-2">Abnormal Trigger (Demo)</th>
                  <th className="py-1.5 pl-2">Current</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70">
                {COMPARISON_ROWS.map((row) => {
                  const live = currentValues[row.label];
                  return (
                    <tr key={row.label} className="hover:bg-white/[0.02]">
                      <td className="py-2 pr-2 text-slate-200 font-medium">{row.label}</td>
                      <td className="py-2 px-2 font-mono-tech text-slate-400">{row.normalBand}</td>
                      <td className="py-2 px-2 font-mono-tech text-slate-400">{row.abnormalBand}</td>
                      <td className={`py-2 pl-2 font-mono-tech font-semibold ${statusTextCls(live.status)}`}>
                        {live.value.toFixed(row.decimals)} {row.unit}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Rule logic + event history */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="iiot-panel p-4 lg:col-span-5">
          <div className="flex items-center justify-between mb-2.5">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-200">
              Transparent Rule Logic
            </h3>
            <span className="text-[10px] font-mono-tech text-amber-300/90">No ML Model</span>
          </div>
          <p className="text-[11px] text-slate-300 leading-relaxed mb-2.5">
            Every status, event and recommendation is produced by the explicit rules below. There is no
            trained model, neural network or statistical forecast in this demo.
          </p>
          <div className="space-y-1.5 font-mono-tech text-[10px]">
            {RULE_LINES.map((line) => (
              <div key={line} className="rounded bg-slate-900/90 border border-slate-800 px-2.5 py-1.5 text-slate-300">
                {line}
              </div>
            ))}
          </div>
          <p className="text-[10px] text-slate-500 mt-2.5 leading-relaxed">
            Dominant cause = largest exceedance above its warning threshold, normalized by the
            warning-to-critical span; 3 or more triggered parameters are reported as combined degradation.
          </p>
        </div>

        <div className="iiot-panel p-4 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-200">
              Warning &amp; Critical Event History
            </h3>
            <div className="flex items-center gap-2 text-[10px] font-mono-tech">
              <span className="px-2 py-0.5 rounded status-warning">{warningEvents} warning</span>
              <span className="px-2 py-0.5 rounded status-critical">{criticalEvents} critical</span>
            </div>
          </div>
          <EventLogPanel events={engine.events} />
        </div>
      </div>
    </>
  );
}
