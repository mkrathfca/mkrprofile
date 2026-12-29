"use client";

import { useState } from "react";
import { useTelemetrySimulation } from "../../hooks/useTelemetrySimulation";
import type { ChannelConfig, CustomStepUpdater } from "../../lib/telemetry";
import { EventLogPanel, SimToolbar, StatusBadge, TrendChart, type SimAction } from "./ui";

const FEEDERS = [
  { id: "FDR-01", name: "Main Machining Line A", vBase: 415.2, iBase: 142.0, pfBase: 0.96, kwh: 1428.4 },
  { id: "FDR-02", name: "HVAC & Chiller Plant", vBase: 413.8, iBase: 98.5, pfBase: 0.93, kwh: 964.2 },
  { id: "FDR-03", name: "Compressor & Utility Bay", vBase: 414.5, iBase: 76.2, pfBase: 0.91, kwh: 742.8 },
  { id: "FDR-04", name: "R&D Server & AI Compute Rack", vBase: 416.0, iBase: 48.4, pfBase: 0.98, kwh: 512.6 },
];

const FEEDER_BAR_COLORS = ["bg-sky-400", "bg-emerald-400", "bg-amber-400", "bg-indigo-400"];

const EMS_CHANNELS: Record<string, ChannelConfig> = {
  voltage: {
    label: "Line-to-Line Voltage",
    unit: "V",
    min: 380,
    max: 445,
    normalMin: 406,
    normalMax: 424,
    warnLow: 398,
    critLow: 390,
    warnHigh: 432,
    critHigh: 438,
    initial: 415.2,
    decimals: 1,
    volatility: 1.6,
  },
  current: {
    label: "Total Load Current",
    unit: "A",
    min: 80,
    max: 520,
    normalMin: 310,
    normalMax: 410,
    warnHigh: 445,
    critHigh: 485,
    initial: 365.1,
    decimals: 1,
    volatility: 6.5,
  },
  activePower: {
    label: "Active Power",
    unit: "kW",
    min: 50,
    max: 360,
    normalMin: 210,
    normalMax: 285,
    warnHigh: 305,
    critHigh: 335,
    initial: 249.4,
    decimals: 1,
    volatility: 4.2,
  },
  powerFactor: {
    label: "Power Factor",
    unit: "PF",
    min: 0.72,
    max: 1.0,
    normalMin: 0.93,
    normalMax: 0.99,
    warnLow: 0.89,
    critLow: 0.83,
    initial: 0.95,
    decimals: 2,
    volatility: 0.01,
  },
  frequency: {
    label: "Grid Frequency",
    unit: "Hz",
    min: 48.8,
    max: 51.2,
    normalMin: 49.85,
    normalMax: 50.15,
    warnLow: 49.5,
    critLow: 49.1,
    initial: 50.01,
    decimals: 2,
    volatility: 0.03,
  },
  energyKwh: {
    label: "Cumulative Shift Energy",
    unit: "kWh",
    min: 0,
    max: 99999,
    normalMin: 0,
    normalMax: 99999,
    initial: 3648.0,
    decimals: 1,
    volatility: 0.2,
  },
  maxDemand: {
    label: "Maximum Demand",
    unit: "kW",
    min: 100,
    max: 380,
    normalMin: 220,
    normalMax: 300,
    warnHigh: 310,
    critHigh: 340,
    initial: 274.8,
    decimals: 1,
    volatility: 0.1,
  },
};

const customEmsStep: CustomStepUpdater = (key, ch, engine) => {
  if (key === "energyKwh") {
    ch.value = Number((ch.value + engine.channels.activePower.value * (1.4 / 3600)).toFixed(2));
    return;
  }
  if (key === "maxDemand") {
    if (engine.channels.activePower.value > ch.value) {
      ch.value = engine.channels.activePower.value;
    }
    return;
  }
  const span = ch.max - ch.min;
  const vol = ch.volatility ?? span * 0.015;
  const pull = (ch.initial - ch.value) * 0.05;
  ch.value = Number(
    Math.max(ch.min, Math.min(ch.max, ch.value + (Math.random() - 0.5) * vol + pull)).toFixed(ch.decimals ?? 1),
  );
};

