"use client";

import { useRef, useState } from "react";

interface Channel {
  id: string;
  name: string;
  short: string;
  spend: number;
  /** Saturation ceiling: maximum modelled revenue contribution ($k). */
  maxRev: number;
  /** Spend ($k) at which roughly 63% of the ceiling is reached. */
  halfSat: number;
  color: string;
  bar: string;
  custom?: boolean;
}

const ORGANIC_BASELINE = 85;
const MAX_CHANNELS = 8;

const DEFAULT_CHANNELS: Channel[] = [
  { id: "tv", name: "Television", short: "TV", spend: 30, maxRev: 120, halfSat: 38, color: "#fbbf24", bar: "bg-amber-400" },
  { id: "digital", name: "Digital Display & Video", short: "Digital", spend: 24, maxRev: 100, halfSat: 30, color: "#38bdf8", bar: "bg-sky-400" },
  { id: "search", name: "Paid Search", short: "Search", spend: 18, maxRev: 86, halfSat: 22, color: "#34d399", bar: "bg-emerald-400" },
  { id: "social", name: "Social Media", short: "Social", spend: 14, maxRev: 54, halfSat: 26, color: "#e879f9", bar: "bg-fuchsia-400" },
  { id: "print", name: "Print", short: "Print", spend: 8, maxRev: 30, halfSat: 18, color: "#fb7185", bar: "bg-rose-400" },
  { id: "other", name: "Other Channels", short: "Other", spend: 6, maxRev: 24, halfSat: 16, color: "#818cf8", bar: "bg-indigo-400" },
];

const CUSTOM_PRESETS = [
  { color: "#2dd4bf", bar: "bg-teal-400" },
  { color: "#c084fc", bar: "bg-purple-400" },
  { color: "#facc15", bar: "bg-yellow-400" },
  { color: "#fb923c", bar: "bg-orange-400" },
];

const CAMPAIGN_NAMES: Record<string, string> = {
  tv: "Brand Films — Prime Time",
  digital: "Always-On Programmatic",
  search: "High-Intent Capture",
  social: "Creator & Community Series",
  print: "Trade Publication Spreads",
  other: "Partnership Activations",
};

/** Diminishing-returns saturation curve (synthetic illustrative formula). */
function channelRevenue(c: Pick<Channel, "maxRev" | "halfSat">, spend: number): number {
  return c.maxRev * (1 - Math.exp(-spend / c.halfSat));
}

function computeTotals(channels: Channel[]) {
  const totalSpend = channels.reduce((sum, c) => sum + c.spend, 0);
  const mediaRev = channels.reduce((sum, c) => sum + channelRevenue(c, c.spend), 0);
  const totalRev = ORGANIC_BASELINE + mediaRev;
  const roi = totalSpend > 0 ? ((totalRev - totalSpend) / totalSpend) * 100 : 0;
  return { totalSpend, mediaRev, totalRev, roi };
}

/**
 * Reallocates the current total budget in $0.5k steps toward whichever
 * channel offers the highest marginal revenue at each step.
 */
function optimiseAllocation(channels: Channel[], totalBudget: number): Channel[] {
  const spends = channels.map(() => 0);
  let remaining = totalBudget;
  const step = 0.5;
  let guard = 0;
  while (remaining >= step - 1e-9 && guard < 5000) {
    guard += 1;
    let bestIdx = 0;
    let bestMarginal = -1;
    for (let i = 0; i < channels.length; i += 1) {
      const c = channels[i];
      const marginal = (c.maxRev / c.halfSat) * Math.exp(-spends[i] / c.halfSat);
      if (marginal > bestMarginal) {
        bestMarginal = marginal;
        bestIdx = i;
      }
    }
    spends[bestIdx] += step;
    remaining -= step;
  }
  return channels.map((c, i) => ({ ...c, spend: Math.round(spends[i] * 10) / 10 }));
}

