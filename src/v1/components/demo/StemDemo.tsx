"use client";

import { useState } from "react";
import { StatusBadge } from "./ui";

export function StemDemo() {
  const [ambientLux, setAmbientLux] = useState(78);
  const [laserBroken, setLaserBroken] = useState(false);
  const [touchTriggered, setTouchTriggered] = useState(false);

  const leftMotor = ambientLux > 50 ? 85 : 35;
  const rightMotor = ambientLux > 50 ? 80 : 90;
  const morningAlarm = ambientLux >= 75;

  return (
    <>
      <div className="iiot-panel p-3.5 mb-4">
        <span className="text-[10px] font-mono-tech uppercase tracking-wider text-amber-300">
          Interactive STEM Robotics &amp; Embedded Sensor Lab
        </span>
        <p className="text-xs text-slate-300 mt-0.5">
          Test hands-on sensor logic used in computational thinking, Scratch, PictoBlox, and Python robotics
          demonstrations.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Module 1: Light-Following Robot & Morning Alarm */}
        <div className="iiot-panel p-4 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-white">
              1. Light-Following Robot &amp; Morning Alarm
            </h3>
            <span className="text-[10px] font-mono-tech text-amber-300">LDR Sensor</span>
          </div>
          <div>
            <div className="flex justify-between text-xs mb-1">
              <span className="text-slate-400">Ambient Light Intensity</span>
              <span className="font-mono-tech text-amber-300">{ambientLux}% Lux</span>
            </div>
            <input
              type="range"
              id="stem-lux-slider"
              min="5"
              max="100"
              value={ambientLux}
              aria-label="Ambient light intensity"
              onChange={(e) => setAmbientLux(parseInt(e.target.value, 10))}
              className="w-full accent-amber-400 cursor-pointer"
            />
          </div>
          <div className="rounded-lg bg-slate-900 p-3 border border-slate-800 space-y-1.5 text-xs font-mono-tech">
            <div className="flex justify-between">
              <span className="text-slate-400">Left Wheel PWM:</span>
              <span className="text-sky-300">{leftMotor}%</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Right Wheel PWM:</span>
              <span className="text-sky-300">{rightMotor}%</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Morning Alarm (&gt;75%):</span>
              <span className={morningAlarm ? "text-emerald-300" : "text-slate-500"}>
                {morningAlarm ? "ACTIVE BUZZER" : "STANDBY"}
              </span>
            </div>
          </div>
        </div>

        {/* Module 2: Laser Security Alarm */}
        <div className="iiot-panel p-4 flex flex-col justify-between space-y-3">
          <div>
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-white">
                2. Laser Security Tripwire
              </h3>
              <StatusBadge
                status={laserBroken ? "critical" : "normal"}
                label={laserBroken ? "BEAM BROKEN" : "ARMED"}
              />
            </div>
            <p className="text-[11px] text-slate-300 leading-relaxed mb-3">
              Simulates a focused laser emitter aligned onto a photo-receiver module. Interrupting the optical
              beam triggers an instant perimeter alert.
            </p>
            <div className="p-3 rounded-lg bg-slate-950 border border-slate-800 flex items-center justify-between">
              <span className="text-[11px] font-mono-tech text-slate-400">EMITTER</span>
              <div
                className={`flex-1 mx-3 h-0.5 ${
                  laserBroken
                    ? "border-b border-dashed border-rose-500"
                    : "bg-rose-500 shadow-[0_0_8px_#ef4444]"
                }`}
              ></div>
              <span className="text-[11px] font-mono-tech text-slate-400">LDR RX</span>
            </div>
          </div>
          <button
            type="button"
            id="stem-laser-btn"
            onClick={() => setLaserBroken((v) => !v)}
            className={`w-full py-2 px-3 rounded-lg text-xs font-medium cursor-pointer ${
              laserBroken
                ? "bg-emerald-500/20 text-emerald-200 border border-emerald-400/40"
                : "bg-rose-500/20 text-rose-200 border border-rose-400/40"
            }`}
          >
            {laserBroken ? "Restore Laser Beam" : "Simulate Beam Interruption"}
          </button>
        </div>

        {/* Module 3: Touch-Based Alert System */}
        <div className="iiot-panel p-4 flex flex-col justify-between space-y-3">
          <div>
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-white">
                3. Capacitive Touch Alert
              </h3>
              <StatusBadge
                status={touchTriggered ? "warning" : "info"}
                label={touchTriggered ? "TOUCH DETECTED" : "READY"}
              />
            </div>
            <p className="text-[11px] text-slate-300 leading-relaxed mb-3">
              Demonstrates digital input debouncing, conditional branching, and visual/audio feedback in
              Scratch, PictoBlox, and Python microcontroller labs.
            </p>
          </div>
          <button
            type="button"
            id="stem-touch-btn"
            onClick={() => setTouchTriggered((v) => !v)}
            className="w-full py-2 px-3 rounded-lg text-xs font-medium cursor-pointer bg-sky-500/20 hover:bg-sky-500/30 text-sky-200 border border-sky-400/40"
          >
            {touchTriggered ? "Reset Touch Sensor Latch" : "Tap Capacitive Touch Pad"}
          </button>
        </div>
      </div>
    </>
  );
}
