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

/** Illustrative demo limits — not manufacturer specifications or plant-approved values. */
const DEMO_LIMITS = {
  prWarn: 74,
  prCrit: 66,
  powerWarn: 116,
  powerCrit: 124,
  invWarn: 70,
  invCrit: 80,
};

const SOLAR_CHANNELS: Record<string, ChannelConfig> = {
  irradiance: {
    label: "Plane-of-Array Irradiance",
    unit: "W/m²",
    min: 100,
    max: 1150,
    normalMin: 450,
    normalMax: 960,
    initial: 760,
    decimals: 0,
    volatility: 14,
  },
  performanceRatio: {
    label: "Performance Ratio",
    unit: "%",
    min: 55,
    max: 100,
    normalMin: 78,
    normalMax: 94,
    warnLow: DEMO_LIMITS.prWarn,
    critLow: DEMO_LIMITS.prCrit,
    initial: 84.5,
    decimals: 1,
    volatility: 0.5,
  },
  power: {
    label: "Power Generation",
    unit: "kW",
    min: 0,
    max: 135,
    normalMin: 50,
    normalMax: 112,
    warnHigh: DEMO_LIMITS.powerWarn,
    critHigh: DEMO_LIMITS.powerCrit,
    initial: 86.4,
    decimals: 1,
    volatility: 1.2,
  },
  inverterTemp: {
    label: "Inverter Temperature",
    unit: "°C",
    min: 25,
    max: 100,
    normalMin: 38,
    normalMax: 62,
    warnHigh: DEMO_LIMITS.invWarn,
    critHigh: DEMO_LIMITS.invCrit,
    initial: 51.2,
    decimals: 1,
    volatility: 0.5,
  },
  energyToday: {
    label: "Energy Generated Today",
    unit: "kWh",
    min: 0,
    max: 2000,
    normalMin: 0,
    normalMax: 2000,
    initial: 412.6,
    decimals: 2,
    volatility: 0.05,
  },
};

/** Illustrative clear-day hourly generation shape in kWh (index = hour of day). */
const DAILY_SHAPE_KWH = [
  0, 0, 0, 0, 0, 0, 8, 24, 43, 59, 72, 83, 89, 86, 79, 64, 46, 25, 8, 0, 0, 0, 0, 0,
];
const CURRENT_DEMO_HOUR = 13;

function worstStatus(statuses: ChannelStatus[]): ChannelStatus {
  if (statuses.includes("critical")) return "critical";
  if (statuses.includes("warning")) return "warning";
  return "normal";
}