export function EmsDashboard() {
  const [timeRange, setTimeRange] = useState(50);
  const [selectedFeeder, setSelectedFeeder] = useState("ALL");

  const { engine, start, pause, reset, setSpeed, stepNow } = useTelemetrySimulation({
    channels: EMS_CHANNELS,
    tickMs: 1400,
    updater: customEmsStep,
  });

  const handleAction = (action: SimAction) => {
    if (action === "start") {
      start();
    } else if (action === "pause") {
      pause();
    } else if (action === "reset") {
      reset();
    } else if (action === "warn") {
      stepNow({ powerFactor: 0.86, voltage: 396.4 });
    } else if (action === "crit") {
      stepNow({ activePower: 338.5, current: 492.0 });
    }
  };

  const ch = engine.channels;
  const apparentPower = (ch.activePower.value / Math.max(0.7, ch.powerFactor.value)).toFixed(1);
  const scaleFactor = ch.activePower.value / 249.4;
  // Timestamp of the latest simulated sample keeps the feeder jitter deterministic per render.
  const nowTs = ch.voltage.history[ch.voltage.history.length - 1]?.ts ?? 0;

  const computedFeeders = FEEDERS.map((f, idx) => {
    const jitter = 1 + Math.sin(nowTs / 1800 + idx) * 0.025;
    const v = (ch.voltage.value - idx * 0.4).toFixed(1);
    const cur = (f.iBase * scaleFactor * jitter).toFixed(1);
    const kw = ((parseFloat(v) * parseFloat(cur) * 1.732 * f.pfBase) / 1000).toFixed(1);
    const kwh = (f.kwh + (ch.energyKwh.value - 3648.0) * (f.iBase / 365.1)).toFixed(1);
    const st = parseFloat(kw) > 125 ? "warning" : "normal";
    return { ...f, v, cur, kw, kwh, status: st };
  });

  const totalKw = computedFeeders.reduce((s, f) => s + parseFloat(f.kw), 0) || 1;
  const hourlyBars = [185, 192, 218, 246, 268, 274, 262, 251, 244, 258, 266, Math.round(ch.activePower.value)];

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

      {/* Primary 8 Electrical KPIs */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 mb-4">
        <div className="iiot-kpi p-3">
          <div className="flex items-center justify-between">
            <span className="text-[10px] uppercase tracking-wider text-slate-400">Voltage (L-L)</span>
            <StatusBadge status={ch.voltage.status} />
          </div>
          <div className="text-xl sm:text-2xl font-mono-tech font-semibold text-white mt-1.5">
            {ch.voltage.value.toFixed(1)} <span className="text-xs text-slate-400">V</span>
          </div>
        </div>

        <div className="iiot-kpi p-3">
          <div className="flex items-center justify-between">
            <span className="text-[10px] uppercase tracking-wider text-slate-400">Total Current</span>
            <StatusBadge status={ch.current.status} />
          </div>
          <div className="text-xl sm:text-2xl font-mono-tech font-semibold text-white mt-1.5">
            {ch.current.value.toFixed(1)} <span className="text-xs text-slate-400">A</span>
          </div>
        </div>

        <div className="iiot-kpi p-3">
          <div className="flex items-center justify-between">
            <span className="text-[10px] uppercase tracking-wider text-slate-400">Active Power</span>
            <StatusBadge status={ch.activePower.status} />
          </div>
          <div className="text-xl sm:text-2xl font-mono-tech font-semibold text-sky-300 mt-1.5">
            {ch.activePower.value.toFixed(1)} <span className="text-xs text-slate-400">kW</span>
          </div>
        </div>

        <div className="iiot-kpi p-3">
          <div className="flex items-center justify-between">
            <span className="text-[10px] uppercase tracking-wider text-slate-400">Apparent Power</span>
            <span className="text-[10px] font-mono-tech text-slate-400">3-Phase</span>
          </div>
          <div className="text-xl sm:text-2xl font-mono-tech font-semibold text-white mt-1.5">
            {apparentPower} <span className="text-xs text-slate-400">kVA</span>
          </div>
        </div>

        <div className="iiot-kpi p-3">
          <div className="flex items-center justify-between">
            <span className="text-[10px] uppercase tracking-wider text-slate-400">Power Factor</span>
            <StatusBadge status={ch.powerFactor.status} />
          </div>
          <div className="text-xl sm:text-2xl font-mono-tech font-semibold text-emerald-300 mt-1.5">
            {ch.powerFactor.value.toFixed(2)}
          </div>
        </div>

        <div className="iiot-kpi p-3">
          <div className="flex items-center justify-between">
            <span className="text-[10px] uppercase tracking-wider text-slate-400">Grid Frequency</span>
            <StatusBadge status={ch.frequency.status} />
          </div>
          <div className="text-xl sm:text-2xl font-mono-tech font-semibold text-white mt-1.5">
            {ch.frequency.value.toFixed(2)} <span className="text-xs text-slate-400">Hz</span>
          </div>
        </div>

        <div className="iiot-kpi p-3">
          <div className="text-[10px] uppercase tracking-wider text-slate-400">Energy Consumption</div>
          <div className="text-xl sm:text-2xl font-mono-tech font-semibold text-amber-300 mt-1.5">
            {ch.energyKwh.value.toFixed(1)} <span className="text-xs text-slate-400">kWh</span>
          </div>
        </div>

        <div className="iiot-kpi p-3">
          <div className="text-[10px] uppercase tracking-wider text-slate-400">Maximum Demand</div>
          <div className="text-xl sm:text-2xl font-mono-tech font-semibold text-white mt-1.5">
            {ch.maxDemand.value.toFixed(1)} <span className="text-xs text-slate-400">kW</span>
          </div>
        </div>
      </div>

      {/* Charts Row: Power & Voltage Trends + Hourly Load Profile */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 mb-4">
        <div className="iiot-panel p-4 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-200">
              Active Power (kW) &amp; Voltage (V) Trends
            </h3>
            <div className="flex items-center gap-3 text-[10px] font-mono-tech">
              <span className="text-sky-400">● Active Power (kW)</span>
              <span className="text-emerald-400">● Voltage (V)</span>
            </div>
          </div>
          <TrendChart
            height={135}
            series={[
              {
                label: "Power",
                color: "#38bdf8",
                values: ch.activePower.history.slice(-timeRange).map((d) => d.value),
                min: 100,
                max: 350,
                decimals: 0,
              },
              {
                label: "Voltage",
                color: "#10b981",
                values: ch.voltage.history.slice(-timeRange).map((d) => d.value),
                min: 380,
                max: 445,
                decimals: 0,
              },
            ]}
          />
        </div>

        <div className="iiot-panel p-4 lg:col-span-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-200">
                Hourly Demand Profile (kW)
              </h3>
              <span className="text-[10px] font-mono-tech text-slate-400">Simulated Shift</span>
            </div>
            <div className="grid grid-cols-12 gap-1 items-end h-[108px] pt-3 px-1">
              {hourlyBars.map((val, idx) => {
                const pct = Math.min(100, Math.round((val / 310) * 100));
                const isNow = idx === hourlyBars.length - 1;
                return (
                  <div key={idx} className="flex flex-col items-center gap-1 h-full justify-end">
                    <div
                      className={`w-full rounded-t ${isNow ? "bg-amber-400" : "bg-sky-500/65"}`}
                      style={{ height: `${pct}%` }}
                      title={`${val} kW`}
                    ></div>
                    <span className="text-[8px] font-mono-tech text-slate-500">{(idx + 6) % 24}h</span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Feeder Energy Share Bar */}
          <div className="pt-2.5 mt-2 border-t border-slate-800">
            <div className="flex justify-between text-[10px] text-slate-400 mb-1">
              <span>Feeder Load Distribution</span>
              <span className="font-mono-tech">{totalKw.toFixed(1)} kW total</span>
            </div>
            <div className="w-full h-2 rounded-full overflow-hidden flex bg-slate-800">
              {computedFeeders.map((f, i) => {
                const wPct = (parseFloat(f.kw) / totalKw) * 100;
                return (
                  <div
                    key={f.id}
                    className={FEEDER_BAR_COLORS[i]}
                    style={{ width: `${wPct.toFixed(1)}%` }}
                    title={`${f.name}: ${f.kw} kW`}
                  ></div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Row: Feeder Monitoring Table + Alerts */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="iiot-panel p-4 lg:col-span-7 overflow-x-auto">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-200">
              Feeder &amp; Equipment Monitoring
            </h3>
            <select
              data-ems-feeder
              aria-label="Filter feeders"
              value={selectedFeeder}
              onChange={(e) => setSelectedFeeder(e.target.value)}
              className="bg-slate-900 border border-slate-700 rounded px-2 py-1 text-[10px] font-mono-tech text-slate-200"
            >
              <option value="ALL">All Feeders (4)</option>
              {FEEDERS.map((f) => (
                <option key={f.id} value={f.id}>
                  {f.id} — {f.name}
                </option>
              ))}
            </select>
          </div>
          <table className="w-full text-left border-collapse text-[11px]">
            <thead>
              <tr className="border-b border-slate-800 text-[10px] uppercase tracking-wider text-slate-400">
                <th className="py-1.5 pr-2">Feeder / Asset</th>
                <th className="py-1.5 px-2 font-mono-tech">Voltage</th>
                <th className="py-1.5 px-2 font-mono-tech">Current</th>
                <th className="py-1.5 px-2 font-mono-tech">Active kW</th>
                <th className="py-1.5 px-2 font-mono-tech">Energy</th>
                <th className="py-1.5 pl-2">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              {computedFeeders
                .filter((f) => selectedFeeder === "ALL" || f.id === selectedFeeder)
                .map((f) => (
                  <tr key={f.id} className="hover:bg-white/[0.02]">
                    <td className="py-2 pr-2 font-medium text-slate-200">
                      {f.id} <span className="text-slate-400 font-normal">• {f.name}</span>
                    </td>
                    <td className="py-2 px-2 font-mono-tech text-slate-300">{f.v} V</td>
                    <td className="py-2 px-2 font-mono-tech text-slate-300">{f.cur} A</td>
                    <td className="py-2 px-2 font-mono-tech text-sky-300 font-semibold">{f.kw} kW</td>
                    <td className="py-2 px-2 font-mono-tech text-slate-300">{f.kwh} kWh</td>
                    <td className="py-2 pl-2">
                      <StatusBadge status={f.status} />
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>

        <div className="iiot-panel p-4 lg:col-span-5">
          <div className="flex items-center justify-between mb-2.5">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-200">
              Power Quality &amp; Demand Events
            </h3>
            <span className="text-[10px] font-mono-tech text-slate-400">Simulated</span>
          </div>
          <EventLogPanel events={engine.events} />
        </div>
      </div>
    </>
  );
}
