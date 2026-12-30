"use client";

import { useSyncExternalStore, useState } from "react";
import { StatusBadge } from "./ui";

type ScreenMode = "clock" | "sensors" | "message" | "alarm";

interface ClockParts {
  hours: number;
  minutes: number;
  seconds: number;
  weekday: number;
  day: number;
  monthIndex: number;
  year: number;
}

const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];
const MODES: { id: ScreenMode; label: string; glyph: string }[] = [
  { id: "clock", label: "Clock", glyph: "◷" },
  { id: "sensors", label: "Sensors", glyph: "☀" },
  { id: "message", label: "Message", glyph: "✉" },
  { id: "alarm", label: "Alarm", glyph: "⏰" },
];
const MESSAGES = [
  "Reminder: Science club meets at 4:00 PM in Lab 2.",
  "Bring your robotics kit for tomorrow's STEM class.",
  "Lunch menu today: pasta, salad and fresh fruit.",
];
const ALARM_TIMES = ["06:30", "07:00", "07:45"];
const DEFAULT_ALARM_INDEX = 1;
const VOICE_PRESETS = [
  "What time is it?",
  "Check room sensors",
  "Read my message",
  "Set an alarm for 7 AM",
];

/* Deterministic server snapshot (29 Dec 2026, 09:41:00 wall-clock). */
const SERVER_SECONDS = Math.floor(Date.UTC(2026, 11, 29, 9, 41, 0) / 1000);

function getClockSeconds(): number {
  const now = new Date();
  // Shift the epoch by the local timezone offset so UTC math yields local wall-clock parts.
  return Math.floor((now.getTime() - now.getTimezoneOffset() * 60000) / 1000);
}

function subscribeToSeconds(onChange: () => void): () => void {
  const id = window.setInterval(onChange, 1000);
  return () => window.clearInterval(id);
}

function pad(n: number): string {
  return String(n).padStart(2, "0");
}

/** Pure integer calendar math — avoids timezone/DST surprises and keeps render deterministic. */
function decompose(sec: number): ClockParts {
  const days = Math.floor(sec / 86400);
  const rem = sec - days * 86400;
  const hours = Math.floor(rem / 3600);
  const minutes = Math.floor((rem % 3600) / 60);
  const seconds = rem % 60;

  const z = days + 719468;
  const era = Math.floor(z / 146097);
  const doe = z - era * 146097;
  const yoe = Math.floor((doe - Math.floor(doe / 1460) + Math.floor(doe / 36524) - Math.floor(doe / 146096)) / 365);
  const y = yoe + era * 400;
  const doy = doe - (365 * yoe + Math.floor(yoe / 4) - Math.floor(yoe / 100));
  const mp = Math.floor((5 * doy + 2) / 153);
  const day = doy - Math.floor((153 * mp + 2) / 5) + 1;
  const month = mp + (mp < 10 ? 3 : -9);
  const year = y + (month <= 2 ? 1 : 0);
  const weekday = (((days + 4) % 7) + 7) % 7;

  return { hours, minutes, seconds, weekday, day, monthIndex: month - 1, year };
}

function sensorSnapshot(sec: number): { temp: number; humidity: number; light: number } {
  // Slow deterministic drift (steps every 4 seconds) — purely illustrative.
  const tick = Math.floor(sec / 4);
  return {
    temp: 24.2 + ((tick * 7) % 9) * 0.1,
    humidity: 54 + ((tick * 5) % 7),
    light: 320 + ((tick * 37) % 60),
  };
}

function modeInfo(mode: ScreenMode) {
  return MODES.find((m) => m.id === mode) ?? MODES[0];
}

