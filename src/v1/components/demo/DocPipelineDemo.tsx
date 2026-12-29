"use client";

import { useState } from "react";

interface PipelineStage {
  id: number;
  name: string;
  detail: string;
}

const STAGES: PipelineStage[] = [
  {
    id: 0,
    name: "1. Document Upload",
    detail:
      "Ingested multi-page technical specification & equipment calibration PDF (Sample_Asset_Spec.pdf).",
  },
  {
    id: 1,
    name: "2. Layout & Extraction",
    detail: "Detected 3 structured tables, 14 key-value parameter blocks, and 2 schematic callout regions.",
  },
  {
    id: 2,
    name: "3. OCR & Normalization",
    detail:
      "Mistral OCR / LlamaParse pipeline normalized units (bar, °C, kW, RPM) and resolved multi-column headers.",
  },
  {
    id: 3,
    name: "4. Structured JSON Data",
    detail: "Mapped extracted fields into validated Pydantic / JSON schema ready for enterprise database ingestion.",
  },
  {
    id: 4,
    name: "5. Validation & RAG Index",
    detail:
      "Cross-checked numeric bounds, flagged 0 schema errors, and indexed chunks into vector repository.",
  },
];

const STRUCTURED_JSON = `{
  "document_id": "DOC-2026-SP104A",
  "asset_code": "SP-104A",
  "operating_envelope": {
    "pressure_bar": { "min": 3.4, "max": 4.8 },
    "max_temperature_c": 68.0,
    "barrier_fluid": "ISO VG 32"
  },
  "validation_status": "PASSED",
  "vector_indexed": true
}`;

export function DocPipelineDemo() {
  const [activeStage, setActiveStage] = useState(3);
  const stage = STAGES[activeStage];

  return (
    <>
      <div className="iiot-panel p-3.5 mb-4 flex flex-wrap items-center justify-between gap-2">
        <div>
          <span className="text-[10px] font-mono-tech uppercase tracking-wider text-amber-300">
            Conceptual Document Intelligence Pipeline (Preloaded Sample)
          </span>
          <p className="text-xs text-slate-300 mt-0.5">
            Click any stage below to inspect how unstructured engineering documents become structured
            enterprise data.
          </p>
        </div>
        <button
          type="button"
          id="doc-advance-btn"
          onClick={() => setActiveStage((prev) => (prev + 1) % STAGES.length)}
          className="px-3 py-1.5 rounded-lg text-xs font-medium bg-sky-500/20 text-sky-200 border border-sky-400/40 cursor-pointer"
        >
          Advance Pipeline Stage →
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-5 gap-2 mb-4">
        {STAGES.map((s) => (
          <button
            key={s.id}
            type="button"
            data-doc-stage={s.id}
            onClick={() => setActiveStage(s.id)}
            className={`p-3 rounded-xl text-left cursor-pointer transition border ${
              activeStage === s.id
                ? "bg-sky-500/20 border-sky-400/50 text-white"
                : "bg-slate-900/80 border-slate-800 text-slate-400 hover:text-white"
            }`}
          >
            <div
              className={`text-[10px] font-mono-tech uppercase ${
                activeStage === s.id ? "text-sky-300" : "text-slate-500"
              }`}
            >
              Stage 0{s.id + 1}
            </div>
            <div className="text-xs font-semibold mt-0.5">{s.name.replace(/^\d+\.\s*/, "")}</div>
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="iiot-panel p-4">
          <div className="text-[10px] font-mono-tech uppercase tracking-wider text-slate-400 mb-2">
            Active Stage Diagnostics
          </div>
          <h3 className="text-sm font-semibold text-white">{stage.name}</h3>
          <p className="text-xs text-slate-300 mt-1.5 leading-relaxed">{stage.detail}</p>
          <div className="mt-4 p-3 rounded-lg bg-slate-950 border border-slate-800 font-mono-tech text-[11px] text-slate-300 space-y-1">
            <div className="text-slate-500">{"// Sample Unstructured Source Snippet"}</div>
            <div>ASSET_TAG: SP-104A | BARRIER_FLUID: ISO_VG_32</div>
            <div>NOMINAL_PRESSURE: 3.4 - 4.8 bar | MAX_TEMP: 68.0 C</div>
            <div>MAINTENANCE_INTERVAL: 4,000 Operating Hours</div>
          </div>
        </div>

        <div className="iiot-panel p-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[10px] font-mono-tech uppercase tracking-wider text-emerald-300">
              Validated Structured JSON Output
            </span>
            <span className="text-[10px] font-mono-tech text-slate-400">Schema v2.1</span>
          </div>
          <pre className="p-3 rounded-lg bg-slate-950 border border-slate-800 font-mono-tech text-[11px] text-emerald-200 overflow-x-auto leading-relaxed">
            {STRUCTURED_JSON}
          </pre>
        </div>
      </div>
    </>
  );
}