function fmtK(n: number): string {
  return `$${Number.isInteger(n) ? n.toFixed(0) : n.toFixed(1)}k`;
}

interface Scenario {
  beforeSpends: Record<string, number>;
  beforeRev: number;
  beforeRoi: number;
  afterRev: number;
  afterRoi: number;
}

export function MmmDemo() {
  const [channels, setChannels] = useState<Channel[]>(DEFAULT_CHANNELS);
  const [scenario, setScenario] = useState<Scenario | null>(null);
  const [newName, setNewName] = useState("");
  const [addError, setAddError] = useState("");
  const customCountRef = useRef(0);

  const totals = computeTotals(channels);
  const maxSpend = Math.max(...channels.map((c) => c.spend), 1);
  const maxRev = Math.max(...channels.map((c) => channelRevenue(c, c.spend)), 1);

  const updateSpend = (id: string, spend: number) => {
    setChannels((prev) => prev.map((c) => (c.id === id ? { ...c, spend } : c)));
    setScenario(null);
  };

  const handleOptimise = () => {
    const beforeTotals = computeTotals(channels);
    const optimised = optimiseAllocation(channels, beforeTotals.totalSpend);
    const afterTotals = computeTotals(optimised);
    const beforeSpends: Record<string, number> = {};
    channels.forEach((c) => {
      beforeSpends[c.id] = c.spend;
    });
    setScenario({
      beforeSpends,
      beforeRev: beforeTotals.totalRev,
      beforeRoi: beforeTotals.roi,
      afterRev: afterTotals.totalRev,
      afterRoi: afterTotals.roi,
    });
    setChannels(optimised);
  };

  const handleReset = () => {
    setChannels(DEFAULT_CHANNELS);
    setScenario(null);
    setAddError("");
  };

  const handleAddChannel = () => {
    const name = newName.trim();
    if (!name) {
      setAddError("Enter a channel name first.");
      return;
    }
    if (channels.length >= MAX_CHANNELS) {
      setAddError(`Channel limit reached (${MAX_CHANNELS}). Remove a custom channel first.`);
      return;
    }
    if (channels.some((c) => c.name.toLowerCase() === name.toLowerCase())) {
      setAddError("That channel already exists.");
      return;
    }
    customCountRef.current += 1;
    const n = customCountRef.current;
    const preset = CUSTOM_PRESETS[(n - 1) % CUSTOM_PRESETS.length];
    const custom: Channel = {
      id: `custom-${n}`,
      name,
      short: name.length > 14 ? `${name.slice(0, 13)}…` : name,
      spend: 10,
      maxRev: 56,
      halfSat: 24,
      color: preset.color,
      bar: preset.bar,
      custom: true,
    };
    setChannels((prev) => [...prev, custom]);
    setScenario(null);
    setNewName("");
    setAddError("");
  };

  const handleRemoveChannel = (id: string) => {
    setChannels((prev) => prev.filter((c) => c.id !== id));
    setScenario(null);
  };

  return (
    <div data-demo="mmm">
      <div className="iiot-panel p-3.5 mb-4 flex flex-wrap items-start justify-between gap-3">
        <div className="max-w-2xl">
          <span className="text-[10px] font-mono-tech uppercase tracking-wider text-amber-300">
            Illustrative Marketing Mix Modelling, Budget Allocation &amp; ROI Simulator
          </span>
          <p className="text-xs text-slate-300 mt-0.5 leading-relaxed">
            Adjust channel budgets or add custom channels to explore diminishing-returns response
            curves, then run a marginal-ROI optimisation scenario for the same total budget.
          </p>
          <p className="text-[10px] font-mono-tech text-amber-300/80 mt-1 tracking-wide">
            SYNTHETIC DATA — ILLUSTRATIVE FORMULAS — NOT A CLIENT FORECAST OR VALIDATED ECONOMETRIC MODEL
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            id="mmm-optimize-btn"
            onClick={handleOptimise}
            className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-200 border border-emerald-400/40 cursor-pointer"
          >
            Optimise Allocation (Same Budget)
          </button>
          <button
            type="button"
            id="mmm-reset-btn"
            onClick={handleReset}
            className="px-3 py-1.5 rounded-lg text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 cursor-pointer"
          >
            Reset
          </button>
        </div>
      </div>

      {/* Overview KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-4">
        <div className="iiot-kpi p-3.5">
          <div className="text-[10px] uppercase text-slate-400">Total Marketing Spend</div>
          <div className="text-2xl font-mono-tech font-semibold text-white mt-1">
            {fmtK(totals.totalSpend)}
          </div>
          <div className="text-[10px] text-slate-500 mt-0.5">Across {channels.length} channels</div>
        </div>
        <div className="iiot-kpi p-3.5">
          <div className="text-[10px] uppercase text-slate-400">Revenue Contribution</div>
          <div className="text-2xl font-mono-tech font-semibold text-sky-300 mt-1">
            {fmtK(totals.totalRev)}
          </div>
          <div className="text-[10px] text-slate-500 mt-0.5">
            Media {fmtK(totals.mediaRev)} + organic {fmtK(ORGANIC_BASELINE)}
          </div>
        </div>
        <div className="iiot-kpi p-3.5">
          <div className="text-[10px] uppercase text-slate-400">Net Blended ROI</div>
          <div className="text-2xl font-mono-tech font-semibold text-emerald-300 mt-1">
            {totals.roi.toFixed(1)}%
          </div>
          <div className="text-[10px] text-slate-500 mt-0.5">(Revenue − Spend) ÷ Spend</div>
        </div>
        <div className="iiot-kpi p-3.5">
          <div className="text-[10px] uppercase text-slate-400">Revenue per $1 Spend</div>
          <div className="text-2xl font-mono-tech font-semibold text-amber-300 mt-1">
            {totals.totalSpend > 0 ? `$${(totals.totalRev / totals.totalSpend).toFixed(2)}` : "—"}
          </div>
          <div className="text-[10px] text-slate-500 mt-0.5">Illustrative efficiency ratio</div>
        </div>
      </div>

      {/* Budget distribution bar */}
      <div className="iiot-panel p-4 mb-4">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-200">
            Spend Distribution
          </h3>
          <span className="text-[10px] font-mono-tech text-slate-400">
            Total {fmtK(totals.totalSpend)}
          </span>
        </div>
        <div className="w-full h-3 rounded-full bg-slate-800 overflow-hidden flex">
          {channels.map((c) => (
            <div
              key={c.id}
              className="h-full transition-all duration-300"
              style={{
                width: `${totals.totalSpend > 0 ? (c.spend / totals.totalSpend) * 100 : 0}%`,
                background: c.color,
              }}
              title={`${c.name}: ${fmtK(c.spend)} (${totals.totalSpend > 0 ? ((c.spend / totals.totalSpend) * 100).toFixed(1) : "0"}%)`}
            ></div>
          ))}
        </div>
        <div className="flex flex-wrap gap-x-3 gap-y-1 mt-2">
          {channels.map((c) => (
            <span key={c.id} className="inline-flex items-center gap-1.5 text-[10px] text-slate-300">
              <span className="w-2 h-2 rounded-full" style={{ background: c.color }}></span>
              {c.short}{" "}
              <span className="font-mono-tech text-slate-400">
                {totals.totalSpend > 0 ? ((c.spend / totals.totalSpend) * 100).toFixed(0) : "0"}%
              </span>
            </span>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Channel budget controls */}
        <div className="iiot-panel p-4 lg:col-span-6 space-y-3">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-200">
            Channel Budget Controls (Illustrative $k)
          </h3>
          {channels.map((c) => {
            const chRev = channelRevenue(c, c.spend);
            const chRoi = c.spend > 0 ? ((chRev - c.spend) / c.spend) * 100 : 0;
            return (
              <div key={c.id}>
                <div className="flex flex-wrap justify-between items-center gap-x-2 text-xs mb-1">
                  <span className="text-slate-200 inline-flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full" style={{ background: c.color }}></span>
                    {c.name}
                    {c.custom ? (
                      <button
                        type="button"
                        onClick={() => handleRemoveChannel(c.id)}
                        className="ml-1 text-[10px] text-slate-500 hover:text-rose-300 cursor-pointer"
                        aria-label={`Remove custom channel ${c.name}`}
                      >
                        ✕ remove
                      </button>
                    ) : null}
                  </span>
                  <span className="font-mono-tech text-slate-300">
                    {fmtK(c.spend)} →{" "}
                    <span className="text-emerald-300">{fmtK(chRev)} rev</span>{" "}
                    <span className={chRoi >= 0 ? "text-emerald-300" : "text-rose-300"}>
                      ({chRoi.toFixed(0)}% ROI)
                    </span>
                  </span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="80"
                  step="0.5"
                  value={c.spend}
                  data-mmm-slider={c.id}
                  aria-label={`${c.name} budget in thousands of dollars`}
                  onChange={(e) => updateSpend(c.id, parseFloat(e.target.value))}
                  className="w-full accent-sky-400 cursor-pointer"
                />
              </div>
            );
          })}

          <div className="pt-2 border-t border-slate-800">
            <div className="text-[10px] uppercase tracking-wider text-slate-400 mb-1.5">
              Add configurable channel (max {MAX_CHANNELS})
            </div>
            <div className="flex flex-wrap gap-1.5">
              <input
                type="text"
                id="mmm-new-channel-input"
                value={newName}
                onChange={(e) => {
                  setNewName(e.target.value);
                  if (addError) setAddError("");
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    handleAddChannel();
                  }
                }}
                maxLength={28}
                placeholder="e.g., Influencer, Radio, OOH"
                aria-label="New channel name"
                className="flex-1 min-w-[150px] bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-sky-400"
              />
              <button
                type="button"
                id="mmm-add-channel-btn"
                onClick={handleAddChannel}
                disabled={channels.length >= MAX_CHANNELS}
                className="px-3 py-1.5 rounded-lg text-xs font-medium bg-sky-500/15 hover:bg-sky-500/25 text-sky-200 border border-sky-400/35 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
              >
                + Add Channel
              </button>
            </div>
            {addError ? (
              <p className="text-[11px] text-rose-300 mt-1.5" role="alert">
                {addError}
              </p>
            ) : null}
          </div>
        </div>

        {/* Contribution & ROI comparison */}
        <div className="iiot-panel p-4 lg:col-span-6 space-y-3">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-200">
            Contribution by Channel &amp; ROI Comparison
          </h3>
          {channels.map((c) => {
            const chRev = channelRevenue(c, c.spend);
            const chRoi = c.spend > 0 ? ((chRev - c.spend) / c.spend) * 100 : 0;
            const barW = Math.min(100, (chRev / maxRev) * 100);
            const spendW = Math.min(100, (c.spend / maxSpend) * 100);
            return (
              <div key={c.id}>
                <div className="flex justify-between text-[11px] mb-1 gap-2">
                  <span className="text-slate-300 truncate">{c.name}</span>
                  <span className="font-mono-tech text-slate-200 shrink-0">
                    {fmtK(chRev)} rev · {chRoi.toFixed(0)}% ROI
                  </span>
                </div>
                <div className="space-y-1">
                  <div className="w-full h-2.5 rounded-full bg-slate-800 overflow-hidden" title="Revenue contribution">
                    <div
                      className="h-full rounded-full transition-all duration-300"
                      style={{ width: `${barW.toFixed(1)}%`, background: c.color }}
                    ></div>
                  </div>
                  <div className="w-full h-1 rounded-full bg-slate-800/70 overflow-hidden" title="Spend relative to largest channel">
                    <div
                      className="h-full rounded-full bg-slate-500/80 transition-all duration-300"
                      style={{ width: `${spendW.toFixed(1)}%` }}
                    ></div>
                  </div>
                </div>
              </div>
            );
          })}
          <div className="text-[10px] text-slate-500 flex items-center gap-3 pt-1">
            <span className="inline-flex items-center gap-1">
              <span className="w-3 h-1.5 rounded-full" style={{ background: "#38bdf8" }}></span> Revenue contribution
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="w-3 h-1 rounded-full bg-slate-500"></span> Relative spend
            </span>
          </div>
        </div>
      </div>

      {/* Optimisation scenario: before vs after */}
      {scenario ? (
        <div className="iiot-panel p-4 mt-4" data-mmm-scenario>
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-emerald-300">
              Optimisation Scenario — Before vs After (Same Total Budget)
            </h3>
            <div className="flex flex-wrap items-center gap-3 text-[11px] font-mono-tech">
              <span className="text-slate-300">
                Revenue {fmtK(scenario.beforeRev)} →{" "}
                <span className="text-emerald-300">{fmtK(scenario.afterRev)}</span>
              </span>
              <span className="text-slate-300">
                ROI {scenario.beforeRoi.toFixed(1)}% →{" "}
                <span className="text-emerald-300">{scenario.afterRoi.toFixed(1)}%</span>
              </span>
              <span className="text-emerald-300">
                Δ Rev {scenario.afterRev - scenario.beforeRev >= 0 ? "+" : ""}
                {(scenario.afterRev - scenario.beforeRev).toFixed(1)}k
              </span>
            </div>
          </div>
          <div className="space-y-2.5">
            {channels.map((c) => {
              const before = scenario.beforeSpends[c.id] ?? c.spend;
              const after = c.spend;
              const scaleMax = Math.max(before, after, 1);
              const delta = after - before;
              return (
                <div key={c.id} className="grid grid-cols-1 sm:grid-cols-[140px_1fr_110px] gap-1.5 sm:gap-3 items-center">
                  <span className="text-[11px] text-slate-300 truncate">{c.name}</span>
                  <div className="space-y-1">
                    <div className="flex items-center gap-1.5">
                      <span className="text-[9px] font-mono-tech text-slate-500 w-10 shrink-0">BEFORE</span>
                      <div className="flex-1 h-2 rounded-full bg-slate-800 overflow-hidden">
                        <div className="h-full rounded-full bg-slate-500" style={{ width: `${(before / scaleMax) * 100}%` }}></div>
                      </div>
                      <span className="text-[10px] font-mono-tech text-slate-400 w-12 text-right shrink-0">
                        {fmtK(before)}
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <span className="text-[9px] font-mono-tech text-emerald-400/80 w-10 shrink-0">AFTER</span>
                      <div className="flex-1 h-2 rounded-full bg-slate-800 overflow-hidden">
                        <div className="h-full rounded-full bg-emerald-400" style={{ width: `${(after / scaleMax) * 100}%` }}></div>
                      </div>
                      <span className="text-[10px] font-mono-tech text-emerald-300 w-12 text-right shrink-0">
                        {fmtK(after)}
                      </span>
                    </div>
                  </div>
                  <span
                    className={`text-[10px] font-mono-tech text-right ${
                      delta > 0 ? "text-emerald-300" : delta < 0 ? "text-rose-300" : "text-slate-500"
                    }`}
                  >
                    {delta > 0 ? "+" : ""}
                    {delta.toFixed(1)}k
                  </span>
                </div>
              );
            })}
          </div>
          <p className="text-[10px] text-slate-400 mt-3 leading-relaxed">
            The optimiser shifts budget away from channels where marginal return has flattened toward
            channels with higher marginal response, holding total spend constant. Moving sliders
            clears this scenario so you can compare again.
          </p>
        </div>
      ) : null}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 mt-4">
        {/* Campaign performance */}
        <div className="iiot-panel p-4 lg:col-span-7">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-200 mb-2.5">
            Illustrative Campaign Performance
          </h3>
          <div className="overflow-x-auto custom-scroll">
            <table className="w-full text-left text-[11px]">
              <thead>
                <tr className="text-slate-500 uppercase text-[9px] tracking-wider font-mono-tech">
                  <th className="pb-1.5 pr-2 font-medium">Campaign (Synthetic)</th>
                  <th className="pb-1.5 pr-2 font-medium">Spend</th>
                  <th className="pb-1.5 pr-2 font-medium">Attributed Rev</th>
                  <th className="pb-1.5 pr-2 font-medium">ROI</th>
                  <th className="pb-1.5 font-medium">Action</th>
                </tr>
              </thead>
              <tbody>
                {channels.map((c) => {
                  const spend = c.spend * 0.6;
                  const rev = channelRevenue(c, c.spend) * 0.6;
                  const roi = spend > 0 ? ((rev - spend) / spend) * 100 : 0;
                  const action = roi >= 120 ? "Scale" : roi >= 50 ? "Maintain" : "Review";
                  const actionCls =
                    action === "Scale"
                      ? "text-emerald-300 bg-emerald-500/10 border-emerald-400/25"
                      : action === "Maintain"
                        ? "text-sky-300 bg-sky-500/10 border-sky-400/25"
                        : "text-amber-300 bg-amber-500/10 border-amber-400/25";
                  return (
                    <tr key={c.id} className="border-t border-slate-800/80">
                      <td className="py-1.5 pr-2 text-slate-200">
                        {CAMPAIGN_NAMES[c.id] ?? `${c.name} — Focused Campaign`}
                      </td>
                      <td className="py-1.5 pr-2 font-mono-tech text-slate-300">{fmtK(spend)}</td>
                      <td className="py-1.5 pr-2 font-mono-tech text-slate-300">{fmtK(rev)}</td>
                      <td className="py-1.5 pr-2 font-mono-tech text-slate-200">{roi.toFixed(0)}%</td>
                      <td className="py-1.5">
                        <span className={`text-[9px] font-mono-tech px-1.5 py-0.5 rounded border ${actionCls}`}>
                          {action}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <p className="text-[10px] text-slate-500 mt-2">
            Illustrative primary campaign per channel, shown at 60% of channel spend and response.
          </p>
        </div>

        {/* Assumptions */}
        <div className="iiot-panel p-4 lg:col-span-5">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-amber-300 mb-2">
            Analytical Assumptions
          </h3>
          <ul className="space-y-1.5 text-[11px] text-slate-300 leading-relaxed list-disc pl-4">
            <li>Synthetic data and transparent illustrative formulas only — not a real client forecast or validated econometric model.</li>
            <li>
              Channel response follows a diminishing-returns saturation curve:{" "}
              <span className="font-mono-tech text-sky-300">Revenue = Max × (1 − e^(−Spend ÷ Half-saturation))</span>.
            </li>
            <li>Organic baseline revenue ({fmtK(ORGANIC_BASELINE)}) is independent of media spend.</li>
            <li>No adstock carry-over, seasonality, cross-channel synergy or market-share effects are modelled.</li>
            <li>
              The optimisation scenario reallocates the current total budget in $0.5k steps to the
              channel with the highest marginal revenue until the budget is exhausted.
            </li>
            <li>Values are in illustrative $ thousands; ROI here means blended net return on spend.</li>
          </ul>
          <p className="mt-3 pt-2.5 border-t border-slate-800 text-[10px] text-slate-400 leading-relaxed">
            Use this playground to explore allocation logic and assumption sensitivity — real
            engagements require validated data, econometric diagnostics and business review.
          </p>
        </div>
      </div>
    </div>
  );
}
