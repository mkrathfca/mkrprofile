"use client";

import { useRef, useState } from "react";
import { useTelemetrySimulation } from "../../hooks/useTelemetrySimulation";
import type { ChannelConfig, CustomStepUpdater } from "../../lib/telemetry";
import { EventLogPanel, SimToolbar, StatusBadge, TrendChart, type SimAction } from "./ui";

type CraneStatus = "Operating" | "Available" | "Reserved" | "Idle" | "Maintenance";
type FleetFilter = "ALL" | CraneStatus;

interface Crane {
  id: string;
  model: string;
  status: CraneStatus;
  engineOn: boolean;
  x: number;
  y: number;
  lat: string;
  lon: string;
  engineHours: number;
  loadTonnes: number;
  ratedCap: number;
  utilization: number;
  assignment: string;
  reservation: string;
  lastMaint: string;
}

const FLEET_FILTERS: FleetFilter[] = ["ALL", "Operating", "Available", "Reserved", "Idle", "Maintenance"];

const CRANE_COLORS: Record<CraneStatus, string> = {
  Operating: "#10b981",
  Available: "#38bdf8",
  Reserved: "#f59e0b",
  Idle: "#94a3b8",
  Maintenance: "#ef4444",
};

function createInitialFleet(): Crane[] {
  return [
    {
      id: "CRN-01",
      model: "AT-120T All-Terrain",
      status: "Operating",
      engineOn: true,
      x: 78,
      y: 64,
      lat: "20.2961° N",
      lon: "85.8245° E",
      engineHours: 4812.4,
      loadTonnes: 34.2,
      ratedCap: 120,
      utilization: 86,
      assignment: "Zone A — Steel Truss Erection",
      reservation: "Active Dispatch (08:00–18:00)",
      lastMaint: "180 hrs ago • Hydraulic Inspection OK",
    },
    {
      id: "CRN-02",
      model: "RT-80T Rough-Terrain",
      status: "Operating",
      engineOn: true,
      x: 186,
      y: 92,
      lat: "20.3014° N",
      lon: "85.8390° E",
      engineHours: 3640.8,
      loadTonnes: 22.8,
      ratedCap: 80,
      utilization: 79,
      assignment: "Zone B — Precast Girder Yard",
      reservation: "Active Dispatch (07:30–17:30)",
      lastMaint: "95 hrs ago • Wire Rope & Boom Check OK",
    },
    {
      id: "CRN-03",
      model: "AT-160T Heavy Lift",
      status: "Available",
      engineOn: false,
      x: 128,
      y: 146,
      lat: "20.2895° N",
      lon: "85.8312° E",
      engineHours: 2915.0,
      loadTonnes: 0.0,
      ratedCap: 160,
      utilization: 68,
      assignment: "Central Depot Bay 2",
      reservation: "Open for Assignment",
      lastMaint: "42 hrs ago • Full Preventive Service",
    },
    {
      id: "CRN-04",
      model: "TM-55T Truck-Mounted",
      status: "Reserved",
      engineOn: false,
      x: 248,
      y: 58,
      lat: "20.3082° N",
      lon: "85.8510° E",
      engineHours: 5190.2,
      loadTonnes: 0.0,
      ratedCap: 55,
      utilization: 74,
      assignment: "Scheduled: Substation Transformer Lift",
      reservation: "Reserved (Tomorrow 06:00)",
      lastMaint: "210 hrs ago • Engine & Outrigger Check",
    },
    {
      id: "CRN-05",
      model: "RT-65T Rough-Terrain",
      status: "Idle",
      engineOn: true,
      x: 234,
      y: 156,
      lat: "20.2850° N",
      lon: "85.8475° E",
      engineHours: 4128.6,
      loadTonnes: 0.0,
      ratedCap: 65,
      utilization: 61,
      assignment: "Zone C — Standby Staging",
      reservation: "Standby Pool",
      lastMaint: "140 hrs ago • Normal",
    },
    {
      id: "CRN-06",
      model: "AT-100T All-Terrain",
      status: "Maintenance",
      engineOn: false,
      x: 68,
      y: 158,
      lat: "20.2842° N",
      lon: "85.8210° E",
      engineHours: 6045.0,
      loadTonnes: 0.0,
      ratedCap: 100,
      utilization: 54,
      assignment: "Workshop Bay 1 — 6,000h Service",
      reservation: "Locked (Maintenance Due)",
      lastMaint: "Scheduled 6,000-hr Hydraulic Service",
    },
  ];
}

