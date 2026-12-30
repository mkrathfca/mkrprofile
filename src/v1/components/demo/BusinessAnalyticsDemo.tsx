"use client";

import { useMemo, useState } from "react";
import { StatusBadge } from "./ui";

type MetricKey = "revenue" | "margin" | "orders";

interface Segment {
  id: string;
  name: string;
  color: string;
  quarters: [number, number, number, number];
  targets: [number, number, number, number];
  marginPct: number;
  orders: [number, number, number, number];
}

const QUARTERS = ["Q1", "Q2", "Q3", "Q4"] as const;

const SEGMENTS: Segment[] = [
  {
    id: "manufacturing",
    name: "Manufacturing",
    color: "#38bdf8",
    quarters: [12.4, 13.1, 13.8, 14.6],
    targets: [12.8, 13.3, 14.0, 14.8],
    marginPct: 34,
    orders: [420, 438, 452, 471],
  },
  {
    id: "logistics",
    name: "Logistics",
    color: "#34d399",
    quarters: [8.6, 8.9, 9.4, 9.9],
    targets: [8.5, 9.0, 9.3, 9.8],
    marginPct: 28,
    orders: [310, 322, 338, 351],
  },
  {
    id: "retail",
    name: "Retail",
    color: "#fbbf24",
    quarters: [6.8, 7.1, 7.6, 8.4],
    targets: [7.2, 7.4, 7.8, 8.2],
    marginPct: 22,
    orders: [540, 565, 590, 612],
  },
  {
    id: "services",
    name: "Services",
    color: "#e879f9",
    quarters: [4.2, 4.5, 4.8, 5.1],
    targets: [4.3, 4.5, 4.7, 5.0],
    marginPct: 41,
    orders: [180, 190, 198, 210],
  },
];

function sum(arr: number[]): number {
  return arr.reduce((a, b) => a + b, 0);
}

function fmtM(n: number): string {
  return `$${n.toFixed(1)}M`;
}

function fmtK(n: number): string {
  return `$${(n * 1000).toFixed(0)}k`;
}

const METRIC_LABEL: Record<MetricKey, string> = {
  revenue: "Revenue ($M)",
  margin: "Gross Margin ($M)",
  orders: "Orders",
};