export function UnihikerClockDemo() {
  const seconds = useSyncExternalStore(subscribeToSeconds, getClockSeconds, () => SERVER_SECONDS);
  const now = decompose(seconds);

  const [mode, setMode] = useState<ScreenMode>("clock");
  const [messageIdx, setMessageIdx] = useState(0);
  const [alarmEnabled, setAlarmEnabled] = useState(true);
  const [alarmTimeIdx, setAlarmTimeIdx] = useState(DEFAULT_ALARM_INDEX);
  const [alarmRinging, setAlarmRinging] = useState(false);
  const [commandInput, setCommandInput] = useState("");
  const [lastCommand, setLastCommand] = useState("—");
  const [voiceReply, setVoiceReply] = useState(
    "Tap a preset command or type one to control the simulated K10. No microphone is used.",
  );

  const timeStr = `${pad(now.hours)}:${pad(now.minutes)}:${pad(now.seconds)}`;
  const dateStr = `${WEEKDAYS[now.weekday]}, ${now.day} ${MONTHS[now.monthIndex]} ${now.year}`;
  const alarmTime = ALARM_TIMES[alarmTimeIdx];
  const sensors = sensorSnapshot(seconds);

  const hourAngle = ((now.hours % 12) + now.minutes / 60) * 30;
  const minuteAngle = (now.minutes + now.seconds / 60) * 6;
  const secondAngle = now.seconds * 6;

  const handleCommand = (raw: string) => {
    const cmd = raw.trim();
    if (!cmd) return;
    const lower = cmd.toLowerCase();
    setLastCommand(cmd);
    setCommandInput("");
    const snapshot = decompose(getClockSeconds());
    const snapshotTime = `${pad(snapshot.hours)}:${pad(snapshot.minutes)}:${pad(snapshot.seconds)}`;
    const sensorNow = sensorSnapshot(getClockSeconds());

    if (/alarm|wake/.test(lower)) {
      setMode("alarm");
      setAlarmEnabled(true);
      setAlarmTimeIdx(DEFAULT_ALARM_INDEX);
      setAlarmRinging(false);
      setVoiceReply("Alarm screen open. Alarm armed for 07:00 — simulated, no real bell or speaker is connected.");
    } else if (/sensor|temperature|humid|light|lux|weather/.test(lower)) {
      setMode("sensors");
      setVoiceReply(
        `Simulated room readings: ${sensorNow.temp.toFixed(1)} °C, ${sensorNow.humidity}% humidity and ${sensorNow.light} lux light.`,
      );
    } else if (/message|note|remind|read/.test(lower)) {
      setMode("message");
      setVoiceReply(`Message screen open: "${MESSAGES[messageIdx]}"`);
    } else if (/clock|time/.test(lower)) {
      setMode("clock");
      setVoiceReply(`It is ${snapshotTime}. Showing the clock face.`);
    } else {
      setVoiceReply(
        "Command not recognised. Try: show clock, check sensors, read message, or set an alarm for 7 AM.",
      );
    }
  };

  const clockSvg = (
    <svg
      viewBox="0 0 200 200"
      className="w-44 h-44 sm:w-48 sm:h-48 shrink-0"
      role="img"
      aria-label={`Analogue clock showing ${pad(now.hours)}:${pad(now.minutes)}:${pad(now.seconds)}`}
    >
      <circle cx="100" cy="100" r="94" fill="#0b1522" stroke="#334155" strokeWidth="2" />
      <circle cx="100" cy="100" r="86" fill="#081019" stroke="#38bdf8" strokeOpacity="0.35" strokeWidth="1.5" />
      {Array.from({ length: 12 }, (_, i) => {
        const angle = (i * 30 * Math.PI) / 180;
        const r1 = i % 3 === 0 ? 76 : 80;
        const x1 = 100 + Math.sin(angle) * r1;
        const y1 = 100 - Math.cos(angle) * r1;
        const x2 = 100 + Math.sin(angle) * 85;
        const y2 = 100 - Math.cos(angle) * 85;
        return (
          <line
            key={`tick-${i}`}
            x1={x1.toFixed(1)}
            y1={y1.toFixed(1)}
            x2={x2.toFixed(1)}
            y2={y2.toFixed(1)}
            stroke={i % 3 === 0 ? "#7dd3fc" : "#475569"}
            strokeWidth={i % 3 === 0 ? 3 : 1.5}
            strokeLinecap="round"
          />
        );
      })}
      {Array.from({ length: 12 }, (_, i) => {
        const num = i === 0 ? 12 : i;
        const angle = (i * 30 * Math.PI) / 180;
        const x = 100 + Math.sin(angle) * 64;
        const y = 100 - Math.cos(angle) * 64;
        return (
          <text
            key={`num-${i}`}
            x={x.toFixed(1)}
            y={y.toFixed(1)}
            textAnchor="middle"
            dominantBaseline="central"
            fill={i % 3 === 0 ? "#e2e8f0" : "#64748b"}
            fontSize={i % 3 === 0 ? 13 : 9}
            fontFamily="JetBrains Mono, ui-monospace, monospace"
          >
            {num}
          </text>
        );
      })}
      <text
        x="100"
        y="142"
        textAnchor="middle"
        fill="#475569"
        fontSize="8"
        letterSpacing="2"
        fontFamily="JetBrains Mono, ui-monospace, monospace"
      >
        K10 SMART CLOCK
      </text>
      <line
        x1="100"
        y1="100"
        x2="100"
        y2="56"
        stroke="#e2e8f0"
        strokeWidth="5.5"
        strokeLinecap="round"
        transform={`rotate(${hourAngle.toFixed(2)} 100 100)`}
      />
      <line
        x1="100"
        y1="100"
        x2="100"
        y2="40"
        stroke="#7dd3fc"
        strokeWidth="3.5"
        strokeLinecap="round"
        transform={`rotate(${minuteAngle.toFixed(2)} 100 100)`}
      />
      <line
        x1="100"
        y1="106"
        x2="100"
        y2="30"
        stroke="#fb7185"
        strokeWidth="1.6"
        strokeLinecap="round"
        transform={`rotate(${secondAngle.toFixed(2)} 100 100)`}
      />
      <circle cx="100" cy="100" r="6" fill="#38bdf8" />
      <circle cx="100" cy="100" r="2.4" fill="#081019" />
    </svg>
  );

  return (
    <>
      <div className="iiot-panel p-3.5 mb-4 flex flex-wrap items-center justify-between gap-2">
        <div>
          <span className="text-[10px] font-mono-tech uppercase tracking-wider text-amber-300">
            UNIHIKER K10 Smart Clock — Browser Simulation
          </span>
          <p className="text-xs text-slate-300 mt-0.5">
            Retro analogue clock, simulated room sensors, sample messages, an alarm mode and a text-only
            voice-command panel. No physical K10 board, microphone, speaker or voice service is connected.
          </p>
        </div>
        <span className="px-3 py-1.5 rounded-lg text-xs font-medium bg-sky-500/25 text-sky-200 border border-sky-400/40">
          Simulation only
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Device */}
        <div className="iiot-panel p-4 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-200">
              UNIHIKER K10 Device (Simulated)
            </h3>
            <span className="text-[10px] font-mono-tech text-slate-500">
              Screen mode: {modeInfo(mode).label}
            </span>
          </div>

          {/* Bezel */}
          <div className="mx-auto max-w-[460px] rounded-[26px] bg-gradient-to-b from-slate-800 via-slate-900 to-slate-950 border-2 border-slate-700/80 shadow-2xl p-3 sm:p-4">
            <div className="flex items-center justify-between px-1.5 pb-2">
              <span className="text-[10px] font-mono-tech uppercase tracking-[0.2em] text-slate-300">
                UNIHIKER <span className="text-sky-400">K10</span>
              </span>
              <div className="flex items-center gap-1.5" aria-hidden="true">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                <span className="w-1.5 h-1.5 rounded-full bg-amber-400/80" />
                <span className="w-1.5 h-1.5 rounded-full bg-sky-400/70" />
              </div>
            </div>

            {/* Screen */}
            <div className="rounded-2xl bg-[#070d16] border border-slate-800 p-3.5 sm:p-4 min-h-[318px] flex flex-col justify-center">
              {mode === "clock" ? (
                <div className="flex flex-col sm:flex-row items-center gap-4">
                  {clockSvg}
                  <div className="text-center sm:text-left">
                    <div className="text-[10px] font-mono-tech uppercase tracking-wider text-sky-300">
                      Digital Time
                    </div>
                    <div className="text-3xl sm:text-4xl font-mono-tech font-semibold text-white tracking-widest mt-1">
                      {timeStr}
                    </div>
                    <div className="text-xs text-slate-400 mt-1">{dateStr}</div>
                    <div className="mt-3 inline-flex items-center gap-1.5 text-[10px] font-mono-tech text-emerald-300">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" aria-hidden="true" />
                      ticking each second · simulated RTC
                    </div>
                    <div className="mt-2 text-[10px] font-mono-tech text-slate-500">
                      Hands follow hour / minute / second
                    </div>
                  </div>
                </div>
              ) : null}

              {mode === "sensors" ? (
                <div className="space-y-3">
                  <div>
                    <div className="text-[10px] font-mono-tech uppercase tracking-wider text-sky-300">
                      Room Environment (Simulated Sensors)
                    </div>
                    <div className="text-xs text-slate-400 mt-0.5">
                      Deterministic readings drift gently every 4 seconds — not measured from real hardware.
                    </div>
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    {[
                      { label: "Temperature", value: sensors.temp.toFixed(1), unit: "°C", pct: Math.min(100, ((sensors.temp - 15) / 20) * 100), color: "bg-rose-400", text: "text-rose-300" },
                      { label: "Humidity", value: String(sensors.humidity), unit: "%", pct: sensors.humidity, color: "bg-sky-400", text: "text-sky-300" },
                      { label: "Light", value: String(sensors.light), unit: "lux", pct: Math.min(100, (sensors.light / 600) * 100), color: "bg-amber-400", text: "text-amber-300" },
                    ].map((s) => (
                      <div key={s.label} className="rounded-xl bg-slate-900/80 border border-slate-800 p-2.5">
                        <div className="text-[9px] uppercase tracking-wider text-slate-500">{s.label}</div>
                        <div className={`font-mono-tech font-semibold mt-1 ${s.text}`}>
                          <span className="text-xl sm:text-2xl">{s.value}</span>
                          <span className="text-[10px] text-slate-500 ml-1">{s.unit}</span>
                        </div>
                        <div className="w-full h-1.5 rounded-full bg-slate-800 overflow-hidden mt-2">
                          <div className={`h-full ${s.color}`} style={{ width: `${s.pct.toFixed(0)}%` }} />
                        </div>
                      </div>
                    ))}
                  </div>
                  <div className="rounded-lg bg-slate-900/60 border border-slate-800 px-3 py-2 flex flex-wrap items-center justify-between gap-2 text-[10px] font-mono-tech text-slate-400">
                    <span>AHT-style temp / humidity · LDR light</span>
                    <span className="text-emerald-300">battery 86% (static sample)</span>
                  </div>
                </div>
              ) : null}

              {mode === "message" ? (
                <div className="space-y-3">
                  <div className="text-[10px] font-mono-tech uppercase tracking-wider text-sky-300">
                    Message Screen (Preloaded Samples)
                  </div>
                  <div className="rounded-xl bg-slate-900/85 border border-sky-400/25 p-3.5">
                    <div className="flex items-center justify-between gap-2 text-[10px] font-mono-tech text-slate-400 mb-1.5">
                      <span>From: School Office (fictional)</span>
                      <span>Message {messageIdx + 1} of {MESSAGES.length}</span>
                    </div>
                    <p className="text-sm text-slate-100 leading-relaxed">{MESSAGES[messageIdx]}</p>
                  </div>
                  <div>
                    <div className="text-[10px] uppercase tracking-wider text-slate-500 mb-1.5">
                      Choose a sample message
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {MESSAGES.map((m, i) => (
                        <button
                          key={m}
                          type="button"
                          aria-pressed={messageIdx === i}
                          onClick={() => setMessageIdx(i)}
                          className={`px-2.5 py-1.5 rounded-lg text-[11px] cursor-pointer border transition ${
                            messageIdx === i
                              ? "bg-sky-500/20 border-sky-400/50 text-white"
                              : "bg-slate-900 border-slate-800 text-slate-300 hover:bg-slate-800"
                          }`}
                        >
                          Message {i + 1}
                        </button>
                      ))}
                    </div>
                  </div>
                  <p className="text-[10px] font-mono-tech text-slate-500">
                    Sample messages only — no messaging account or network is connected.
                  </p>
                </div>
              ) : null}

              {mode === "alarm" ? (
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-[10px] font-mono-tech uppercase tracking-wider text-sky-300">
                      Alarm (Simulated)
                    </span>
                    <StatusBadge
                      status={alarmRinging ? "critical" : alarmEnabled ? "normal" : "offline"}
                      label={alarmRinging ? "RINGING" : alarmEnabled ? "ARMED" : "OFF"}
                    />
                  </div>
                  <div
                    className={`rounded-xl border p-4 text-center ${
                      alarmRinging
                        ? "bg-rose-500/10 border-rose-400/50 animate-pulse"
                        : "bg-slate-900/80 border-slate-800"
                    }`}
                  >
                    <div className="text-[10px] font-mono-tech uppercase tracking-wider text-slate-400">
                      {alarmRinging ? "Wake-up alarm ringing (simulated)" : "Wake-up alarm time"}
                    </div>
                    <div className="text-4xl sm:text-5xl font-mono-tech font-semibold text-white tracking-widest mt-1.5">
                      {alarmTime}
                    </div>
                    <div className="text-[11px] text-slate-400 mt-1">
                      {alarmEnabled ? "Every day · simulated buzzer tone" : "Alarm is switched off"}
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        setAlarmEnabled((v) => !v);
                        setAlarmRinging(false);
                      }}
                      className="px-3 py-1.5 rounded-lg text-[11px] font-medium bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 cursor-pointer"
                    >
                      {alarmEnabled ? "Switch Alarm Off" : "Switch Alarm On"}
                    </button>
                    <button
                      type="button"
                      onClick={() => setAlarmTimeIdx((i) => (i + 1) % ALARM_TIMES.length)}
                      className="px-3 py-1.5 rounded-lg text-[11px] font-medium bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 cursor-pointer"
                    >
                      Change Time
                    </button>
                    {alarmRinging ? (
                      <button
                        type="button"
                        onClick={() => setAlarmRinging(false)}
                        className="px-3 py-1.5 rounded-lg text-[11px] font-semibold bg-rose-500/25 hover:bg-rose-500/35 text-rose-100 border border-rose-400/50 cursor-pointer"
                      >
                        Dismiss Ringing
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => alarmEnabled && setAlarmRinging(true)}
                        disabled={!alarmEnabled}
                        className="px-3 py-1.5 rounded-lg text-[11px] font-medium bg-amber-500/20 hover:bg-amber-500/30 text-amber-200 border border-amber-400/40 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                      >
                        Simulate Alarm Ring
                      </button>
                    )}
                  </div>
                </div>
              ) : null}
            </div>

            {/* Bottom bezel */}
            <div className="flex items-center justify-between px-1.5 pt-2.5">
              <span className="text-[9px] font-mono-tech uppercase tracking-wider text-slate-500">
                On-device buttons (simulated)
              </span>
              <div className="flex items-center gap-1.5" aria-hidden="true">
                <span className="w-5 h-5 rounded-full bg-slate-800 border border-slate-700" />
                <span className="w-5 h-5 rounded-full bg-slate-800 border border-slate-700" />
                <span className="w-2 h-2 rounded-full bg-slate-700" />
              </div>
            </div>
          </div>

          {/* On-screen mode buttons */}
          <div className="mt-3.5">
            <div className="text-[10px] uppercase tracking-wider text-slate-400 mb-1.5 text-center">
              On-Screen Buttons — Switch Screen Mode
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mx-auto max-w-[460px]">
              {MODES.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  data-clock-mode={m.id}
                  aria-pressed={mode === m.id}
                  onClick={() => setMode(m.id)}
                  className={`px-3 py-2 rounded-lg text-xs font-medium cursor-pointer transition border inline-flex items-center justify-center gap-1.5 ${
                    mode === m.id
                      ? "bg-sky-500/20 text-white border-sky-400/50"
                      : "bg-slate-900/80 text-slate-300 border-slate-800 hover:bg-slate-800"
                  }`}
                >
                  <span aria-hidden="true">{m.glyph}</span>
                  {m.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Voice commands + notes */}
        <div className="lg:col-span-5 space-y-4">
          <div className="iiot-panel p-4 space-y-3">
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-emerald-300">
                Simulated Voice Commands (Text Only — No Microphone)
              </h3>
              <p className="text-[11px] text-slate-400 mt-1 leading-relaxed">
                Commands are matched by simple keywords and answered with deterministic templates. Type or tap a
                preset; nothing is recorded or sent anywhere.
              </p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
              {VOICE_PRESETS.map((cmd) => (
                <button
                  key={cmd}
                  type="button"
                  data-voice-cmd={cmd}
                  onClick={() => handleCommand(cmd)}
                  className="text-left px-2.5 py-2 rounded-lg text-[11px] bg-slate-900/80 hover:bg-slate-800 text-slate-200 border border-slate-800 hover:border-sky-400/40 cursor-pointer transition"
                >
                  “{cmd}”
                </button>
              ))}
            </div>
            <div>
              <label htmlFor="clock-voice-input" className="block text-[10px] uppercase tracking-wider text-slate-400 mb-1">
                Or type a command
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  id="clock-voice-input"
                  value={commandInput}
                  onChange={(e) => setCommandInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") handleCommand(commandInput);
                  }}
                  placeholder="e.g. open sensors, read message, what time is it…"
                  className="flex-1 min-w-0 bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white placeholder:text-slate-500"
                />
                <button
                  type="button"
                  id="clock-voice-send-btn"
                  onClick={() => handleCommand(commandInput)}
                  disabled={commandInput.trim().length === 0}
                  className="px-3.5 py-2 rounded-lg text-xs font-semibold bg-sky-500 text-slate-950 hover:bg-sky-400 cursor-pointer shrink-0 disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  Send
                </button>
              </div>
            </div>
            <div className="rounded-xl bg-slate-950/80 border border-slate-800 p-3" aria-live="polite">
              <div className="text-[10px] font-mono-tech uppercase tracking-wider text-slate-500 mb-1">
                Heard (typed): <span className="text-slate-300 normal-case">{lastCommand}</span>
              </div>
              <div className="flex items-start gap-2">
                <span className="w-6 h-6 rounded-md bg-emerald-500/15 border border-emerald-400/35 text-emerald-300 text-[10px] font-mono-tech flex items-center justify-center shrink-0" aria-hidden="true">
                  K10
                </span>
                <p className="text-xs text-slate-200 leading-relaxed">{voiceReply}</p>
              </div>
            </div>
          </div>

          <div className="iiot-panel p-4">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-200 mb-2">
              About This Simulation
            </h3>
            <ul className="space-y-1.5 text-[11px] text-slate-400 leading-relaxed">
              <li className="flex gap-1.5">
                <span className="text-sky-400">•</span>
                <span>The analogue face and digital readout tick from your browser clock — no K10 RTC or board is attached.</span>
              </li>
              <li className="flex gap-1.5">
                <span className="text-sky-400">•</span>
                <span>Temperature, humidity and light values are illustrative numbers that drift slowly; they are not sensor measurements.</span>
              </li>
              <li className="flex gap-1.5">
                <span className="text-sky-400">•</span>
                <span>Messages, alarms and voice replies are preloaded fictional content. A real build would pair the K10 with a microphone, speaker and a connectivity service.</span>
              </li>
            </ul>
            <div className="mt-3 pt-3 border-t border-slate-800 flex flex-wrap items-center justify-between gap-2 text-[10px] font-mono-tech text-slate-500">
              <span>Mode: {modeInfo(mode).label}</span>
              <span>{dateStr} · {timeStr}</span>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
