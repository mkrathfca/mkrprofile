"use client";

import { useMemo, useState } from "react";

interface Criterion {
  id: string;
  label: string;
  hint: string;
  defaultWeight: number;
}

interface Option {
  id: string;
  name: string;
  summary: string;
  scores: Record<string, number>;
}

const CRITERIA: Criterion[] = [
  { id: "impact", label: "Operational Impact", hint: "Expected improvement in efficiency or reliability", defaultWeight: 30 },
  { id: "cost", label: "Cost Efficiency", hint: "Affordability and payback profile (higher = better)", defaultWeight: 20 },
  { id: "feasibility", label: "Implementation Feasibility", hint: "Complexity, skills and disruption", defaultWeight: 20 },
  { id: "speed", label: "Time to Value", hint: "How quickly benefits can be realised", defaultWeight: 15 },
  { id: "risk", label: "Risk & Compliance Fit", hint: "Lower technical, safety and regulatory risk (higher = better)", defaultWeight: 15 },
];

const OPTIONS: Option[] = [
  {
    id: "compressed-air",
    name: "Compressed-Air Leak Programme",
    summary: "Instrument key compressor lines, detect leaks and optimise header pressure.",
    scores: { impact: 72, cost: 88, feasibility: 82, speed: 90, risk: 84 },
  },
  {
    id: "solar-storage",
    name: "Rooftop Solar + Storage",
    summary: "Behind-the-meter generation with battery support for peak demand reduction.",
    scores: { impact: 84, cost: 52, feasibility: 64, speed: 42, risk: 76 },
  },
  {
    id: "waste-heat",
    name: "Waste-Heat Recovery",
    summary: "Recover thermal energy from compressors and process exhaust for pre-heating.",
    scores: { impact: 78, cost: 60, feasibility: 58, speed: 50, risk: 70 },
  },
  {
    id: "predictive-maintenance",
    name: "Condition Monitoring Rollout",
    summary: "Sensor retrofit and rule-based condition monitoring across critical rotating assets.",
    scores: { impact: 80, cost: 70, feasibility: 74, speed: 68, risk: 78 },
  },
];

const PRESETS: { id: string; label: string; weights: Record<string, number> }[] = [
  { id: "balanced", label: "Balanced", weights: { impact: 30, cost: 20, feasibility: 20, speed: 15, risk: 15 } },
  { id: "impact", label: "Impact-first", weights: { impact: 45, cost: 12, feasibility: 15, speed: 10, risk: 18 } },
  { id: "cost", label: "Cost-constrained", weights: { impact: 22, cost: 38, feasibility: 20, speed: 10, risk: 10 } },
  { id: "speed", label: "Speed-first", weights: { impact: 22, cost: 18, feasibility: 20, speed: 32, risk: 8 } },
];