export function BusinessAnalyticsDemo() {
  const [segmentId, setSegmentId] = useState<string>("ALL");
  const [metric, setMetric] = useState<MetricKey>("revenue");

  const selected = useMemo(
    () => (segmentId === "ALL" ? SEGMENTS : SEGMENTS.filter((s) => s.id === segmentId)),
    [segmentId],
  );

  const perQuarter = useMemo(() => {
    return QUARTERS.map((_, qi) => {
      const rev = sum(selected.map((s) => s.quarters[qi]));
      const target = sum(selected.map((s) => s.targets[qi]));
      const margin = sum(selected.map((s) => (s.quarters[qi] * s.marginPct) / 100));
      const targetMargin = sum(selected.map((s) => (s.targets[qi] * s.marginPct) / 100));
      const orders = sum(selected.map((s) => s.orders[qi]));
      return { label: QUARTERS[qi], actual: rev, target, margin, targetMargin, orders };
    });
  }, [selected]);

  const totals = useMemo(() => {
    const rev = sum(SEGMENTS.filter((s) => selected.includes(s)).flatMap((s) => s.quarters));
    const target = sum(selected.flatMap((s) => s.targets));
    const margin = sum(selected.map((s) => (sum(s.quarters) * s.marginPct) / 100));
    const targetMargin = sum(selected.map((s) => (sum(s.targets) * s.marginPct) / 100));
    const orders = sum(selected.flatMap((s) => s.orders));
    const variance = target > 0 ? ((rev - target) / target) * 100 : 0;
    return { rev, target, margin, targetMargin, orders, variance, marginPct: rev > 0 ? (margin / rev) * 100 : 0 };
  }, [selected]);

  // Chart series for the selected metric (actual vs target).
  const series = perQuarter.map((q) => {
    if (metric === "revenue") return { label: q.label, actual: q.actual, target: q.target, unit: "M" };
    if (metric === "margin") return { label: q.label, actual: q.margin, target: q.targetMargin, unit: "M" };
    return {
      label: q.label,
      actual: q.orders,
      target: Math.round(q.orders * 0.96),
      unit: "",
    };
  });
  const maxVal = Math.max(...series.flatMap((s) => [s.actual, s.target]), 1);

  const statusFor = (variance: number): string =>
    variance >= -1 ? "normal" : variance >= -5 ? "warning" : "critical";

  return (
    <div data-demo="business-analytics">
      <div className="iiot-panel p-3.5 mb-4">
        <span className="text-[10px] font-mono-tech uppercase tracking-wider text-amber-300">
          Illustrative Business Performance Analytics
        </span>
        <p className="text-xs text-slate-300 mt-0.5 leading-relaxed">
          Synthetic multi-segment performance dashboard showing a consistent KPI layer, actual-versus-target
          trends and segment drill-down. Filter by segment or switch the trend metric.
        </p>
        <p className="text-[10px] font-mono-tech text-amber-300/80 tracking-wide mt-1">
          SIMULATED BUSINESS DATA — ILLUSTRATIVE ONLY — NOT REAL COMPANY PERFORMANCE
        </p>
      </div>

      {/* Controls */}
      <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter by business segment">
          <button
            type="button"
            data-ba-segment="ALL"
            onClick={() => setSegmentId("ALL")}
            aria-pressed={segmentId === "ALL"}
            className={`px-2.5 py-1 rounded-lg text-[11px] font-medium border cursor-pointer transition ${
              segmentId === "ALL"
                ? "bg-sky-500/20 border-sky-400/50 text-sky-200"
                : "bg-slate-900 border-slate-700 text-slate-400 hover:text-slate-200"
            }`}
          >
            All Segments
          </button>
          {SEGMENTS.map((s) => (
            <button
              key={s.id}
              type="button"
              data-ba-segment={s.id}
              onClick={() => setSegmentId(s.id)}
              aria-pressed={segmentId === s.id}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-medium border cursor-pointer transition ${
                segmentId === s.id
                  ? "bg-sky-500/20 border-sky-400/50 text-sky-200"
                  : "bg-slate-900 border-slate-700 text-slate-400 hover:text-slate-200"
              }`}
            >
              <span className="w-1.5 h-1.5 rounded-full" style={{ background: s.color }}></span>
              {s.name}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-1.5">
          <label htmlFor="ba-metric-select" className="text-[10px] font-mono-tech text-slate-400">
            TREND:
          </label>
          <select
            id="ba-metric-select"
            data-ba-metric
            value={metric}
            onChange={(e) => setMetric(e.target.value as MetricKey)}
            className="bg-slate-900 border border-slate-700 rounded px-2 py-1 text-[11px] font-mono-tech text-slate-200"
          >
            <option value="revenue">Revenue ($M)</option>
            <option value="margin">Gross Margin ($M)</option>
            <option value="orders">Orders</option>
          </select>
        </div>
      </div>

      {/* KPI row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-4">
        <div className="iiot-kpi p-3.5">
          <div className="text-[10px] uppercase text-slate-400">Total Revenue</div>
          <div className="text-2xl font-mono-tech font-semibold text-white mt-1">{fmtM(totals.rev)}</div>
          <div className="text-[10px] text-slate-500 mt-0.5">Target {fmtM(totals.target)}</div>
        </div>
        <div className="iiot-kpi p-3.5">
          <div className="text-[10px] uppercase text-slate-400">Variance vs Target</div>
          <div
            className={`text-2xl font-mono-tech font-semibold mt-1 ${
              totals.variance >= -1 ? "text-emerald-300" : totals.variance >= -5 ? "text-amber-300" : "text-rose-300"
            }`}
          >
            {totals.variance >= 0 ? "+" : ""}
            {totals.variance.toFixed(1)}%
          </div>
          <div className="text-[10px] text-slate-500 mt-0.5">{fmtM(totals.rev - totals.target)} vs target</div>
        </div>
        <div className="iiot-kpi p-3.5">
          <div className="text-[10px] uppercase text-slate-400">Gross Margin</div>
          <div className="text-2xl font-mono-tech font-semibold text-sky-300 mt-1">{fmtM(totals.margin)}</div>
          <div className="text-[10px] text-slate-500 mt-0.5">{totals.marginPct.toFixed(1)}% blended margin</div>
        </div>
        <div className="iiot-kpi p-3.5">
          <div className="text-[10px] uppercase text-slate-400">Orders</div>
          <div className="text-2xl font-mono-tech font-semibold text-amber-300 mt-1">
            {totals.orders.toLocaleString("en-US")}
          </div>
          <div className="text-[10px] text-slate-500 mt-0.5">
            Avg {totals.orders > 0 ? fmtK(totals.rev / totals.orders) : "—"} revenue / order
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Trend chart */}
        <div className="iiot-panel p-4 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-200">
              Quarterly Trend — Actual vs Target ({METRIC_LABEL[metric]})
            </h3>
            <div className="flex items-center gap-3 text-[10px] text-slate-400">
              <span className="inline-flex items-center gap-1">
                <span className="w-2.5 h-2.5 rounded-sm bg-sky-400"></span> Actual
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="w-2.5 h-0.5 bg-amber-300 inline-block"></span> Target
              </span>
            </div>
          </div>
          <svg viewBox="0 0 560 210" className="w-full h-auto" role="img" aria-label={`Quarterly trend chart for ${METRIC_LABEL[metric]} actual versus target`}>
            {[0, 0.25, 0.5, 0.75, 1].map((f) => (
              <g key={f}>
                <line x1="46" x2="550" y1={170 - f * 140} y2={170 - f * 140} stroke="#1e293b" strokeWidth="0.8" />
                <text x="40" y={173 - f * 140} textAnchor="end" fontSize="8" fill="#64748b" fontFamily="monospace">
                  {metric === "orders" ? Math.round(maxVal * f) : (maxVal * f).toFixed(0)}
                </text>
              </g>
            ))}
            {series.map((s, i) => {
              const groupX = 78 + i * 120;
              const barW = 34;
              const actualH = (s.actual / maxVal) * 140;
              const targetY = 170 - (s.target / maxVal) * 140;
              return (
                <g key={s.label}>
                  <rect
                    x={groupX}
                    y={170 - actualH}
                    width={barW}
                    height={Math.max(actualH, 1)}
                    rx="4"
                    fill={metric === "orders" ? "#fbbf24" : metric === "margin" ? "#a78bfa" : "#38bdf8"}
                    opacity="0.85"
                  />
                  <line x1={groupX - 6} x2={groupX + barW + 6} y1={targetY} y2={targetY} stroke="#fcd34d" strokeWidth="2" strokeDasharray="4 3" />
                  <text x={groupX + barW / 2} y={186} textAnchor="middle" fontSize="10" fill="#cbd5e1">
                    {s.label}
                  </text>
                  <text
                    x={groupX + barW / 2}
                    y={170 - actualH - 6}
                    textAnchor="middle"
                    fontSize="8.5"
                    fill="#e2e8f0"
                    fontFamily="monospace"
                  >
                    {s.unit === "M" ? `$${s.actual.toFixed(1)}M` : s.actual}
                  </text>
                </g>
              );
            })}
            <line x1="46" x2="550" y1="170" y2="170" stroke="#334155" strokeWidth="1" />
          </svg>
        </div>

        {/* Segment breakdown / drill-down table */}
        <div className="iiot-panel p-4 lg:col-span-5">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-200 mb-2.5">
            Segment Performance Drill-Down
          </h3>
          <div className="overflow-x-auto custom-scroll">
            <table className="w-full text-left text-[11px]">
              <thead>
                <tr className="text-slate-500 uppercase text-[9px] tracking-wider font-mono-tech">
                  <th className="pb-1.5 pr-2 font-medium">Segment</th>
                  <th className="pb-1.5 pr-2 font-medium">Revenue</th>
                  <th className="pb-1.5 pr-2 font-medium">Var.</th>
                  <th className="pb-1.5 pr-2 font-medium">Margin</th>
                  <th className="pb-1.5 font-medium">Status</th>
                </tr>
              </thead>
              <tbody>
                {SEGMENTS.map((s) => {
                  const rev = sum(s.quarters);
                  const target = sum(s.targets);
                  const variance = target > 0 ? ((rev - target) / target) * 100 : 0;
                  const status = statusFor(variance);
                  const isSelected = segmentId === s.id;
                  return (
                    <tr
                      key={s.id}
                      className={`border-t border-slate-800/80 cursor-pointer transition ${
                        isSelected ? "bg-sky-500/10" : "hover:bg-slate-800/40"
                      }`}
                      onClick={() => setSegmentId(isSelected ? "ALL" : s.id)}
                    >
                      <td className="py-2 pr-2">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setSegmentId(isSelected ? "ALL" : s.id);
                          }}
                          className="inline-flex items-center gap-1.5 text-slate-200 hover:text-white cursor-pointer"
                          aria-pressed={isSelected}
                        >
                          <span className="w-2 h-2 rounded-full" style={{ background: s.color }}></span>
                          {s.name}
                        </button>
                      </td>
                      <td className="py-2 pr-2 font-mono-tech text-slate-300">{fmtM(rev)}</td>
                      <td
                        className={`py-2 pr-2 font-mono-tech ${
                          variance >= -1 ? "text-emerald-300" : variance >= -5 ? "text-amber-300" : "text-rose-300"
                        }`}
                      >
                        {variance >= 0 ? "+" : ""}
                        {variance.toFixed(1)}%
                      </td>
                      <td className="py-2 pr-2 font-mono-tech text-slate-300">{s.marginPct}%</td>
                      <td className="py-2">
                        <StatusBadge
                          status={status}
                          label={status === "normal" ? "ON TRACK" : status === "warning" ? "WATCH" : "BELOW"}
                        />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <p className="text-[10px] text-slate-500 mt-2.5 leading-relaxed">
            Click a segment row to filter every KPI and the trend chart. Target variance thresholds are
            illustrative (on track ≥ −1%, watch ≥ −5%, below &lt; −5%).
          </p>
        </div>
      </div>
    </div>
  );
}
