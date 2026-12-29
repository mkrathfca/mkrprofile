"use client";

import { useRef, useState } from "react";
import { useTelemetrySimulation } from "../../hooks/useTelemetrySimulation";
import type {
  ChannelConfig,
  CustomStepUpdater,
  TelemetrySimulationEngine,
} from "../../lib/telemetry";
import { EventLogPanel, SimToolbar, StatusBadge, TrendChart, type SimAction } from "./ui";

type CncState = "Running" | "Idle" | "Setup" | "Maintenance" | "Alarm";

interface CncMachine {
  state: CncState;
  cycleProgress: number;
  completedParts: number;
  downtimeMins: number;
}

const CNC_STATE_BUTTONS: CncState[] = ["Running", "Idle", "Setup", "Maintenance"];
const TARGET_PARTS = 180;

const IDLE_TARGETS: Record<string, number> = {
  rpm: 0,
  feedRate: 0,
  load: 4.0,
  vibration: 0.25,
  temp: 31.0,
  power: 2.4,
};

const CNC_STATE_CLASS: Record<CncState, string> = {
  Running: "status-normal",
  Idle: "status-info",
  Setup: "status-warning",
  Maintenance: "status-offline",
  Alarm: "status-critical",
};

const CNC_CHANNELS: Record<string, ChannelConfig> = {
  rpm: {
    label: "Spindle Speed",
    unit: "RPM",
    min: 0,
    max: 14000,
    normalMin: 8200,
    normalMax: 10800,
    warnHigh: 12200,
    critHigh: 13400,
    initial: 9650,
    decimals: 0,
    volatility: 220,
  },
  feedRate: {
    label: "Axis Feed Rate",
    unit: "mm/min",
    min: 0,
    max: 4500,
    normalMin: 1800,
    normalMax: 2900,
    warnHigh: 3600,
    critHigh: 4100,
    initial: 2450,
    decimals: 0,
    volatility: 85,
  },
  load: {
    label: "Spindle Load",
    unit: "%",
    min: 0,
    max: 100,
    normalMin: 42,
    normalMax: 68,
    warnHigh: 78,
    critHigh: 90,
    initial: 56.4,
    decimals: 1,
    volatility: 2.8,
  },
  vibration: {
    label: "Spindle Vibration",
    unit: "mm/s",
    min: 0.1,
    max: 8.5,
    normalMin: 1.1,
    normalMax: 2.6,
    warnHigh: 4.2,
    critHigh: 6.2,
    initial: 1.85,
    decimals: 2,
    volatility: 0.16,
  },
  temp: {
    label: "Spindle Bearing Temp",
    unit: "°C",
    min: 22,
    max: 92,
    normalMin: 38,
    normalMax: 54,
    warnHigh: 64,
    critHigh: 76,
    initial: 46.2,
    decimals: 1,
    volatility: 0.8,
  },
  power: {
    label: "Machine Power Draw",
    unit: "kW",
    min: 1.2,
    max: 34,
    normalMin: 14,
    normalMax: 22,
    warnHigh: 26,
    critHigh: 30,
    initial: 18.4,
    decimals: 1,
    volatility: 0.7,
  },
};