export function DecisionSupportDemo() {
  const [weights, setWeights] = useState<Record<string, number>>(() =>
    Object.fromEntries(CRITERIA.map((c) => [c.id, c.defaultWeight])),
  );
  const [activePreset, setActivePreset] = useState<string>("balanced");

  const ranked = useMemo(() => {
    const totalWeight = CRITERIA.reduce((sum, c) => sum + weights[c.id], 0) || 1;
    return OPTIONS.map((opt) => {
      const weighted = CRITERIA.reduce((sum, c) => sum + opt.scores[c.id] * (weights[c.id] / totalWeight), 0);
      const breakdown = CRITERIA.map((c) => ({
        id: c.id,
        label: c.label,
        raw: opt.scores[c.id],
        weight: weights[c.id],
        contribution: opt.scores[c.id] * (weights[c.id] / totalWeight),
      }));
      return { ...opt, weighted, breakdown };
    }).sort((a, b) => b.weighted - a.weighted);
  }, [weights]);

  const best = ranked[0];
  const runnerUp = ranked[1];
  const gap = best.weighted - runnerUp.weighted;
  const totalWeight = CRITERIA.reduce((sum, c) => sum + weights[c.id], 0);

  const applyPreset = (id: string) => {
    const preset = PRESETS.find((p) => p.id === id);
    if (!preset) return;
    setWeights({ ...preset.weights });
    setActivePreset(id);
  };

  return (
    <div data-demo="decision-support">
      <div className="iiot-panel p-3.5 mb-4">
        <span className="text-[10px] font-mono-tech uppercase tracking-wider text-amber-300">
          Interactive Decision Support — Illustrative Multi-Criteria Scoring
        </span>
        <p className="text-xs text-slate-300 mt-0.5 leading-relaxed">
          Compare sample plant-efficiency initiatives against weighted criteria. Adjust criterion weights to
          explore sensitivity; rankings and rationale update immediately.
        </p>
        <p className="text-[10px] font-mono-tech text-amber-300/80 tracking-wide mt-1">
          SAMPLE OPTIONS, SCORES &amp; WEIGHTS — ILLUSTRATIVE ONLY — NOT A REAL INVESTMENT RECOMMENDATION
        </p>
      </div>

      {/* Weight presets + sliders */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 mb-4">
        <div className="iiot-panel p-4 lg:col-span-5">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-200">
              Criteria Weights
            </h3>
            <div className="flex flex-wrap gap-1">
              {PRESETS.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  data-ds-preset={p.id}
                  aria-pressed={activePreset === p.id}
                  onClick={() => applyPreset(p.id)}
                  className={`px-2 py-0.5 rounded text-[10px] font-medium border cursor-pointer transition ${
                    activePreset === p.id
                      ? "bg-sky-500/20 border-sky-400/50 text-sky-200"
                      : "bg-slate-900 border-slate-700 text-slate-400 hover:text-slate-200"
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>
          <div className="space-y-3">
            {CRITERIA.map((c) => (
              <div key={c.id}>
                <div className="flex justify-between items-baseline text-xs mb-0.5 gap-2">
                  <label htmlFor={`ds-weight-${c.id}`} className="text-slate-200 font-medium">
                    {c.label}
                    <span className="block text-[10px] text-slate-500 font-normal">{c.hint}</span>
                  </label>
                  <span className="font-mono-tech text-sky-300 shrink-0">
                    {totalWeight > 0 ? Math.round((weights[c.id] / totalWeight) * 100) : 0}%
                  </span>
                </div>
                <input
                  id={`ds-weight-${c.id}`}
                  type="range"
                  min="0"
                  max="50"
                  step="1"
                  value={weights[c.id]}
                  data-ds-weight={c.id}
                  onChange={(e) => {
                    const value = parseInt(e.target.value, 10);
                    setWeights((prev) => ({ ...prev, [c.id]: value }));
                    setActivePreset("");
                  }}
                  className="w-full accent-sky-400 cursor-pointer"
                  aria-label={`${c.label} weight`}
                />
              </div>
            ))}
          </div>
          {totalWeight === 0 ? (
            <p className="text-[11px] text-rose-300 mt-2" role="alert">
              All weights are zero — increase at least one criterion weight to calculate scores.
            </p>
          ) : null}
        </div>

        {/* Ranked options */}
        <div className="iiot-panel p-4 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-200">
              Ranked Options (Weighted Score out of 100)
            </h3>
            <span className="text-[10px] font-mono-tech text-slate-400">Total weight {totalWeight}</span>
          </div>
          <div className="space-y-3">
            {ranked.map((opt, idx) => {
              const isTop = idx === 0 && totalWeight > 0;
              return (
                <div
                  key={opt.id}
                  className={`rounded-xl border p-3 transition ${
                    isTop ? "border-emerald-400/40 bg-emerald-500/[0.06]" : "border-slate-800 bg-slate-900/60"
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="text-[10px] font-mono-tech text-slate-500">#{idx + 1}</span>
                        <h4 className="text-xs sm:text-[13px] font-semibold text-white">{opt.name}</h4>
                        {isTop ? (
                          <span className="text-[9px] font-mono-tech px-1.5 py-0.5 rounded bg-emerald-500/15 border border-emerald-400/30 text-emerald-300">
                            TOP RANKED
                          </span>
                        ) : null}
                      </div>
                      <p className="text-[11px] text-slate-400 mt-0.5">{opt.summary}</p>
                    </div>
                    <div className="text-right shrink-0">
                      <div className={`text-xl font-mono-tech font-semibold ${isTop ? "text-emerald-300" : "text-slate-200"}`}>
                        {opt.weighted.toFixed(1)}
                      </div>
                      <div className="text-[9px] font-mono-tech text-slate-500">WEIGHTED</div>
                    </div>
                  </div>
                  <div className="w-full h-2 rounded-full bg-slate-800 overflow-hidden mt-2">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${isTop ? "bg-emerald-400" : "bg-sky-400/80"}`}
                      style={{ width: `${Math.max(0, Math.min(100, opt.weighted)).toFixed(1)}%` }}
                    ></div>
                  </div>
                  <details className="mt-2 group">
                    <summary className="text-[10px] font-mono-tech text-slate-400 hover:text-slate-200 cursor-pointer select-none">
                      Score breakdown
                    </summary>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-1 mt-2">
                      {opt.breakdown.map((b) => (
                        <div key={b.id} className="flex items-center justify-between gap-2 text-[10px]">
                          <span className="text-slate-400 truncate">{b.label}</span>
                          <span className="font-mono-tech text-slate-300 shrink-0">
                            {b.raw} × {b.weight} → {b.contribution.toFixed(1)}
                          </span>
                        </div>
                      ))}
                    </div>
                  </details>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Recommendation rationale */}
      <div className="iiot-panel p-4" data-ds-rationale>
        <div className="text-[10px] font-mono-tech uppercase tracking-wider text-emerald-300 mb-1.5">
          Decision Rationale (Explainable Summary)
        </div>
        {totalWeight === 0 ? (
          <p className="text-xs text-slate-300">Assign non-zero weights to generate a recommendation.</p>
        ) : (
          <>
            <p className="text-xs sm:text-[13px] text-slate-200 leading-relaxed">
              <span className="font-semibold text-white">{best.name}</span> ranks first with a weighted
              score of <span className="font-mono-tech text-emerald-300">{best.weighted.toFixed(1)}</span>,
              ahead of <span className="text-white">{runnerUp.name}</span> by{" "}
              <span className="font-mono-tech">{gap.toFixed(1)}</span> points.
            </p>
            <ul className="mt-2 space-y-1 text-[11px] text-slate-300 leading-relaxed list-disc pl-4">
              <li>
                Strongest contributions:{" "}
                {[...best.breakdown]
                  .sort((a, b) => b.contribution - a.contribution)
                  .slice(0, 2)
                  .map((b) => `${b.label} (${b.contribution.toFixed(1)} pts)`)
                  .join(", ")}
                .
              </li>
              <li>
                {gap < 3
                  ? "The top two options are close — the ranking is sensitive to small changes in weights. Review the criteria with stakeholders before deciding."
                  : "The leading option maintains a clear margin under the current weights; test alternative presets to check sensitivity."}
              </li>
              <li>
                Recommendation logic: weighted score = Σ (option score × normalised criterion weight).
                Scores and weights are illustrative sample inputs.
              </li>
            </ul>
          </>
        )}
      </div>
    </div>
  );
}
