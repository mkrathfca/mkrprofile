"use client";

import { useState } from "react";
import { StatusBadge } from "./ui";

type TouchKind = "good" | "bad";

interface TouchZone {
  id: string;
  name: string;
  bodyArea: string;
  kind: TouchKind;
  classification: "Good Touch" | "Bad Touch";
  glyph: string;
  sensor: string;
  detail: string;
  oled: [string, string, string];
}

interface TouchEvent {
  id: number;
  zoneName: string;
  kind: TouchKind;
}

const ZONES: TouchZone[] = [
  {
    id: "handshake",
    name: "Handshake",
    bodyArea: "Hand",
    kind: "good",
    classification: "Good Touch",
    glyph: "✋",
    sensor: "Touch 0 · GPIO 4",
    detail: "A handshake is a polite greeting when both people agree to it. It is a Good Touch.",
    oled: ["GOOD TOUCH", "Handshake detected", "Hand · polite greeting"],
  },
  {
    id: "high-five",
    name: "High-Five",
    bodyArea: "Hand",
    kind: "good",
    classification: "Good Touch",
    glyph: "✋",
    sensor: "Touch 1 · GPIO 5",
    detail: "A high-five is a friendly, playful hand gesture. It is a Good Touch when everyone is comfortable.",
    oled: ["GOOD TOUCH", "High-five detected", "Hand · friendly gesture"],
  },
  {
    id: "shoulder-grab",
    name: "Shoulder Grab",
    bodyArea: "Shoulder",
    kind: "bad",
    classification: "Bad Touch",
    glyph: "⚠",
    sensor: "Touch 2 · GPIO 6",
    detail: "An unwanted grab on the shoulder can feel uncomfortable. Say “stop”, step away and tell a trusted adult.",
    oled: ["BAD TOUCH", "Shoulder grab", "Say STOP · tell an adult"],
  },
  {
    id: "private-zone",
    name: "Private-Zone Alert",
    bodyArea: "Private area",
    kind: "bad",
    classification: "Bad Touch",
    glyph: "⛔",
    sensor: "Touch 3 · GPIO 7",
    detail: "Private areas are never for touching. Say “no”, move away quickly and tell a trusted adult right away.",
    oled: ["BAD TOUCH!", "Private-zone alert", "Tell a trusted adult NOW"],
  },
];