export function CncDashboard() {
  const [timeRange, setTimeRange] = useState(50);
  const [machineView, setMachineView] = useState<CncMachine>({
    state: "Running",
    cycleProgress: 64,
    completedParts: 142,
    downtimeMins: 18,
  });
  // Mutable machine state consumed synchronously by the simulation engine.
  const machineRef = useRef<CncMachine>({
    state: "Running",
    cycleProgress: 64,
    completedParts: 142,
    downtimeMins: 18,
  });

  const customCncStep: CustomStepUpdater = (key, ch) => {
    const m = machineRef.current;
    if (m.state === "Running") {
      if (key === "rpm") {
        m.cycleProgress += 4.5;
        if (m.cycleProgress >= 100) {
          m.cycleProgress = 0;
          m.completedParts += 1;
        }
      }
      const vol = ch.volatility ?? 1;
      const pull = (ch.initial - ch.value) * 0.06;
      ch.value = Number(
        Math.max(ch.min, Math.min(ch.max, ch.value + (Math.random() - 0.5) * vol + pull)).toFixed(
          ch.decimals ?? 1,
        ),
      );
    } else {
      if (key === "rpm") m.downtimeMins = Number((m.downtimeMins + 0.02).toFixed(1));
      const tgt = IDLE_TARGETS[key] ?? 0;
      ch.value = Number((ch.value + (tgt - ch.value) * 0.25).toFixed(ch.decimals ?? 1));
    }
  };

  // Mirrors the original render-time check: a critical load/vibration/temperature
  // reading latches the machine into the Alarm state until the operator resets it.
  const handleTick = (eng: TelemetrySimulationEngine) => {
    const chs = eng.channels;
    const isCritical =
      chs.vibration.status === "critical" || chs.temp.status === "critical" || chs.load.status === "critical";
    if (isCritical && machineRef.current.state !== "Alarm") {
      machineRef.current.state = "Alarm";
    }
    // Publish a fresh snapshot of the mutable machine state for this render pass.
    setMachineView({ ...machineRef.current });
  };

  const { engine, refresh, start, pause, reset, setSpeed, stepNow } = useTelemetrySimulation({
    channels: CNC_CHANNELS,
    tickMs: 1200,
    updater: customCncStep,
    onTick: handleTick,
  });

  const handleAction = (action: SimAction) => {
    if (action === "start") {
      start();
    } else if (action === "pause") {
      pause();
    } else if (action === "reset") {
      machineRef.current = { state: "Running", cycleProgress: 64, completedParts: 142, downtimeMins: 18 };
      setMachineView({ ...machineRef.current });
      reset();
    } else if (action === "warn") {
      machineRef.current.state = "Running";
      setMachineView({ ...machineRef.current });
      stepNow({ vibration: 4.65, temp: 66.2 });
    } else if (action === "crit") {
      machineRef.current.state = "Alarm";
      setMachineView({ ...machineRef.current });
      stepNow({ load: 93.5, vibration: 6.8 });
    }
  };

  const handleStateSelect = (st: CncState) => {
    machineRef.current.state = st;
    setMachineView({ ...machineRef.current });
    engine.logEvent("info", `Machine operating state switched to ${st}`);
    refresh();
  };

  const ch = engine.channels;
  const machineState = machineView.state;
  const { cycleProgress, completedParts, downtimeMins } = machineView;
  const utilization = Math.max(
    45,
    Math.min(98, Math.round((completedParts / (completedParts + downtimeMins * 0.45)) * 100)),
  );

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

      {/* Machine State Selector & Read-Only Notice */}
      <div className="iiot-panel p-3.5 mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div>
            <div className="text-[10px] uppercase tracking-wider text-slate-400">
              Cell Asset • VMC-5AX-02
            </div>
            <div className="flex items-center gap-2 mt-1">
              <span
                className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded text-[11px] font-mono-tech font-semibold ${CNC_STATE_CLASS[machineState]}`}
              >
                ● {machineState.toUpperCase()}
              </span>
              <span className="text-xs font-mono-tech text-slate-300">Program: O4018_IMPELLER_FINISH</span>
            </div>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-[10px] font-mono-tech text-slate-400 mr-1">SIMULATE STATE:</span>
          {CNC_STATE_BUTTONS.map((st) => (
            <button
              key={st}
              type="button"
              data-cnc-state={st}
              onClick={() => handleStateSelect(st)}
              className={`px-2.5 py-1 rounded text-[11px] font-mono-tech cursor-pointer transition ${
                machineState === st
                  ? "bg-sky-500/25 text-sky-200 border border-sky-400/50"
                  : "bg-slate-800/80 text-slate-400 hover:text-white border border-slate-700"
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {/* Top Row: Vector CNC Illustration + Instrument Gauges */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 mb-4">
        {/* CNC Machine Overview & Production Cycle */}
        <div className="iiot-panel p-4 lg:col-span-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-200">
                5-Axis CNC Enclosure Telemetry
              </h3>
              <span className="text-[10px] font-mono-tech text-slate-400">Read-Only Monitor</span>
            </div>
            <svg viewBox="0 0 280 148" className="w-full max-w-[290px] mx-auto block my-1">
              {/* Machine Frame */}
              <rect x="20" y="14" width="240" height="118" rx="10" fill="#0b111c" stroke="#475569" strokeWidth="2" />
              <rect x="34" y="28" width="142" height="86" rx="6" fill="#070b12" stroke="#334155" strokeWidth="1.5" />
              {/* Spindle Head */}
              <rect x="92" y="32" width="26" height="32" rx="3" fill="#1e293b" stroke="#38bdf8" strokeWidth="1.4" />
              <polygon
                points="100,64 110,64 105,80"
                fill={machineState === "Running" ? "#38bdf8" : "#64748b"}
              />
              {/* Workpiece Table */}
              <rect x="64" y="88" width="82" height="14" rx="2" fill="#334155" />
              <rect x="86" y="80" width="38" height="8" rx="1.5" fill="#10b981" opacity="0.85" />
              {/* Operator HMI Panel */}
              <rect x="190" y="32" width="56" height="44" rx="4" fill="#0f172a" stroke="#475569" strokeWidth="1.2" />
              <text x="218" y="49" textAnchor="middle" fill="#38bdf8" fontSize="9" fontFamily="JetBrains Mono">
                {ch.rpm.value} RPM
              </text>
              <text x="218" y="63" textAnchor="middle" fill="#10b981" fontSize="8.5" fontFamily="JetBrains Mono">
                {ch.load.value}% LOAD
              </text>
              {/* Stack Light */}
              <rect
                x="212"
                y="4"
                width="12"
                height="10"
                rx="2"
                fill={
                  machineState === "Alarm" ? "#ef4444" : machineState === "Running" ? "#10b981" : "#f59e0b"
                }
              />
            </svg>
          </div>

          {/* Production Cycle Progress */}
          <div className="pt-3 border-t border-slate-800 space-y-2">
            <div className="flex justify-between text-xs">
              <span className="text-slate-300">Active Cycle Progress</span>
              <span className="font-mono-tech text-sky-300 font-semibold">{Math.round(cycleProgress)}%</span>
            </div>
            <div className="w-full h-2 rounded-full bg-slate-800 overflow-hidden">
              <div
                className="h-full bg-sky-400 transition-all duration-300"
                style={{ width: `${Math.min(100, Math.round(cycleProgress))}%` }}
              ></div>
            </div>
            <div className="grid grid-cols-3 gap-2 pt-1 text-center">
              <div className="rounded bg-slate-900/90 p-2 border border-slate-800">
                <div className="text-[10px] text-slate-400">Parts / Target</div>
                <div className="text-xs font-mono-tech font-semibold text-white mt-0.5">
                  {completedParts} / {TARGET_PARTS}
                </div>
              </div>
              <div className="rounded bg-slate-900/90 p-2 border border-slate-800">
                <div className="text-[10px] text-slate-400">Utilisation</div>
                <div className="text-xs font-mono-tech font-semibold text-emerald-300 mt-0.5">
                  {utilization}%
                </div>
              </div>
              <div className="rounded bg-slate-900/90 p-2 border border-slate-800">
                <div className="text-[10px] text-slate-400">Downtime</div>
                <div className="text-xs font-mono-tech font-semibold text-amber-300 mt-0.5">
                  {downtimeMins}m
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* 6 Real-Time Instrument KPIs */}
        <div className="lg:col-span-7 grid grid-cols-2 sm:grid-cols-3 gap-3">
          {Object.entries(ch).map(([k, item]) => {
            const pct = Math.max(4, Math.min(100, ((item.value - item.min) / (item.max - item.min)) * 100));
            const barClr =
              item.status === "critical"
                ? "bg-rose-500"
                : item.status === "warning"
                  ? "bg-amber-400"
                  : "bg-sky-400";
            return (
              <div key={k} className="iiot-kpi p-3.5 flex flex-col justify-between">
                <div className="flex items-center justify-between gap-1">
                  <span className="text-[11px] text-slate-400">{item.label}</span>
                  <StatusBadge status={item.status} />
                </div>
                <div className="my-2">
                  <div className="text-2xl font-mono-tech font-semibold text-white">
                    {item.value} <span className="text-xs text-slate-400 font-normal">{item.unit}</span>
                  </div>
                </div>
                <div className="w-full h-1.5 rounded-full bg-slate-800 overflow-hidden">
                  <div
                    className={`h-full ${barClr} transition-all duration-300`}
                    style={{ width: `${pct.toFixed(0)}%` }}
                  ></div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Historical Trends + Alarm Log */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="iiot-panel p-4 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-200">
              Spindle Load (%), Temp (°C) &amp; Power (kW)
            </h3>
            <div className="flex items-center gap-3 text-[10px] font-mono-tech">
              <span className="text-sky-400">● Load %</span>
              <span className="text-amber-400">● Temp °C</span>
              <span className="text-emerald-400">● Power kW</span>
            </div>
          </div>
          <TrendChart
            height={135}
            series={[
              {
                label: "Load",
                color: "#38bdf8",
                values: ch.load.history.slice(-timeRange).map((d) => d.value),
                min: 0,
                max: 100,
                decimals: 0,
              },
              {
                label: "Temp",
                color: "#f59e0b",
                values: ch.temp.history.slice(-timeRange).map((d) => d.value),
                min: 20,
                max: 95,
                decimals: 0,
              },
              {
                label: "Power",
                color: "#10b981",
                values: ch.power.history.slice(-timeRange).map((d) => d.value),
                min: 0,
                max: 35,
                decimals: 0,
              },
            ]}
          />
        </div>

        <div className="iiot-panel p-4 lg:col-span-5">
          <div className="flex items-center justify-between mb-2.5">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-200">
              CNC Diagnostics &amp; Maintenance Log
            </h3>
            <span className="text-[10px] font-mono-tech text-slate-400">Simulated</span>
          </div>
          <EventLogPanel events={engine.events} />
        </div>
      </div>
    </>
  );
}
