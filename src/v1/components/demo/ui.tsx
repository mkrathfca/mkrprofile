"use client";

import type { ReactNode } from "react";
import type { SimEvent } from "../../lib/telemetry";
import type { ProjectCategory } from "../../data/projects";

/* -------------------------------------------------------------------------- */
/* Status badge                                                               */
/* -------------------------------------------------------------------------- */

const STATUS_MAP: Record<string, { cls: string; dot: string; text: string }> = {
  normal: { cls: "status-normal", dot: "●", text: "NORMAL" },
  warning: { cls: "status-warning", dot: "▲", text: "WARNING" },
  critical: { cls: "status-critical", dot: "■", text: "CRITICAL" },
  offline: { cls: "status-offline", dot: "○", text: "OFFLINE" },
  info: { cls: "status-info", dot: "◆", text: "INFO" },
};

export function StatusBadge({
  status,
  label,
}: {
  status: string;
  label?: string;
}) {
  const cfg = STATUS_MAP[status] ?? STATUS_MAP.normal;
  return (
    <span
      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-mono-tech font-semibold ${cfg.cls}`}
    >
      {cfg.dot} {label ?? cfg.text}
    </span>
  );
}

/* -------------------------------------------------------------------------- */
/* Simulation toolbar                                                         */
/* -------------------------------------------------------------------------- */

export type SimAction = "start" | "pause" | "reset" | "warn" | "crit";

export function SimToolbar({
  isRunning,
  speed,
  timeRange,
  showAlarmTriggers = true,
  onAction,
  onSpeed,
  onRange,
}: {
  isRunning: boolean;
  speed: number;
  timeRange: number;
  showAlarmTriggers?: boolean;
  onAction: (action: SimAction) => void;
  onSpeed: (multiplier: number) => void;
  onRange: (range: number) => void;
}) {
  return (
    <div className="iiot-panel p-3 flex flex-wrap items-center justify-between gap-2.5 mb-4">
      <div className="flex flex-wrap items-center gap-1.5">
        <button
          type="button"
          data-sim-action="start"
          onClick={() => onAction("start")}
          className={`px-2.5 py-1 rounded text-[11px] font-mono-tech font-medium cursor-pointer transition ${
            isRunning
              ? "bg-emerald-500/20 text-emerald-300 border border-emerald-400/40"
              : "bg-slate-800 text-slate-300 hover:text-white border border-slate-700"
          }`}
        >
          ▶ START
        </button>
        <button
          type="button"
          data-sim-action="pause"
          onClick={() => onAction("pause")}
          className={`px-2.5 py-1 rounded text-[11px] font-mono-tech font-medium cursor-pointer transition ${
            !isRunning
              ? "bg-amber-500/20 text-amber-300 border border-amber-400/40"
              : "bg-slate-800 text-slate-300 hover:text-white border border-slate-700"
          }`}
        >
          ❚❚ PAUSE
        </button>
        <button
          type="button"
          data-sim-action="reset"
          onClick={() => onAction("reset")}
          className="px-2.5 py-1 rounded text-[11px] font-mono-tech font-medium bg-slate-800 text-slate-300 hover:text-white border border-slate-700 cursor-pointer transition"
        >
          ↺ RESET
        </button>
        <span className="h-4 w-px bg-slate-700 mx-1 hidden sm:inline-block"></span>
        <button
          type="button"
          data-sim-speed="1"
          onClick={() => onSpeed(1)}
          className={`px-2 py-1 rounded text-[10px] font-mono-tech cursor-pointer ${
            speed === 1
              ? "bg-sky-500/20 text-sky-300 border border-sky-400/40"
              : "bg-slate-800/70 text-slate-400 border border-slate-700/70"
          }`}
        >
          1× Normal
        </button>
        <button
          type="button"
          data-sim-speed="2.5"
          onClick={() => onSpeed(2.5)}
          className={`px-2 py-1 rounded text-[10px] font-mono-tech cursor-pointer ${
            speed > 1
              ? "bg-sky-500/20 text-sky-300 border border-sky-400/40"
              : "bg-slate-800/70 text-slate-400 border border-slate-700/70"
          }`}
        >
          2.5× Fast
        </button>
      </div>

      <div className="flex flex-wrap items-center gap-1.5">
        <label className="text-[10px] font-mono-tech text-slate-400" htmlFor="sim-window-select">
          WINDOW:
        </label>
        <select
          id="sim-window-select"
          data-sim-range
          value={timeRange}
          onChange={(e) => onRange(parseInt(e.target.value, 10))}
          className="bg-slate-900 border border-slate-700 rounded px-2 py-1 text-[11px] font-mono-tech text-slate-200"
        >
          <option value={25}>Last 25 pts</option>
          <option value={50}>Last 50 pts</option>
          <option value={80}>Full Buffer (80)</option>
        </select>
        {showAlarmTriggers ? (
          <>
            <button
              type="button"
              data-sim-action="warn"
              onClick={() => onAction("warn")}
              className="px-2.5 py-1 rounded text-[10px] font-mono-tech font-medium bg-amber-500/15 hover:bg-amber-500/25 text-amber-300 border border-amber-400/35 cursor-pointer"
            >
              ▲ Trigger Warning
            </button>
            <button
              type="button"
              data-sim-action="crit"
              onClick={() => onAction("crit")}
              className="px-2.5 py-1 rounded text-[10px] font-mono-tech font-medium bg-rose-500/15 hover:bg-rose-500/25 text-rose-300 border border-rose-400/35 cursor-pointer"
            >
              ■ Trigger Critical
            </button>
          </>
        ) : null}
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Event log                                                                  */
/* -------------------------------------------------------------------------- */

export function EventLogPanel({ events }: { events: SimEvent[] }) {
  if (!events || events.length === 0) {
    return <p className="text-xs text-slate-500 py-4 text-center">No simulated events recorded yet.</p>;
  }
  return (
    <div className="space-y-1.5 max-h-[210px] overflow-y-auto pr-1 custom-scroll">
      {events.map((ev) => (
        <div
          key={ev.id}
          className="flex items-start justify-between gap-2 px-2.5 py-1.5 rounded bg-slate-900/90 border border-slate-800 text-[11px]"
        >
          <div className="flex items-start gap-2 min-w-0">
            <StatusBadge status={ev.severity} />
            <span className="text-slate-200 leading-snug break-words">{ev.message}</span>
          </div>
          <span className="font-mono-tech text-[10px] text-slate-500 shrink-0">{ev.time}</span>
        </div>
      ))}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Responsive SVG trend chart                                                 */
/* -------------------------------------------------------------------------- */

export interface TrendSeries {
  label: string;
  color: string;
  values: number[];
  min?: number;
  max?: number;
  decimals?: number;
}

export function TrendChart({
  series,
  height = 150,
  showGrid = true,
  fillArea = true,
}: {
  series: TrendSeries[];
  height?: number;
  showGrid?: boolean;
  fillArea?: boolean;
}) {
  const w = 520;
  const h = height;
  const padL = 36;
  const padR = 12;
  const padT = 12;
  const padB = 22;
  const plotW = w - padL - padR;
  const plotH = h - padT - padB;

  const primary = series[0];
  const minV = primary.min ?? 0;
  const maxV = primary.max ?? 100;
  const range = Math.max(0.0001, maxV - minV);

  const gridLines = [];
  if (showGrid) {
    for (let i = 0; i <= 4; i++) {
      const y = padT + (plotH * i) / 4;
      const labelVal = (maxV - (range * i) / 4).toFixed(primary.decimals ?? 0);
      gridLines.push(
        <g key={`grid-${i}`}>
          <line
            x1={padL}
            y1={Number(y.toFixed(1))}
            x2={w - padR}
            y2={Number(y.toFixed(1))}
            stroke="rgba(148,163,184,0.12)"
            strokeWidth={1}
          />
          <text
            x={padL - 6}
            y={Number((y + 3).toFixed(1))}
            textAnchor="end"
            fill="#64748b"
            fontSize={9}
            fontFamily="JetBrains Mono, monospace"
          >
            {labelVal}
          </text>
        </g>,
      );
    }
  }

  const paths: ReactNode[] = [];
  series.forEach((s, idx) => {
    const vals = s.values;
    if (!vals || vals.length < 2) return;
    const sMin = s.min ?? minV;
    const sMax = s.max ?? maxV;
    const sRange = Math.max(0.0001, sMax - sMin);

    const coords = vals.map((v, i) => {
      const x = padL + (i / (vals.length - 1)) * plotW;
      const clamped = Math.max(sMin, Math.min(sMax, v));
      const y = padT + plotH - ((clamped - sMin) / sRange) * plotH;
      return [x, y] as const;
    });

    const d = coords.map((c, i) => `${i === 0 ? "M" : "L"}${c[0].toFixed(1)},${c[1].toFixed(1)}`).join(" ");
    const last = coords[coords.length - 1];
    const first = coords[0];
    paths.push(
      <g key={`series-${s.label}-${idx}`}>
        {fillArea && idx === 0 ? (
          <path
            d={`${d} L${last[0].toFixed(1)},${(padT + plotH).toFixed(1)} L${first[0].toFixed(1)},${(padT + plotH).toFixed(1)} Z`}
            fill={s.color}
            opacity={0.12}
          />
        ) : null}
        <path
          d={d}
          fill="none"
          stroke={s.color}
          strokeWidth={2}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx={Number(last[0].toFixed(1))} cy={Number(last[1].toFixed(1))} r={3.2} fill={s.color} />
      </g>,
    );
  });

  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="w-full h-auto block" role="img" aria-label="Telemetry trend chart">
      {gridLines}
      {paths}
    </svg>
  );
}

/* -------------------------------------------------------------------------- */
/* Category thumbnail art used on solution cards                              */
/* -------------------------------------------------------------------------- */

export function CategoryThumbnail({ category }: { category: ProjectCategory }) {
  const cls = "w-full h-11 rounded-lg bg-[#090d14] border border-white/[0.06]";
  if (category === "IIoT") {
    return (
      <svg className={cls} viewBox="0 0 220 44" preserveAspectRatio="none" aria-hidden="true">
        <path
          d="M0 32 Q 30 14, 55 26 T 110 18 T 165 24 T 220 12"
          fill="none"
          stroke="#38bdf8"
          strokeWidth={1.6}
        />
        <path
          d="M0 36 Q 40 28, 75 31 T 150 25 T 220 29"
          fill="none"
          stroke="#10b981"
          strokeWidth={1.2}
          opacity={0.75}
        />
        <circle cx="165" cy="24" r="2.8" fill="#38bdf8" />
        <circle cx="216" cy="12" r="2.8" fill="#10b981" />
      </svg>
    );
  }
  if (category === "GenAI") {
    return (
      <svg className={cls} viewBox="0 0 220 44" aria-hidden="true">
        <rect x="12" y="13" width="38" height="18" rx="4" fill="rgba(56,189,248,0.14)" stroke="#38bdf8" strokeWidth={1} />
        <line x1="50" y1="22" x2="86" y2="22" stroke="#94a3b8" strokeWidth={1.2} strokeDasharray="3 2" />
        <rect x="86" y="11" width="48" height="22" rx="5" fill="rgba(245,158,11,0.16)" stroke="#f59e0b" strokeWidth={1} />
        <line x1="134" y1="22" x2="168" y2="22" stroke="#94a3b8" strokeWidth={1.2} strokeDasharray="3 2" />
        <rect x="168" y="13" width="40" height="18" rx="4" fill="rgba(16,185,129,0.16)" stroke="#10b981" strokeWidth={1} />
      </svg>
    );
  }
  if (category === "Analytics") {
    return (
      <svg className={cls} viewBox="0 0 220 44" aria-hidden="true">
        <rect x="20" y="24" width="14" height="14" rx="2" fill="#38bdf8" opacity={0.7} />
        <rect x="44" y="16" width="14" height="22" rx="2" fill="#10b981" opacity={0.85} />
        <rect x="68" y="10" width="14" height="28" rx="2" fill="#f59e0b" opacity={0.9} />
        <rect x="92" y="19" width="14" height="19" rx="2" fill="#38bdf8" opacity={0.75} />
        <path d="M126 30 C 148 28, 165 14, 202 10" fill="none" stroke="#f59e0b" strokeWidth={1.8} />
        <circle cx="202" cy="10" r="3" fill="#f59e0b" />
      </svg>
    );
  }
  return (
    <svg className={cls} viewBox="0 0 220 44" aria-hidden="true">
      <circle cx="48" cy="22" r="9" fill="rgba(250,204,21,0.18)" stroke="#facc15" strokeWidth={1.2} />
      <path d="M62 22 L104 22" stroke="#10b981" strokeWidth={1.4} strokeDasharray="3 2" />
      <rect x="104" y="12" width="36" height="20" rx="4" fill="rgba(16,185,129,0.16)" stroke="#10b981" strokeWidth={1.2} />
      <circle cx="172" cy="22" r="8" fill="rgba(56,189,248,0.18)" stroke="#38bdf8" strokeWidth={1.2} />
    </svg>
  );
}
