"use client";

import { useEffect, useState } from "react";
import { StatusBadge } from "./ui";

const ROWS = 4;
const SEATS_PER_ROW = 6;
const TOTAL_SEATS = ROWS * SEATS_PER_ROW;
const ROW_LIGHT_KW = 0.25;
const BASELINE_KW = ROWS * ROW_LIGHT_KW;
const RATE_PER_KWH = 0.12;
const AUTO_TICK_MS = 500;

interface RoomState {
  occupied: number;
  entries: number;
  exits: number;
  /** Direction of the next automatic sensor event. */
  inbound: boolean;
}

const INITIAL_ROOM: RoomState = { occupied: 9, entries: 9, exits: 0, inbound: true };

/**
 * Deterministic automatic scenario: fill to capacity, then cycle the last row
 * between occupied and empty so row-wise lighting switching stays observable.
 */
function autoStep(room: RoomState): RoomState {
  if (room.inbound) {
    if (room.occupied >= TOTAL_SEATS) {
      return { ...room, occupied: TOTAL_SEATS - 1, exits: room.exits + 1, inbound: false };
    }
    return { ...room, occupied: room.occupied + 1, entries: room.entries + 1 };
  }
  const nextOccupied = Math.max(0, room.occupied - 1);
  return {
    ...room,
    occupied: nextOccupied,
    exits: room.exits + 1,
    inbound: nextOccupied === 0 || nextOccupied % SEATS_PER_ROW === 0,
  };
}