const FLEET_CHANNELS: Record<string, ChannelConfig> = {
  fleetUtil: {
    label: "Fleet Utilisation",
    unit: "%",
    min: 30,
    max: 100,
    normalMin: 65,
    normalMax: 88,
    warnLow: 50,
    initial: 74.0,
    decimals: 1,
    volatility: 1.5,
  },
  activeLoadSum: {
    label: "Combined Simulated Load",
    unit: "t",
    min: 0,
    max: 160,
    normalMin: 35,
    normalMax: 85,
    warnHigh: 115,
    critHigh: 138,
    initial: 57.0,
    decimals: 1,
    volatility: 2.6,
  },
};

function getCraneStatusSeverity(st: CraneStatus): string {
  if (st === "Operating") return "normal";
  if (st === "Available") return "info";
  if (st === "Reserved" || st === "Idle") return "warning";
  return "critical";
}

export function CraneFleetDashboard() {
  const [timeRange, setTimeRange] = useState(40);
  const [statusFilter, setStatusFilter] = useState<FleetFilter>("ALL");
  const [selectedCraneId, setSelectedCraneId] = useState("CRN-01");
  const [jobInput, setJobInput] = useState("Zone D — Wind Tower Module");
  const [duration, setDuration] = useState("8 hrs");

  // Authoritative, mutable fleet state consumed by the engine step function.
  const fleetRef = useRef<Crane[]>(createInitialFleet());
  // Immutable render snapshot published on every tick or fleet mutation.
  const [fleet, setFleet] = useState<Crane[]>(createInitialFleet);

  const customFleetStep: CustomStepUpdater = (key, ch) => {
    const currentFleet = fleetRef.current;
    if (key === "activeLoadSum") {
      let totalLoad = 0;
      currentFleet.forEach((c, idx) => {
        if (c.status === "Operating") {
          c.engineHours = Number((c.engineHours + 0.01).toFixed(2));
          const drift = (Math.random() - 0.5) * 2.4;
          c.loadTonnes = Number(
            Math.max(4.0, Math.min(c.ratedCap * 0.78, c.loadTonnes + drift)).toFixed(1),
          );
          c.x = Math.max(28, Math.min(285, c.x + Math.sin(Date.now() / 2200 + idx) * 1.4));
          c.y = Math.max(26, Math.min(176, c.y + Math.cos(Date.now() / 2400 + idx) * 1.1));
          totalLoad += c.loadTonnes;
        } else if (c.status === "Idle" && c.engineOn) {
          c.engineHours = Number((c.engineHours + 0.01).toFixed(2));
        }
      });
      ch.value = Number(totalLoad.toFixed(1));
      return;
    }
    const operatingCount = currentFleet.filter((c) => c.status === "Operating").length;
    const baseUtil = (operatingCount / currentFleet.length) * 100 + 38;
    ch.value = Number(Math.max(35, Math.min(96, baseUtil + (Math.random() - 0.5) * 1.8)).toFixed(1));
  };

  const publishFleet = () => {
    setFleet(fleetRef.current.map((c) => ({ ...c })));
  };

  const { engine, refresh, start, pause, reset, setSpeed } = useTelemetrySimulation({
    channels: FLEET_CHANNELS,
    tickMs: 1500,
    updater: customFleetStep,
    onTick: publishFleet,
  });

  const handleAction = (action: SimAction) => {
    if (action === "start") {
      start();
    } else if (action === "pause") {
      pause();
    } else if (action === "reset") {
      const depotCrane = fleetRef.current[2];
      depotCrane.status = "Available";
      depotCrane.assignment = "Central Depot Bay 2";
      depotCrane.reservation = "Open for Assignment";
      publishFleet();
      reset();
    } else if (action === "warn") {
      engine.logEvent("warning", "CRN-02 approaching simulated load threshold warning (82% rated chart)");
      refresh();
    } else if (action === "crit") {
      engine.logEvent("critical", "CRN-06 hydraulic pressure alert & maintenance lock triggered (Simulated)");
      refresh();
    }
  };

  const handleReserve = (craneId: string) => {
    const crane = fleetRef.current.find((c) => c.id === craneId);
    if (!crane || crane.status === "Maintenance") return;
    const job = (jobInput || "Zone D Lift").trim();
    const dur = duration || "8 hrs";
    crane.status = "Reserved";
    crane.assignment = job;
    crane.reservation = `Demo Reserved (${dur})`;
    engine.logEvent("info", `${crane.id} reserved in demo workflow for "${job}" (${dur})`);
    publishFleet();
  };

  const totalCranes = fleet.length;
  const availableCount = fleet.filter((c) => c.status === "Available").length;
  const operatingCount = fleet.filter((c) => c.status === "Operating").length;
  const reservedCount = fleet.filter((c) => c.status === "Reserved").length;
  const idleCount = fleet.filter((c) => c.status === "Idle").length;
  const maintCount = fleet.filter((c) => c.status === "Maintenance").length;
  const totalEngineHrs = fleet.reduce((acc, c) => acc + c.engineHours, 0).toFixed(0);
  const selectedCrane = fleet.find((c) => c.id === selectedCraneId) || fleet[0];
  const visibleFleet = fleet.filter((c) => statusFilter === "ALL" || c.status === statusFilter);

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

      {/* 8 Fleet Overview KPIs */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2 mb-4">
        <div className="iiot-kpi p-2.5 text-center">
          <div className="text-[9px] uppercase text-slate-400">Total Cranes</div>
          <div className="text-lg font-mono-tech font-semibold text-white mt-0.5">{totalCranes}</div>
        </div>
        <div className="iiot-kpi p-2.5 text-center">
          <div className="text-[9px] uppercase text-sky-300">Available</div>
          <div className="text-lg font-mono-tech font-semibold text-sky-300 mt-0.5">{availableCount}</div>
        </div>
        <div className="iiot-kpi p-2.5 text-center">
          <div className="text-[9px] uppercase text-emerald-300">Operating</div>
          <div className="text-lg font-mono-tech font-semibold text-emerald-300 mt-0.5">{operatingCount}</div>
        </div>
        <div className="iiot-kpi p-2.5 text-center">
          <div className="text-[9px] uppercase text-amber-300">Reserved</div>
          <div className="text-lg font-mono-tech font-semibold text-amber-300 mt-0.5">{reservedCount}</div>
        </div>
        <div className="iiot-kpi p-2.5 text-center">
          <div className="text-[9px] uppercase text-slate-300">Idle</div>
          <div className="text-lg font-mono-tech font-semibold text-slate-200 mt-0.5">{idleCount}</div>
        </div>
        <div className="iiot-kpi p-2.5 text-center">
          <div className="text-[9px] uppercase text-rose-300">Maint. Due</div>
          <div className="text-lg font-mono-tech font-semibold text-rose-300 mt-0.5">{maintCount}</div>
        </div>
        <div className="iiot-kpi p-2.5 text-center">
          <div className="text-[9px] uppercase text-slate-400">Engine Hours</div>
          <div className="text-lg font-mono-tech font-semibold text-white mt-0.5">{totalEngineHrs}h</div>
        </div>
        <div className="iiot-kpi p-2.5 text-center">
          <div className="text-[9px] uppercase text-emerald-300">Utilisation</div>
          <div className="text-lg font-mono-tech font-semibold text-emerald-300 mt-0.5">
            {engine.channels.fleetUtil.value.toFixed(0)}%
          </div>
        </div>
      </div>

      {/* Main Fleet Map + Selected Crane Inspector */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 mb-4">
        {/* Stylized Simulated GPS Fleet Map */}
        <div className="iiot-panel p-4 lg:col-span-7 flex flex-col justify-between">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
              <div>
                <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-200">
                  Simulated Operational Site Map
                </h3>
                <p className="text-[10px] text-slate-400">
                  Click any crane marker to inspect telemetry • All GPS coordinates simulated
                </p>
              </div>
              <div className="flex flex-wrap gap-1">
                {FLEET_FILTERS.map((st) => (
                  <button
                    key={st}
                    type="button"
                    data-crane-filter={st}
                    onClick={() => setStatusFilter(st)}
                    className={`px-2 py-0.5 rounded text-[10px] font-mono-tech cursor-pointer ${
                      statusFilter === st
                        ? "bg-sky-500/25 text-sky-200 border border-sky-400/40"
                        : "bg-slate-900 text-slate-400 border border-slate-800"
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>
            </div>

            {/* Interactive SVG Geographic Site Grid */}
            <svg
              viewBox="0 0 320 198"
              className="w-full h-auto rounded-lg bg-[#070b12] border border-slate-800 block"
            >
              {/* Topographic / Site Grid */}
              <g stroke="rgba(148,163,184,0.09)" strokeWidth="1">
                <line x1="0" y1="40" x2="320" y2="40" />
                <line x1="0" y1="80" x2="320" y2="80" />
                <line x1="0" y1="120" x2="320" y2="120" />
                <line x1="0" y1="160" x2="320" y2="160" />
                <line x1="64" y1="0" x2="64" y2="198" />
                <line x1="128" y1="0" x2="128" y2="198" />
                <line x1="192" y1="0" x2="192" y2="198" />
                <line x1="256" y1="0" x2="256" y2="198" />
              </g>
              {/* Site Zones */}
              <rect
                x="26"
                y="24"
                width="110"
                height="72"
                rx="6"
                fill="rgba(16,185,129,0.05)"
                stroke="rgba(16,185,129,0.22)"
                strokeDasharray="4 3"
              />
              <text x="34" y="37" fill="#6ee7b7" fontSize="7.5" fontFamily="JetBrains Mono">
                ZONE A • STRUCTURAL
              </text>
              <rect
                x="156"
                y="34"
                width="136"
                height="82"
                rx="6"
                fill="rgba(56,189,248,0.05)"
                stroke="rgba(56,189,248,0.22)"
                strokeDasharray="4 3"
              />
              <text x="164" y="47" fill="#7dd3fc" fontSize="7.5" fontFamily="JetBrains Mono">
                ZONE B • PRECAST &amp; SUBSTATION
              </text>
              <rect
                x="44"
                y="122"
                width="232"
                height="60"
                rx="6"
                fill="rgba(245,158,11,0.04)"
                stroke="rgba(245,158,11,0.2)"
                strokeDasharray="4 3"
              />
              <text x="52" y="135" fill="#fcd34d" fontSize="7.5" fontFamily="JetBrains Mono">
                DEPOT &amp; MAINTENANCE BAYS
              </text>

              {/* Crane Markers */}
              {visibleFleet.map((c) => {
                const isSel = c.id === selectedCrane.id;
                const clr = CRANE_COLORS[c.status] || "#38bdf8";
                return (
                  <g
                    key={c.id}
                    data-select-crane={c.id}
                    className="cursor-pointer"
                    onClick={() => setSelectedCraneId(c.id)}
                    transform={`translate(${c.x.toFixed(1)}, ${c.y.toFixed(1)})`}
                  >
                    {isSel ? <circle r="15" fill={clr} opacity="0.22" /> : null}
                    <circle
                      r={isSel ? "9.5" : "7.5"}
                      fill="#0b111c"
                      stroke={clr}
                      strokeWidth={isSel ? "2.4" : "1.8"}
                    />
                    <circle r="3" fill={clr} />
                    <rect
                      x="-21"
                      y="10"
                      width="42"
                      height="12"
                      rx="3"
                      fill="rgba(9,13,20,0.92)"
                      stroke={isSel ? clr : "rgba(148,163,184,0.25)"}
                      strokeWidth="0.8"
                    />
                    <text
                      x="0"
                      y="18.5"
                      textAnchor="middle"
                      fill="#f8fafc"
                      fontSize="7.5"
                      fontWeight="600"
                      fontFamily="JetBrains Mono"
                    >
                      {c.id}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>

          {/* Quick Asset Selector Strip */}
          <div className="flex flex-wrap gap-1.5 mt-3 pt-2.5 border-t border-slate-800">
            {fleet.map((c) => (
              <button
                key={c.id}
                type="button"
                data-select-crane={c.id}
                onClick={() => setSelectedCraneId(c.id)}
                className={`px-2.5 py-1 rounded text-[10px] font-mono-tech cursor-pointer transition ${
                  c.id === selectedCrane.id
                    ? "bg-sky-500/25 text-white border border-sky-400/50"
                    : "bg-slate-900 text-slate-400 hover:text-white border border-slate-800"
                }`}
              >
                {c.id} • {c.status}
              </button>
            ))}
          </div>
        </div>

        {/* Selected Crane Detailed Telemetry & Simulated Reservation Workflow */}
        <div className="iiot-panel p-4 lg:col-span-5 flex flex-col justify-between space-y-3">
          <div>
            <div className="flex items-start justify-between gap-2 pb-2.5 border-b border-slate-800">
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-base font-mono-tech font-semibold text-white">{selectedCrane.id}</h3>
                  <StatusBadge
                    status={getCraneStatusSeverity(selectedCrane.status)}
                    label={selectedCrane.status.toUpperCase()}
                  />
                </div>
                <p className="text-xs text-slate-400 mt-0.5">
                  {selectedCrane.model} • Rated {selectedCrane.ratedCap}t (Demo)
                </p>
              </div>
              <div className="text-right font-mono-tech text-[10px] text-slate-400">
                <div>
                  Engine:{" "}
                  <span className={selectedCrane.engineOn ? "text-emerald-400" : "text-slate-400"}>
                    {selectedCrane.engineOn ? "ON" : "OFF"}
                  </span>
                </div>
                <div>
                  {selectedCrane.lat}, {selectedCrane.lon}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2 my-3 text-center">
              <div className="rounded bg-slate-900/90 p-2 border border-slate-800">
                <div className="text-[9px] uppercase text-slate-400">Engine Hours</div>
                <div className="text-xs font-mono-tech font-semibold text-white mt-0.5">
                  {selectedCrane.engineHours.toFixed(1)}h
                </div>
              </div>
              <div className="rounded bg-slate-900/90 p-2 border border-slate-800">
                <div className="text-[9px] uppercase text-slate-400">Simulated Load</div>
                <div className="text-xs font-mono-tech font-semibold text-amber-300 mt-0.5">
                  {selectedCrane.loadTonnes.toFixed(1)} t
                </div>
              </div>
              <div className="rounded bg-slate-900/90 p-2 border border-slate-800">
                <div className="text-[9px] uppercase text-slate-400">Utilisation</div>
                <div className="text-xs font-mono-tech font-semibold text-emerald-300 mt-0.5">
                  {selectedCrane.utilization}%
                </div>
              </div>
            </div>

            <div className="space-y-1.5 text-[11px] bg-slate-900/65 rounded-lg p-3 border border-slate-800/90">
              <div>
                <span className="text-slate-400">Assignment:</span>{" "}
                <span className="text-slate-200">{selectedCrane.assignment}</span>
              </div>
              <div>
                <span className="text-slate-400">Reservation:</span>{" "}
                <span className="text-sky-300">{selectedCrane.reservation}</span>
              </div>
              <div>
                <span className="text-slate-400">Maintenance:</span>{" "}
                <span className="text-slate-300">{selectedCrane.lastMaint}</span>
              </div>
            </div>
            <p className="text-[9.5px] text-amber-300/80 mt-1.5">
              Note: All load &amp; GPS values are synthetic simulation data and must never be used for lifting
              or safety decisions.
            </p>
          </div>

          {/* Front-End Demonstration Reservation Workflow */}
          <div className="pt-2.5 border-t border-slate-800">
            <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-300 mb-2">
              Simulated Dispatch / Reservation Demo
            </div>
            <div className="grid grid-cols-2 gap-2 mb-2">
              <input
                type="text"
                id="crane-job-input"
                value={jobInput}
                onChange={(e) => setJobInput(e.target.value)}
                aria-label="Simulated job assignment"
                className="bg-slate-900 border border-slate-700 rounded px-2.5 py-1.5 text-[11px] text-white"
              />
              <select
                id="crane-duration-select"
                aria-label="Expected duration"
                value={duration}
                onChange={(e) => setDuration(e.target.value)}
                className="bg-slate-900 border border-slate-700 rounded px-2 py-1.5 text-[11px] font-mono-tech text-slate-200"
              >
                <option value="4 hrs">4 hrs Shift</option>
                <option value="8 hrs">8 hrs Full Day</option>
                <option value="24 hrs">24 hrs Continuous</option>
              </select>
            </div>
            <button
              type="button"
              data-reserve-crane={selectedCrane.id}
              disabled={selectedCrane.status === "Maintenance"}
              onClick={() => handleReserve(selectedCrane.id)}
              className={`w-full py-1.5 px-3 rounded-lg text-[11px] font-medium transition ${
                selectedCrane.status === "Maintenance"
                  ? "bg-slate-800 text-slate-500 cursor-not-allowed"
                  : "bg-sky-500/20 hover:bg-sky-500/30 text-sky-200 border border-sky-400/40 cursor-pointer"
              }`}
            >
              {selectedCrane.status === "Maintenance"
                ? "Unavailable (In Maintenance)"
                : `Simulate Reservation for ${selectedCrane.id}`}
            </button>
          </div>
        </div>
      </div>

      {/* Bottom Row: Fleet Analytics + Fleet Alerts */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="iiot-panel p-4 lg:col-span-7">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-200">
              Fleet Utilisation (%) &amp; Combined Load (t)
            </h3>
            <span className="text-[10px] font-mono-tech text-slate-400">Simulated Telematics</span>
          </div>
          <TrendChart
            height={120}
            series={[
              {
                label: "Utilisation",
                color: "#10b981",
                values: engine.channels.fleetUtil.history.slice(-timeRange).map((d) => d.value),
                min: 30,
                max: 100,
                decimals: 0,
              },
              {
                label: "Load",
                color: "#f59e0b",
                values: engine.channels.activeLoadSum.history.slice(-timeRange).map((d) => d.value),
                min: 0,
                max: 160,
                decimals: 0,
              },
            ]}
          />
        </div>

        <div className="iiot-panel p-4 lg:col-span-5">
          <div className="flex items-center justify-between mb-2.5">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-200">
              Telematics Alerts &amp; Dispatch Events
            </h3>
            <span className="text-[10px] font-mono-tech text-slate-400">Simulated</span>
          </div>
          <EventLogPanel events={engine.events} />
        </div>
      </div>
    </>
  );
}