export function SolarDashboard() {
  const [timeRange, setTimeRange] = useState(50);

  const customStep = useCallback<CustomStepUpdater>((key, ch, eng) => {
    const c = eng.channels;
    if (key === "irradiance") {
      const next =
        ch.value + (Math.random() - 0.5) * (ch.volatility ?? 14) + (ch.initial - ch.value) * 0.06;
      ch.value = Number(Math.max(ch.min, Math.min(ch.max, next)).toFixed(ch.decimals ?? 0));
      return;
    }
    if (key === "performanceRatio") {
      const next =
        ch.value + (Math.random() - 0.5) * (ch.volatility ?? 0.5) + (ch.initial - ch.value) * 0.05;
      ch.value = Number(Math.max(ch.min, Math.min(ch.max, next)).toFixed(ch.decimals ?? 1));
      return;
    }
    if (key === "power") {
      // Power follows irradiance and performance ratio with a gentle lag.
      const target = c.irradiance.value * 0.1136 * (c.performanceRatio.value / 84.5);
      const next =
        ch.value + (target - ch.value) * 0.18 + (Math.random() - 0.5) * (ch.volatility ?? 1.2);
      ch.value = Number(Math.max(ch.min, Math.min(ch.max, next)).toFixed(ch.decimals ?? 1));
      return;
    }
    if (key === "inverterTemp") {
      const target = 46 + c.power.value * 0.09;
      const next =
        ch.value + (target - ch.value) * 0.1 + (Math.random() - 0.5) * (ch.volatility ?? 0.5);
      ch.value = Number(Math.max(ch.min, Math.min(ch.max, next)).toFixed(ch.decimals ?? 1));
      return;
    }
    if (key === "energyToday") {
      // Accelerated demo energy accumulation: 1.2 simulated seconds per tick.
      const add = c.power.value * (1.2 / 3600) * eng.speedMultiplier;
      ch.value = Number(Math.min(ch.max, ch.value + add).toFixed(ch.decimals ?? 2));
    }
  }, []);

  const { engine, start, pause, setSpeed, stepNow } = useTelemetrySimulation({
    channels: SOLAR_CHANNELS,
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
      stepNow({ inverterTemp: 76.5, performanceRatio: 72.6 });
    } else if (action === "crit") {
      stepNow({ inverterTemp: 89, performanceRatio: 62 });
    }
  };

  const ch = engine.channels;
  const inverterStatus = worstStatus([
    ch.inverterTemp.status,
    ch.power.status,
    ch.performanceRatio.status,
  ]);
  const sessionGain = Math.max(0, ch.energyToday.value - SOLAR_CHANNELS.energyToday.initial);

  // Daily generation distribution: fixed illustrative shape with the current hour tracking live power.
  const hourlyKwh = DAILY_SHAPE_KWH.map((v, hour) =>
    hour === CURRENT_DEMO_HOUR ? Math.max(1, Math.round(ch.power.value)) : v,
  );
  const chartW = 360;
  const chartH = 132;
  const padL = 26;
  const padR = 8;
  const padT = 10;
  const padB = 22;
  const plotW = chartW - padL - padR;
  const plotH = chartH - padT - padB;
  const maxKwh = 100;
  const slotW = plotW / hourlyKwh.length;
  const barW = slotW - 4;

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

      {/* Primary KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-2.5 mb-4">
        <div className="iiot-kpi p-3">
          <div className="flex items-start justify-between gap-1.5">
            <span className="text-[10px] uppercase tracking-wider text-slate-400">Irradiance (POA)</span>
            <StatusBadge status="info" label="SIM INPUT" />
          </div>
          <div className="text-xl sm:text-2xl font-mono-tech font-semibold text-amber-300 mt-1.5">
            {ch.irradiance.value.toFixed(0)} <span className="text-xs text-slate-400">W/m²</span>
          </div>
          <div className="text-[10px] font-mono-tech text-slate-500 mt-1">
            Simulated solar input • steady daytime
          </div>
        </div>

        <div className="iiot-kpi p-3">
          <div className="flex items-start justify-between gap-1.5">
            <span className="text-[10px] uppercase tracking-wider text-slate-400">Power Generation</span>
            <StatusBadge status={ch.power.status} />
          </div>
          <div className="text-xl sm:text-2xl font-mono-tech font-semibold text-sky-300 mt-1.5">
            {ch.power.value.toFixed(1)} <span className="text-xs text-slate-400">kW</span>
          </div>
          <div className="text-[10px] font-mono-tech text-slate-500 mt-1">
            Demo warn ≥ {DEMO_LIMITS.powerWarn} • crit ≥ {DEMO_LIMITS.powerCrit} kW
          </div>
        </div>

        <div className="iiot-kpi p-3">
          <div className="flex items-start justify-between gap-1.5">
            <span className="text-[10px] uppercase tracking-wider text-slate-400">Energy Generated Today</span>
            <StatusBadge status="normal" label="METER" />
          </div>
          <div className="text-xl sm:text-2xl font-mono-tech font-semibold text-emerald-300 mt-1.5">
            {ch.energyToday.value.toFixed(2)} <span className="text-xs text-slate-400">kWh</span>
          </div>
          <div className="text-[10px] font-mono-tech text-slate-500 mt-1">
            +{sessionGain.toFixed(2)} kWh during this demo session
          </div>
        </div>

        <div className="iiot-kpi p-3">
          <div className="flex items-start justify-between gap-1.5">
            <span className="text-[10px] uppercase tracking-wider text-slate-400">Performance Ratio</span>
            <StatusBadge status={ch.performanceRatio.status} />
          </div>
          <div className="text-xl sm:text-2xl font-mono-tech font-semibold text-white mt-1.5">
            {ch.performanceRatio.value.toFixed(1)} <span className="text-xs text-slate-400">%</span>
          </div>
          <div className="text-[10px] font-mono-tech text-slate-500 mt-1">
            Demo warn ≤ {DEMO_LIMITS.prWarn}% • crit ≤ {DEMO_LIMITS.prCrit}%
          </div>
        </div>

        <div className="iiot-kpi p-3 col-span-2 lg:col-span-1">
          <div className="flex items-start justify-between gap-1.5">
            <span className="text-[10px] uppercase tracking-wider text-slate-400">Inverter Condition</span>
            <StatusBadge status={inverterStatus} />
          </div>
          <div className="text-xl sm:text-2xl font-mono-tech font-semibold text-emerald-300 mt-1.5">
            ONLINE
          </div>
          <div className="text-[10px] font-mono-tech text-slate-500 mt-1">
            INV-01 • {ch.inverterTemp.value.toFixed(1)} °C • demo derate ≥ {DEMO_LIMITS.invWarn} °C
          </div>
        </div>
      </div>

      {/* Rolling trend + daily generation distribution */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 mb-4">
        <div className="iiot-panel p-3.5 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-200">
              Rolling Generation Trend (Dual-Scale)
            </h3>
            <div className="flex items-center gap-3 text-[10px] font-mono-tech">
              <span className="text-sky-400">● Power (kW)</span>
              <span className="text-amber-400">● Irradiance (W/m²)</span>
            </div>
          </div>
          <TrendChart
            height={150}
            series={[
              {
                label: "Power",
                color: "#38bdf8",
                values: ch.power.history.slice(-timeRange).map((d) => d.value),
                min: 40,
                max: 130,
                decimals: 0,
              },
              {
                label: "Irradiance",
                color: "#fbbf24",
                values: ch.irradiance.history.slice(-timeRange).map((d) => d.value),
                min: 400,
                max: 1000,
                decimals: 0,
              },
            ]}
          />
          <p className="text-[10px] text-slate-500 mt-1.5">
            Each series is scaled independently to its own illustrative axis band; grid labels follow the
            primary power series.
          </p>
        </div>

        <div className="iiot-panel p-3.5 lg:col-span-5 flex flex-col justify-between">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-200">
                Illustrative Daily Generation Distribution
              </h3>
              <span className="text-[10px] font-mono-tech text-slate-400">kWh / hour (demo)</span>
            </div>
            <svg
              viewBox={`0 0 ${chartW} ${chartH}`}
              className="w-full h-auto block"
              role="img"
              aria-label="Illustrative hourly solar generation bar chart in kWh"
            >
              {[0, 50, 100].map((tick) => {
                const y = padT + plotH - (tick / maxKwh) * plotH;
                return (
                  <g key={tick}>
                    <line
                      x1={padL}
                      y1={y}
                      x2={chartW - padR}
                      y2={y}
                      stroke="rgba(148,163,184,0.14)"
                      strokeWidth={1}
                    />
                    <text
                      x={padL - 4}
                      y={y + 3}
                      textAnchor="end"
                      fill="#64748b"
                      fontSize={8}
                      fontFamily="JetBrains Mono, monospace"
                    >
                      {tick}
                    </text>
                  </g>
                );
              })}
              {hourlyKwh.map((val, hour) => {
                const h = Math.max(0, Math.min(1, val / maxKwh)) * plotH;
                const x = padL + hour * slotW + 2;
                const y = padT + plotH - h;
                const isNow = hour === CURRENT_DEMO_HOUR;
                return (
                  <g key={hour}>
                    <rect
                      x={x}
                      y={y}
                      width={barW}
                      height={Math.max(0.5, h)}
                      rx={1.5}
                      fill={isNow ? "#fbbf24" : "#38bdf8"}
                      opacity={isNow ? 1 : val === 0 ? 0.2 : 0.62}
                    >
                      <title>{`${String(hour).padStart(2, "0")}:00 — ${val} kWh (illustrative)`}</title>
                    </rect>
                    {isNow ? (
                      <text
                        x={x + barW / 2}
                        y={Math.max(8, y - 3)}
                        textAnchor="middle"
                        fill="#fcd34d"
                        fontSize={8}
                        fontFamily="JetBrains Mono, monospace"
                      >
                        NOW
                      </text>
                    ) : null}
                  </g>
                );
              })}
              {[0, 6, 12, 18, 23].map((hour) => (
                <text
                  key={hour}
                  x={padL + hour * slotW + slotW / 2}
                  y={chartH - 7}
                  textAnchor="middle"
                  fill="#64748b"
                  fontSize={8}
                  fontFamily="JetBrains Mono, monospace"
                >
                  {String(hour).padStart(2, "0")}h
                </text>
              ))}
            </svg>
          </div>
          <div className="pt-2.5 mt-2 border-t border-slate-800 flex flex-wrap items-center justify-between gap-2 text-[10px]">
            <span className="text-slate-400">
              Amber bar tracks live simulated AC power at the current demo hour ({CURRENT_DEMO_HOUR}:00).
            </span>
            <span className="font-mono-tech text-slate-500">
              Peak shape {Math.max(...DAILY_SHAPE_KWH)} kWh/h
            </span>
          </div>
        </div>
      </div>

      {/* Plant status + event log */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="iiot-panel p-4 lg:col-span-5">
          <div className="flex items-center justify-between mb-2.5">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-200">
              Inverter &amp; Plant Status
            </h3>
            <span className="text-[10px] font-mono-tech text-slate-400">PV-01 • Illustrative</span>
          </div>
          <div className="space-y-1.5 text-[11px]">
            <div className="flex items-center justify-between gap-2 rounded-lg bg-slate-900/80 border border-slate-800 px-2.5 py-1.5">
              <div>
                <div className="text-slate-200">Inverter INV-01</div>
                <div className="text-[10px] text-slate-500">Illustrative 120 kW class • simulated</div>
              </div>
              <StatusBadge status={inverterStatus} />
            </div>
            <div className="flex items-center justify-between gap-2 rounded-lg bg-slate-900/80 border border-slate-800 px-2.5 py-1.5">
              <span className="text-slate-300">Irradiance input</span>
              <span className="font-mono-tech text-amber-300">{ch.irradiance.value.toFixed(0)} W/m²</span>
            </div>
            <div className="flex items-center justify-between gap-2 rounded-lg bg-slate-900/80 border border-slate-800 px-2.5 py-1.5">
              <span className="text-slate-300">AC power export</span>
              <span className="font-mono-tech text-sky-300">{ch.power.value.toFixed(1)} kW</span>
            </div>
            <div className="flex items-center justify-between gap-2 rounded-lg bg-slate-900/80 border border-slate-800 px-2.5 py-1.5">
              <span className="text-slate-300">Performance ratio</span>
              <span className="font-mono-tech text-white">{ch.performanceRatio.value.toFixed(1)} %</span>
            </div>
            <div className="flex items-center justify-between gap-2 rounded-lg bg-slate-900/80 border border-slate-800 px-2.5 py-1.5">
              <span className="text-slate-300">Inverter temperature</span>
              <span className="flex items-center gap-2">
                <span className="font-mono-tech text-white">{ch.inverterTemp.value.toFixed(1)} °C</span>
                <StatusBadge status={ch.inverterTemp.status} />
              </span>
            </div>
            <div className="flex items-center justify-between gap-2 rounded-lg bg-slate-900/80 border border-slate-800 px-2.5 py-1.5">
              <span className="text-slate-300">Energy meter today</span>
              <span className="font-mono-tech text-emerald-300">{ch.energyToday.value.toFixed(2)} kWh</span>
            </div>
          </div>
          <p className="text-[10px] text-slate-500 mt-2.5 leading-relaxed">
            Last update: <span className="font-mono-tech text-slate-400">{engine.lastUpdated}</span>. All
            thresholds, ratings and the daily generation shape are illustrative simulation data.
          </p>
        </div>

        <div className="iiot-panel p-4 lg:col-span-7">
          <div className="flex items-center justify-between mb-2.5">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-200">
              Simulated Plant Event Log
            </h3>
            <span className="text-[10px] font-mono-tech text-slate-400">{engine.events.length} entries</span>
          </div>
          <EventLogPanel events={engine.events} />
        </div>
      </div>
    </>
  );
}