export function SmartClassroomDemo() {
  const [room, setRoom] = useState<RoomState>(INITIAL_ROOM);
  const [autoRunning, setAutoRunning] = useState(false);
  const [showSavings, setShowSavings] = useState(false);

  useEffect(() => {
    if (!autoRunning) return;
    const timer = window.setInterval(() => {
      setRoom((prev) => autoStep(prev));
    }, AUTO_TICK_MS);
    return () => window.clearInterval(timer);
  }, [autoRunning]);

  // Occupancy fills row 1 before row 2, and so on (row-wise seat allocation).
  const rows = Array.from({ length: ROWS }, (_, r) => {
    const seats = Array.from(
      { length: SEATS_PER_ROW },
      (_, s) => r * SEATS_PER_ROW + s < room.occupied,
    );
    const count = seats.filter(Boolean).length;
    return { row: r + 1, seats, count, lightOn: count > 0 };
  });

  const activeRows = rows.filter((r) => r.lightOn).length;
  const lightsOff = ROWS - activeRows;
  const currentKw = activeRows * ROW_LIGHT_KW;
  const relativePct = BASELINE_KW > 0 ? (currentKw / BASELINE_KW) * 100 : 0;
  const savedKw = BASELINE_KW - currentKw;
  const savedPct = 100 - relativePct;
  const savedPerDay = savedKw * 8 * RATE_PER_KWH;

  const addStudent = () => {
    setRoom((prev) =>
      prev.occupied >= TOTAL_SEATS
        ? prev
        : { ...prev, occupied: prev.occupied + 1, entries: prev.entries + 1, inbound: true },
    );
  };

  const removeStudent = () => {
    setRoom((prev) =>
      prev.occupied <= 0
        ? prev
        : { ...prev, occupied: prev.occupied - 1, exits: prev.exits + 1, inbound: false },
    );
  };

  const resetClassroom = () => {
    setAutoRunning(false);
    setRoom(INITIAL_ROOM);
  };

  return (
    <>
      <div className="iiot-panel p-3.5 mb-4 flex flex-wrap items-center justify-between gap-2">
        <div>
          <span className="text-[10px] font-mono-tech uppercase tracking-wider text-amber-300">
            Smart Classroom Occupancy &amp; Row-Wise Lighting Simulation
          </span>
          <p className="text-xs text-slate-300 mt-0.5">
            Row-wise seat allocation drives row-level lighting: a row light switches ON only when that row has
            students. Auto mode simulates timed arrivals and departures. Educational simulation only — no
            live sensors or hardware are connected.
          </p>
        </div>
        <StatusBadge
          status={autoRunning ? "info" : "offline"}
          label={autoRunning ? "AUTO SIMULATION RUNNING" : "MANUAL MODE"}
        />
      </div>

      {/* KPI row */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 mb-4">
        <div className="iiot-kpi p-3.5">
          <div className="text-[10px] uppercase text-slate-400">Students in Room</div>
          <div className="text-2xl font-mono-tech font-semibold text-white mt-1">
            {room.occupied}
            <span className="text-sm text-slate-500"> / {TOTAL_SEATS}</span>
          </div>
        </div>
        <div className="iiot-kpi p-3.5">
          <div className="text-[10px] uppercase text-slate-400">Simulated Door Sensor Counts</div>
          <div className="text-lg font-mono-tech font-semibold text-sky-300 mt-1.5">
            ↑ {room.entries} entries · ↓ {room.exits} exits
          </div>
        </div>
        <div className="iiot-kpi p-3.5">
          <div className="text-[10px] uppercase text-slate-400">Lighting Load</div>
          <div className="text-2xl font-mono-tech font-semibold text-amber-300 mt-1">
            {currentKw.toFixed(2)}
            <span className="text-sm text-slate-500"> kW</span>
          </div>
          <div className="text-[10px] font-mono-tech text-slate-500 mt-0.5">
            {relativePct.toFixed(0)}% of all-on baseline
          </div>
        </div>
        <div className="iiot-kpi p-3.5">
          <div className="text-[10px] uppercase text-slate-400">Row Lights ON / OFF</div>
          <div className="text-2xl font-mono-tech font-semibold text-white mt-1">
            {activeRows} <span className="text-slate-500">on</span> · {lightsOff}{" "}
            <span className="text-slate-500">off</span>
          </div>
        </div>
        <div className="iiot-kpi p-3.5">
          <div className="text-[10px] uppercase text-slate-400">Saved vs All-Lights-On</div>
          <div className="text-2xl font-mono-tech font-semibold text-emerald-300 mt-1">
            {savedPct.toFixed(0)}%
          </div>
          <div className="text-[10px] font-mono-tech text-slate-500 mt-0.5">
            {savedKw.toFixed(2)} kW avoided
          </div>
        </div>
      </div>

      {/* Controls */}
      <div className="iiot-panel p-3 flex flex-wrap items-center justify-between gap-2 mb-4">
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            id="classroom-add-btn"
            onClick={addStudent}
            disabled={room.occupied >= TOTAL_SEATS}
            className="px-3 py-1.5 rounded-lg text-xs font-medium bg-sky-500/20 hover:bg-sky-500/30 text-sky-200 border border-sky-400/40 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
          >
            + Add Student
          </button>
          <button
            type="button"
            id="classroom-remove-btn"
            onClick={removeStudent}
            disabled={room.occupied <= 0}
            className="px-3 py-1.5 rounded-lg text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
          >
            − Remove Student
          </button>
          <button
            type="button"
            id="classroom-auto-btn"
            onClick={() => setAutoRunning((v) => !v)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer border ${
              autoRunning
                ? "bg-amber-500/20 text-amber-200 border-amber-400/40 hover:bg-amber-500/30"
                : "bg-emerald-500/20 text-emerald-200 border-emerald-400/40 hover:bg-emerald-500/30"
            }`}
          >
            {autoRunning ? "❚❚ Pause Auto Simulation" : "▶ Start Auto Simulation"}
          </button>
          <button
            type="button"
            id="classroom-reset-btn"
            onClick={resetClassroom}
            className="px-3 py-1.5 rounded-lg text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 cursor-pointer"
          >
            ↺ Reset Classroom
          </button>
        </div>
        <button
          type="button"
          id="classroom-savings-btn"
          onClick={() => setShowSavings((v) => !v)}
          aria-expanded={showSavings}
          aria-controls="classroom-savings-panel"
          className="px-3 py-1.5 rounded-lg text-xs font-medium bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-200 border border-emerald-400/35 cursor-pointer"
        >
          {showSavings ? "Hide Energy Savings ▲" : "View Energy Savings ▼"}
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Seating plan */}
        <div className="iiot-panel p-4 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-200">
              Classroom Seating Plan — 4 Rows × 6 Seats
            </h3>
            <div className="flex items-center gap-3 text-[10px] font-mono-tech text-slate-400">
              <span className="inline-flex items-center gap-1">
                <span className="w-2.5 h-2.5 rounded-sm bg-sky-500/40 border border-sky-400/60" aria-hidden="true" /> Occupied
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="w-2.5 h-2.5 rounded-sm bg-slate-950 border border-slate-700" aria-hidden="true" /> Empty
              </span>
            </div>
          </div>
          <div className="space-y-2.5" role="group" aria-label="Classroom seating plan, 4 rows of 6 seats">
            {rows.map((row) => (
              <div
                key={row.row}
                role="group"
                aria-label={`Row ${row.row}: ${row.count} of ${SEATS_PER_ROW} seats occupied, light ${row.lightOn ? "on" : "off"}`}
                className={`rounded-xl border p-2.5 transition-colors ${
                  row.lightOn
                    ? "border-amber-400/30 bg-amber-500/[0.04]"
                    : "border-slate-800 bg-slate-900/40"
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] font-mono-tech text-slate-300">Row {row.row}</span>
                    <span
                      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-mono-tech border ${
                        row.lightOn
                          ? "bg-amber-500/15 border-amber-400/40 text-amber-200"
                          : "bg-slate-900 border-slate-700 text-slate-500"
                      }`}
                    >
                      <span aria-hidden="true">{row.lightOn ? "●" : "○"}</span>
                      LIGHT {row.lightOn ? "ON" : "OFF"}
                    </span>
                  </div>
                  <span className="text-[10px] font-mono-tech text-slate-500">
                    {row.count}/{SEATS_PER_ROW} seats · {row.lightOn ? `${ROW_LIGHT_KW.toFixed(2)} kW` : "0.00 kW"}
                  </span>
                </div>
                <div className="grid grid-cols-6 gap-1.5">
                  {row.seats.map((occupied, si) => (
                    <div
                      key={si}
                      title={`Row ${row.row}, Seat ${si + 1} — ${occupied ? "occupied" : "empty"}`}
                      aria-label={`Row ${row.row}, Seat ${si + 1}: ${occupied ? "occupied" : "empty"}`}
                      className={`h-9 sm:h-10 rounded-lg border flex flex-col items-center justify-center text-[9px] font-mono-tech transition-colors ${
                        occupied
                          ? "bg-sky-500/25 border-sky-400/50 text-sky-100"
                          : "bg-slate-950/60 border-slate-800 text-slate-600"
                      }`}
                    >
                      <span aria-hidden="true" className="text-[11px] leading-none">
                        {occupied ? "●" : "○"}
                      </span>
                      <span className="mt-0.5">
                        {row.row}.{si + 1}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Row lighting + sensor summary */}
        <div className="iiot-panel p-4 lg:col-span-5 space-y-4">
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-200 mb-2.5">
              Row-Wise Lighting Control
            </h3>
            <div className="space-y-2">
              {rows.map((row) => (
                <div
                  key={row.row}
                  className="flex items-center justify-between gap-2 rounded-lg bg-slate-900/80 border border-slate-800 px-3 py-2"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span
                      aria-hidden="true"
                      className={`w-7 h-7 rounded-md border flex items-center justify-center text-xs ${
                        row.lightOn
                          ? "bg-amber-400/20 border-amber-400/50 text-amber-300"
                          : "bg-slate-950 border-slate-700 text-slate-600"
                      }`}
                    >
                      {row.lightOn ? "✦" : "○"}
                    </span>
                    <div className="min-w-0">
                      <div className="text-xs text-slate-200">Row {row.row} lighting</div>
                      <div className="text-[10px] font-mono-tech text-slate-500">
                        {row.count} student{row.count === 1 ? "" : "s"} seated
                      </div>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <div
                      className={`text-[11px] font-mono-tech ${row.lightOn ? "text-amber-300" : "text-slate-500"}`}
                    >
                      {row.lightOn ? "ON" : "OFF"}
                    </div>
                    <div className="text-[10px] font-mono-tech text-slate-500">
                      {row.lightOn ? `${ROW_LIGHT_KW.toFixed(2)} kW` : "0.00 kW"}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-lg bg-slate-950/70 border border-slate-800 p-3 space-y-1.5">
            <div className="text-[10px] font-mono-tech uppercase tracking-wider text-slate-400">
              Sensor-Based Entry / Exit Counter (Simulated)
            </div>
            <div className="grid grid-cols-3 gap-2 text-center font-mono-tech">
              <div className="rounded-md bg-slate-900 border border-slate-800 py-1.5">
                <div className="text-[9px] uppercase text-slate-500">Entries</div>
                <div className="text-sm text-emerald-300">+{room.entries}</div>
              </div>
              <div className="rounded-md bg-slate-900 border border-slate-800 py-1.5">
                <div className="text-[9px] uppercase text-slate-500">Exits</div>
                <div className="text-sm text-rose-300">−{room.exits}</div>
              </div>
              <div className="rounded-md bg-slate-900 border border-slate-800 py-1.5">
                <div className="text-[9px] uppercase text-slate-500">Seated</div>
                <div className="text-sm text-sky-300">{room.occupied}</div>
              </div>
            </div>
            <p className="text-[11px] text-slate-400 leading-relaxed pt-1">
              Each Add Student counts as a simulated entry sensor event; each Remove Student counts as an exit.
              Auto Simulation generates a deterministic stream of entries and exits every {AUTO_TICK_MS / 1000}s.
            </p>
          </div>
        </div>
      </div>

      {/* Energy savings breakdown */}
      {showSavings ? (
        <div id="classroom-savings-panel" className="iiot-panel p-4 mt-4">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-emerald-300">
              Energy Savings Breakdown (Simulated)
            </h3>
            <span className="text-[10px] font-mono-tech text-slate-500">
              Model: {ROW_LIGHT_KW.toFixed(2)} kW per row · all-on baseline {BASELINE_KW.toFixed(2)} kW ·
              illustrative tariff ${RATE_PER_KWH.toFixed(2)}/kWh
            </span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-3">
              <div>
                <div className="flex justify-between text-[11px] mb-1">
                  <span className="text-slate-300">All lights on (baseline)</span>
                  <span className="font-mono-tech text-amber-300">
                    {BASELINE_KW.toFixed(2)} kW · 100%
                  </span>
                </div>
                <div className="w-full h-2.5 rounded-full bg-slate-800 overflow-hidden">
                  <div className="h-full bg-amber-400" style={{ width: "100%" }} />
                </div>
              </div>
              <div>
                <div className="flex justify-between text-[11px] mb-1">
                  <span className="text-slate-300">Row-controlled lighting (current)</span>
                  <span className="font-mono-tech text-emerald-300">
                    {currentKw.toFixed(2)} kW · {relativePct.toFixed(0)}%
                  </span>
                </div>
                <div className="w-full h-2.5 rounded-full bg-slate-800 overflow-hidden">
                  <div
                    className="h-full bg-emerald-400 transition-all duration-300"
                    style={{ width: `${relativePct}%` }}
                  />
                </div>
              </div>
              <div className="grid grid-cols-3 gap-2 pt-1">
                <div className="rounded-lg bg-slate-900 border border-slate-800 p-2.5">
                  <div className="text-[9px] uppercase text-slate-500">Avoided Load</div>
                  <div className="text-sm font-mono-tech text-emerald-300 mt-0.5">{savedKw.toFixed(2)} kW</div>
                </div>
                <div className="rounded-lg bg-slate-900 border border-slate-800 p-2.5">
                  <div className="text-[9px] uppercase text-slate-500">Savings</div>
                  <div className="text-sm font-mono-tech text-emerald-300 mt-0.5">{savedPct.toFixed(0)}%</div>
                </div>
                <div className="rounded-lg bg-slate-900 border border-slate-800 p-2.5">
                  <div className="text-[9px] uppercase text-slate-500">Est. Cost Saved</div>
                  <div className="text-sm font-mono-tech text-emerald-300 mt-0.5">
                    ${savedPerDay.toFixed(2)}/day
                  </div>
                </div>
              </div>
              <p className="text-[11px] text-slate-400 leading-relaxed">
                Illustrative projection: about ${(savedPerDay * 20).toFixed(2)} per 20-day month at 8 lighting
                hours per day. Actual savings depend on tariffs, daylight harvesting and fixture efficiency.
              </p>
            </div>

            <div className="overflow-x-auto rounded-lg border border-slate-800">
              <table className="w-full text-left text-[11px]">
                <thead className="bg-slate-900/90 text-[10px] uppercase tracking-wider text-slate-400">
                  <tr>
                    <th className="px-2.5 py-2 font-medium">Row</th>
                    <th className="px-2.5 py-2 font-medium">Seats</th>
                    <th className="px-2.5 py-2 font-medium">Light</th>
                    <th className="px-2.5 py-2 font-medium">Load</th>
                    <th className="px-2.5 py-2 font-medium">Saved</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/80 bg-slate-950/50 font-mono-tech">
                  {rows.map((row) => (
                    <tr key={row.row}>
                      <td className="px-2.5 py-2 text-slate-300">Row {row.row}</td>
                      <td className="px-2.5 py-2 text-slate-300">
                        {row.count}/{SEATS_PER_ROW}
                      </td>
                      <td className={`px-2.5 py-2 ${row.lightOn ? "text-amber-300" : "text-slate-500"}`}>
                        {row.lightOn ? "ON" : "OFF"}
                      </td>
                      <td className="px-2.5 py-2 text-slate-200">
                        {(row.lightOn ? ROW_LIGHT_KW : 0).toFixed(2)} kW
                      </td>
                      <td className="px-2.5 py-2 text-emerald-300">
                        {(row.lightOn ? 0 : ROW_LIGHT_KW).toFixed(2)} kW
                      </td>
                    </tr>
                  ))}
                  <tr className="bg-slate-900/60">
                    <td className="px-2.5 py-2 text-slate-200" colSpan={3}>
                      Total ({activeRows} on / {lightsOff} off)
                    </td>
                    <td className="px-2.5 py-2 text-white">{currentKw.toFixed(2)} kW</td>
                    <td className="px-2.5 py-2 text-emerald-300">{savedKw.toFixed(2)} kW</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