export function Esp32TouchDemo() {
  const [activeId, setActiveId] = useState<string | null>(null);
  const [events, setEvents] = useState<TouchEvent[]>([]);

  const activeZone = ZONES.find((z) => z.id === activeId) ?? null;
  const buzzerOn = activeZone?.kind === "bad";
  const oledLines: readonly string[] = activeZone
    ? activeZone.oled
    : ["TOUCH MONITOR READY", "Tap a zone to simulate", "a touch-sensor event"];

  const triggerZone = (zone: TouchZone) => {
    setActiveId(zone.id);
    setEvents((prev) => {
      const nextId = prev.length > 0 ? prev[prev.length - 1].id + 1 : 0;
      return [...prev, { id: nextId, zoneName: zone.name, kind: zone.kind }].slice(-5);
    });
  };

  const resetMonitor = () => {
    setActiveId(null);
    setEvents([]);
  };

  return (
    <>
      <div className="iiot-panel p-3.5 mb-4 flex flex-wrap items-center justify-between gap-2">
        <div>
          <span className="text-[10px] font-mono-tech uppercase tracking-wider text-amber-300">
            ESP32 Touch Monitoring — Good Touch / Bad Touch Awareness (Educational Simulation)
          </span>
          <p className="text-xs text-slate-300 mt-0.5">
            Click a touch zone to simulate a capacitive touch-sensor event on an ESP32-style board. No physical
            ESP32 board is connected, and no real mobile notification service is used — everything stays in this
            browser demo.
          </p>
        </div>
        <button
          type="button"
          id="esp32-reset-btn"
          onClick={resetMonitor}
          disabled={activeId === null && events.length === 0}
          className="px-3 py-1.5 rounded-lg text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
        >
          ↺ Reset Monitor
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Touch zones */}
        <div className="iiot-panel p-4 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-200">
              Touch Zones — Click to Simulate a Sensor Trigger
            </h3>
            <div className="flex items-center gap-1.5">
              <StatusBadge status="normal" label="GOOD TOUCH" />
              <StatusBadge status="critical" label="BAD TOUCH" />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5" role="group" aria-label="Simulated ESP32 touch zones">
            {ZONES.map((zone) => {
              const isActive = activeId === zone.id;
              const isGood = zone.kind === "good";
              return (
                <button
                  key={zone.id}
                  type="button"
                  data-touch-zone={zone.id}
                  aria-pressed={isActive}
                  onClick={() => triggerZone(zone)}
                  className={`text-left rounded-xl border p-3 cursor-pointer transition focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-400/70 ${
                    isActive
                      ? isGood
                        ? "bg-emerald-500/[0.09] border-emerald-400/60"
                        : "bg-rose-500/[0.09] border-rose-400/60"
                      : "bg-slate-900/70 border-slate-800 hover:border-slate-600"
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span
                        aria-hidden="true"
                        className={`w-9 h-9 rounded-lg border flex items-center justify-center text-base shrink-0 ${
                          isGood
                            ? "bg-emerald-500/15 border-emerald-400/35 text-emerald-300"
                            : "bg-rose-500/15 border-rose-400/35 text-rose-300"
                        }`}
                      >
                        {zone.glyph}
                      </span>
                      <div className="min-w-0">
                        <div className="text-xs font-semibold text-white">{zone.name}</div>
                        <div className="text-[10px] font-mono-tech text-slate-400">{zone.bodyArea}</div>
                      </div>
                    </div>
                    <StatusBadge
                      status={isGood ? "normal" : "critical"}
                      label={zone.classification.toUpperCase()}
                    />
                  </div>
                  <p className="text-[11px] text-slate-300 leading-relaxed mt-2">{zone.detail}</p>
                  <div className="flex flex-wrap items-center justify-between gap-1.5 mt-2.5 pt-2 border-t border-slate-800/80 text-[10px] font-mono-tech">
                    <span className="text-slate-500">{zone.sensor}</span>
                    <span
                      className={
                        isActive
                          ? isGood
                            ? "text-emerald-300"
                            : "text-rose-300"
                          : "text-slate-500"
                      }
                    >
                      {isActive ? "● SENSOR TRIGGERED" : "○ STANDBY — tap to trigger"}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>

          <div className="mt-3 rounded-lg bg-slate-950/60 border border-slate-800 p-2.5 text-[11px] text-slate-400 leading-relaxed">
            <span className="text-sky-300 font-medium">Safety rule:</span> Good Touch feels safe, respectful and
            agreed. Bad Touch hurts, scares or touches private areas — say “no”, move away and tell a trusted
            adult. This classroom demo only simulates sensor events; it cannot detect real touches.
          </div>
        </div>

        {/* Device outputs */}
        <div className="lg:col-span-5 space-y-4">
          {/* OLED display */}
          <div className="iiot-panel p-4">
            <div className="flex items-center justify-between gap-2 mb-2">
              <span className="text-[10px] font-mono-tech uppercase tracking-wider text-sky-300">
                OLED Display (Simulated 128×64)
              </span>
              <span className="text-[10px] font-mono-tech text-slate-500">
                {activeZone ? activeZone.sensor : "no channel active"}
              </span>
            </div>
            <div
              role="status"
              aria-live="polite"
              aria-label={`Simulated OLED display: ${oledLines.join(". ")}`}
              className={`rounded-xl bg-[#04121c] border-2 p-3.5 font-mono-tech shadow-inner ${
                buzzerOn ? "border-rose-500/40" : "border-sky-500/30"
              }`}
            >
              <div className="text-[11px] sm:text-xs leading-relaxed tracking-wide">
                {oledLines.map((line, i) => (
                  <div
                    key={i}
                    className={`whitespace-pre-wrap break-words ${
                      i === 0
                        ? buzzerOn
                          ? "text-rose-400 font-semibold"
                          : activeZone
                            ? "text-emerald-400 font-semibold"
                            : "text-sky-400 font-semibold"
                        : "text-cyan-100"
                    }`}
                  >
                    {i === 0 ? `> ${line}` : `  ${line}`}
                  </div>
                ))}
                <div className="text-cyan-300/70 mt-1">
                  {"  "}
                  <span className="inline-block w-2 h-3 bg-cyan-300/80 align-middle animate-pulse" aria-hidden="true" />
                </div>
              </div>
            </div>
            <div className="mt-2 flex items-center justify-between text-[10px] font-mono-tech text-slate-500">
              <span>I²C addr 0x3C · simulated</span>
              <span>
                touch raw: {activeZone ? (buzzerOn ? "86 / 100" : "71 / 100") : "18 / 100 (baseline)"}
              </span>
            </div>
          </div>

          {/* Buzzer + mobile notification */}
          <div className="iiot-panel p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <span className="relative flex h-3 w-3" aria-hidden="true">
                  {buzzerOn ? (
                    <span className="absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75 animate-ping" />
                  ) : null}
                  <span
                    className={`relative inline-flex rounded-full h-3 w-3 ${
                      buzzerOn ? "bg-rose-500" : activeZone ? "bg-emerald-400" : "bg-slate-600"
                    }`}
                  />
                </span>
                <div>
                  <div className="text-xs font-semibold text-white">Buzzer Indicator</div>
                  <div className="text-[10px] font-mono-tech text-slate-400">
                    {buzzerOn
                      ? "ALERT pattern — simulated high tone"
                      : activeZone
                        ? "Silent — Good Touch, no alert"
                        : "Idle — no alert"}
                  </div>
                </div>
              </div>
              <StatusBadge
                status={buzzerOn ? "critical" : activeZone ? "normal" : "offline"}
                label={buzzerOn ? "BUZZER ALERT" : activeZone ? "SILENT" : "IDLE"}
              />
            </div>
            <div className="flex items-end gap-1 h-6" aria-hidden="true">
              {[0, 1, 2, 3, 4, 5, 6, 7].map((bar) => (
                <span
                  key={bar}
                  className={`flex-1 rounded-sm ${
                    buzzerOn ? "bg-rose-400 animate-pulse" : activeZone ? "bg-emerald-400/60" : "bg-slate-700"
                  }`}
                  style={{
                    height: buzzerOn ? `${35 + ((bar * 37) % 60)}%` : activeZone ? "22%" : "14%",
                    animationDelay: `${bar * 90}ms`,
                  }}
                />
              ))}
            </div>

            <div className="rounded-xl bg-slate-950/80 border border-slate-800 p-3">
              <div className="flex items-center justify-between gap-2 mb-1.5">
                <span className="text-[10px] font-mono-tech uppercase tracking-wider text-amber-300">
                  Mobile Notification Simulation (In-App Only)
                </span>
                <span className="text-[9px] font-mono-tech text-slate-500">no push service</span>
              </div>
              {activeZone && buzzerOn ? (
                <div className="rounded-lg bg-slate-900 border border-rose-400/35 p-2.5" role="status" aria-live="polite">
                  <div className="flex items-center justify-between gap-2 text-[10px] font-mono-tech text-rose-300">
                    <span>⚠ Guardian Alert (Simulated)</span>
                    <span className="text-slate-500">now</span>
                  </div>
                  <div className="text-xs font-semibold text-white mt-1">
                    Bad Touch detected: {activeZone.name}
                  </div>
                  <p className="text-[11px] text-slate-300 mt-0.5 leading-relaxed">
                    Sensor zone: {activeZone.bodyArea}. Please check in with the child and reinforce the safety
                    rule: say “no”, move away and tell a trusted adult.
                  </p>
                </div>
              ) : activeZone ? (
                <div className="rounded-lg bg-slate-900 border border-emerald-400/25 p-2.5" role="status" aria-live="polite">
                  <div className="text-[10px] font-mono-tech text-emerald-300">
                    ✓ No alert sent — Good Touch logged
                  </div>
                  <p className="text-[11px] text-slate-300 mt-0.5 leading-relaxed">
                    {activeZone.name} ({activeZone.bodyArea}) is classified as a Good Touch, so the simulated
                    guardian notification remains quiet.
                  </p>
                </div>
              ) : (
                <p className="text-[11px] text-slate-400 leading-relaxed">
                  No notifications yet. Trigger a Bad Touch zone (Shoulder Grab or Private-Zone Alert) to
                  preview the simulated guardian alert. Nothing leaves this page.
                </p>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Event history */}
      <div className="iiot-panel p-4 mt-4">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
          <span className="text-[10px] font-mono-tech uppercase tracking-wider text-slate-400">
            Recent Simulated Sensor Events (latest {events.length}/5)
          </span>
          <span className="text-[10px] font-mono-tech text-slate-500">
            ESP32 touch read → classify → OLED + buzzer + simulated notification
          </span>
        </div>
        {events.length === 0 ? (
          <p className="text-xs text-slate-500 font-mono-tech py-1">
            No simulated touch events yet — tap any zone above.
          </p>
        ) : (
          <ul className="space-y-1.5">
            {[...events].reverse().map((ev) => (
              <li
                key={ev.id}
                className="flex flex-wrap items-center justify-between gap-2 px-2.5 py-1.5 rounded bg-slate-900/90 border border-slate-800 text-[11px]"
              >
                <span className="text-slate-200">
                  <span className="font-mono-tech text-slate-500 mr-2">#{ev.id + 1}</span>
                  {ev.zoneName}
                </span>
                <span className="flex items-center gap-2">
                  <span className="font-mono-tech text-[10px] text-slate-500">
                    {ev.kind === "bad" ? "buzzer alert + notification" : "quiet log only"}
                  </span>
                  <StatusBadge
                    status={ev.kind === "good" ? "normal" : "critical"}
                    label={ev.kind === "good" ? "GOOD TOUCH" : "BAD TOUCH"}
                  />
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </>
  );
}
