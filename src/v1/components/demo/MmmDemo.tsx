"use client";

import { useState } from "react";

type ChannelKey = "digital" | "search" | "broadcast" | "field";

interface Spend {
  digital: number;
  search: number;
  broadcast: number;
  field: number;
}

interface ChannelMeta {
  key: ChannelKey;
  name: string;
  color: string;
}

const CHANNEL_META: ChannelMeta[] = [
  { key: "digital", name: "Digital & Social Media", color: "bg-sky-400" },
  { key: "search", name: "Paid Search & Intent", color: "bg-emerald-400" },
  { key: "broadcast", name: "Broadcast & Brand", color: "bg-amber-400" },
  { key: "field", name: "Events & Field Activation", color: "bg-indigo-400" },
];

const DEFAULT_SPEND: Spend = { digital: 45, search: 35, broadcast: 30, field: 20 };
const OPTIMIZED_SPEND: Spend = { digital: 42, search: 38, broadcast: 28, field: 22 };

/** Diminishing-returns saturation curves (synthetic illustrative model). */
function computeMmm(spend: Spend) {
  const revDigital = 132 * (1 - Math.exp(-spend.digital / 38));
  const revSearch = 114 * (1 - Math.exp(-spend.search / 30));
  const revBroadcast = 96 * (1 - Math.exp(-spend.broadcast / 42));
  const revField = 68 * (1 - Math.exp(-spend.field / 26));
  const baseOrganic = 85;
  const totalSpend = spend.digital + spend.search + spend.broadcast + spend.field;
  const totalRev = baseOrganic + revDigital + revSearch + revBroadcast + revField;
  const roi = totalSpend > 0 ? ((totalRev - totalSpend) / totalSpend) * 100 : 0;

  const revByKey: Record<ChannelKey, number> = {
    digital: revDigital,
    search: revSearch,
    broadcast: revBroadcast,
    field: revField,
  };

  return {
    totalSpend,
    totalRev,
    roi,
    channels: CHANNEL_META.map((meta) => ({
      ...meta,
      spend: spend[meta.key],
      rev: revByKey[meta.key],
    })),
  };
}

export function MmmDemo() {
  const [spend, setSpend] = useState<Spend>(DEFAULT_SPEND);
  const m = computeMmm(spend);

  return (
    <>
      <div className="iiot-panel p-3.5 mb-4 flex flex-wrap items-center justify-between gap-2">
        <div>
          <span className="text-[10px] font-mono-tech uppercase tracking-wider text-amber-300">
            Illustrative Marketing Mix Modelling &amp; ROI Simulator
          </span>
          <p className="text-xs text-slate-300 mt-0.5">
            Adjust channel budget sliders to simulate saturation response curves and net ROI (synthetic
            data).
          </p>
        </div>
        <button
          type="button"
          id="mmm-optimize-btn"
          onClick={() => setSpend(OPTIMIZED_SPEND)}
          className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-200 border border-emerald-400/40 cursor-pointer"
        >
          Auto-Balance Marginal ROI
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-4">
        <div className="iiot-kpi p-3.5">
          <div className="text-[10px] uppercase text-slate-400">Allocated Media Spend</div>
          <div className="text-2xl font-mono-tech font-semibold text-white mt-1">
            ${m.totalSpend.toFixed(0)}k
          </div>
        </div>
        <div className="iiot-kpi p-3.5">
          <div className="text-[10px] uppercase text-slate-400">Modeled Revenue Contribution</div>
          <div className="text-2xl font-mono-tech font-semibold text-sky-300 mt-1">
            ${m.totalRev.toFixed(1)}k
          </div>
        </div>
        <div className="iiot-kpi p-3.5">
          <div className="text-[10px] uppercase text-slate-400">Net Blended ROI</div>
          <div className="text-2xl font-mono-tech font-semibold text-emerald-300 mt-1">
            {m.roi.toFixed(1)}%
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="iiot-panel p-4 lg:col-span-6 space-y-3">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-200">
            Channel Budget Allocation ($k)
          </h3>
          {m.channels.map((c) => (
            <div key={c.key}>
              <div className="flex justify-between text-xs mb-1">
                <span className="text-slate-200">{c.name}</span>
                <span className="font-mono-tech text-sky-300">
                  ${c.spend}k → <span className="text-emerald-300">${c.rev.toFixed(1)}k rev</span>
                </span>
              </div>
              <input
                type="range"
                min="5"
                max="90"
                value={c.spend}
                data-mmm-slider={c.key}
                aria-label={`${c.name} budget`}
                onChange={(e) => {
                  const value = parseInt(e.target.value, 10);
                  setSpend((prev) => ({ ...prev, [c.key]: value }));
                }}
                className="w-full accent-sky-400 cursor-pointer"
              />
            </div>
          ))}
        </div>

        <div className="iiot-panel p-4 lg:col-span-6 flex flex-col justify-between">
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-200 mb-3">
              Channel Contribution Breakdown
            </h3>
            <div className="space-y-3">
              {m.channels.map((c) => {
                const chRoi = c.spend > 0 ? ((c.rev - c.spend) / c.spend) * 100 : 0;
                const barW = Math.min(100, (c.rev / 135) * 100);
                return (
                  <div key={c.key}>
                    <div className="flex justify-between text-[11px] mb-1">
                      <span className="text-slate-300">{c.name}</span>
                      <span className="font-mono-tech text-slate-200">
                        Channel ROI: {chRoi.toFixed(0)}%
                      </span>
                    </div>
                    <div className="w-full h-2.5 rounded-full bg-slate-800 overflow-hidden">
                      <div
                        className={`h-full ${c.color}`}
                        style={{ width: `${barW.toFixed(1)}%` }}
                      ></div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
          <div className="mt-4 pt-3 border-t border-slate-800 text-[11px] text-slate-300">
            <span className="text-amber-300 font-semibold">Agentic Recommendation (Simulated):</span>{" "}
            Shifting marginal spend away from saturated channels toward higher-elasticity segments improves
            net contribution efficiency.
          </div>
        </div>
      </div>
    </>
  );
}
