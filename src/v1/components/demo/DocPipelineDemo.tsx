"use client";

import { useState } from "react";
import { StatusBadge } from "./ui";

interface ValidationCheck {
  label: string;
  status: "pass" | "warn";
  detail: string;
}

interface SampleDoc {
  id: string;
  shortName: string;
  fileName: string;
  kind: string;
  pages: number;
  docId: string;
  ocrConfidence: number;
  sourceSnippet: string[];
  fields: { label: string; value: string }[];
  table: { headers: string[]; rows: string[][] };
  ocrNotes: string[];
  validation: ValidationCheck[];
  json: string;
}

interface PipelineStage {
  id: number;
  name: string;
  detail: string;
}

const STAGES: PipelineStage[] = [
  { id: 0, name: "Document", detail: "Fictional sample document loaded into an isolated parser sandbox. No real file is uploaded or stored." },
  { id: 1, name: "Extraction", detail: "Layout analysis locates key-value blocks, parameter tables and signature regions in reading order." },
  { id: 2, name: "OCR", detail: "Illustrative OCR converts scanned text, restores symbols and normalizes units and multi-column headers." },
  { id: 3, name: "Structured Data", detail: "Extracted fields and table rows are mapped into a typed schema." },
  { id: 4, name: "Validation", detail: "Required fields, numeric bounds and cross-field consistency checks flag pass / warning results." },
  { id: 5, name: "Output", detail: "Validated structured JSON package is ready for downstream ingestion (simulated)." },
];

const SAMPLES: SampleDoc[] = [
  {
    id: "seal-pot",
    shortName: "Seal-pot spec",
    fileName: "SealPot_Spec_SP104A.pdf",
    kind: "Engineering specification",
    pages: 6,
    docId: "DOC-2026-SP104A",
    ocrConfidence: 97.8,
    sourceSnippet: [
      "DOCUMENT: SEAL POT SPECIFICATION | REV: C",
      "ASSET TAG: SP-104A | LINE: L-02",
      "BARRIER FLUID: ISO VG 32",
      "NOMINAL PRESSURE: 3.4 - 4.8 bar",
      "MAX TEMPERATURE: 68.0 degC",
      "MAINTENANCE INTERVAL: 4,000 operating hours",
    ],
    fields: [
      { label: "Asset Tag", value: "SP-104A" },
      { label: "Document Rev", value: "C" },
      { label: "Barrier Fluid", value: "ISO VG 32" },
      { label: "Operating Pressure", value: "3.4 – 4.8 bar" },
      { label: "Max Temperature", value: "68.0 °C" },
      { label: "Maintenance Interval", value: "4,000 h" },
    ],
    table: {
      headers: ["Parameter", "Min", "Max", "Unit"],
      rows: [
        ["Barrier pressure", "3.4", "4.8", "bar"],
        ["Fluid temperature", "42.0", "68.0", "°C"],
        ["Fluid level", "55", "85", "%"],
      ],
    },
    ocrNotes: [
      "Normalized 'degC' → '°C' and 'bar g' → 'bar'.",
      "Merged two-column header row found on page 3.",
      "Reading order verified across 6 pages.",
    ],
    validation: [
      { label: "Schema & required fields", status: "pass", detail: "6 of 6 required fields present." },
      { label: "Numeric bounds", status: "pass", detail: "3.4 ≤ 4.8 bar and 42.0 ≤ 68.0 °C ranges are consistent." },
      { label: "Unit normalization", status: "pass", detail: "Pressure, temperature and time units normalized." },
    ],
    json: `{
  "document_id": "DOC-2026-SP104A",
  "document_type": "engineering_specification",
  "asset_tag": "SP-104A",
  "revision": "C",
  "operating_envelope": {
    "barrier_fluid": "ISO VG 32",
    "pressure_bar": { "min": 3.4, "max": 4.8 },
    "temperature_c": { "min": 42.0, "max": 68.0 },
    "level_pct": { "min": 55, "max": 85 }
  },
  "maintenance_interval_hours": 4000,
  "validation_status": "passed",
  "warnings": []
}`,
  },
  {
    id: "transformer",
    shortName: "Transformer test report",
    fileName: "Transformer_Test_TR02.pdf",
    kind: "Electrical test report",
    pages: 4,
    docId: "DOC-2026-TR02",
    ocrConfidence: 95.6,
    sourceSnippet: [
      "FACTORY ACCEPTANCE TEST REPORT | UNIT: TR-02 | 1.6 MVA",
      "WINDING RESISTANCE (LV): 0.421 ohm",
      "INSULATION RESISTANCE @ 60s: 1,250 MOhm",
      "TURNS RATIO ERROR: +0.18 %",
      "OIL TEMP RISE: 41.2 K (LIMIT 50 K)",
      "TEST DATE: 2026-11-08 | ENGINEER: R. SEN (SAMPLE)",
    ],
    fields: [
      { label: "Unit ID", value: "TR-02" },
      { label: "Rated Power", value: "1.6 MVA" },
      { label: "Winding Resistance (LV)", value: "0.421 Ω" },
      { label: "Insulation Resistance", value: "1,250 MΩ @ 60 s" },
      { label: "Turns Ratio Error", value: "+0.18 %" },
      { label: "Oil Temp Rise", value: "41.2 K" },
      { label: "Test Date", value: "2026-11-08" },
      { label: "Witness Engineer", value: "R. Sen" },
    ],
    table: {
      headers: ["Test", "Measured", "Limit", "Result"],
      rows: [
        ["Winding resistance (LV)", "0.421 Ω", "0.50 Ω max", "Pass"],
        ["Insulation resistance", "1,250 MΩ", "≥ 500 MΩ", "Pass"],
        ["Turns ratio error", "+0.18 %", "±0.50 %", "Pass"],
        ["Oil temp rise", "41.2 K", "50 K max", "Pass"],
      ],
    },
    ocrNotes: [
      "Restored 'Ω' from OCR symbol 'Q' in resistance rows.",
      "Mapped scan checkbox marks to Pass / Fail values.",
      "Mean simulated OCR confidence 95.6%.",
    ],
    validation: [
      { label: "Required test fields", status: "pass", detail: "8 of 8 fields extracted with witness signature block." },
      { label: "Limit comparison", status: "pass", detail: "4 of 4 measurements within acceptance limits." },
      { label: "Witness initials", status: "warn", detail: "Low-confidence handwritten region (0.71) — human countersign recommended." },
    ],
    json: `{
  "document_id": "DOC-2026-TR02",
  "document_type": "transformer_test_report",
  "unit_id": "TR-02",
  "rated_power_mva": 1.6,
  "test_date": "2026-11-08",
  "measurements": {
    "winding_resistance_lv_ohm": 0.421,
    "insulation_resistance_mohm": 1250,
    "turns_ratio_error_pct": 0.18,
    "oil_temp_rise_k": 41.2
  },
  "limits": {
    "winding_resistance_lv_ohm_max": 0.5,
    "insulation_resistance_mohm_min": 500,
    "turns_ratio_error_pct_tolerance": 0.5,
    "oil_temp_rise_k_max": 50
  },
  "test_result": "pass",
  "validation_status": "passed_with_warnings",
  "warnings": ["Handwritten witness initials require human verification (simulated OCR confidence 0.71)."]
}`,
  },
  {
    id: "work-order",
    shortName: "Maintenance work order",
    fileName: "WorkOrder_MWO-2291.pdf",
    kind: "CMMS work order scan",
    pages: 2,
    docId: "DOC-2026-MWO2291",
    ocrConfidence: 94.2,
    sourceSnippet: [
      "WORK ORDER: MWO-2291 | PRIORITY: HIGH",
      "ASSET: PUMP-04 (CENTRIFUGAL) | LOCATION: PUMP HOUSE B",
      "ISSUE: MECHANICAL SEAL LEAK / VIBRATION 6.8 mm/s",
      "PARTS: SEAL KIT SK-220 (QTY 1), GASKET G-45 (QTY 2)",
      "LABOUR: 4.0 HOURS (MECHANICAL FITTER)",
      "TARGET COMPLETION: 2026-12-30 | STATUS: OPEN",
    ],
    fields: [
      { label: "Work Order", value: "MWO-2291" },
      { label: "Priority", value: "High" },
      { label: "Asset", value: "PUMP-04 (centrifugal pump)" },
      { label: "Location", value: "Pump House B" },
      { label: "Reported Issue", value: "Mechanical seal leak; vibration 6.8 mm/s" },
      { label: "Parts Required", value: "Seal kit SK-220 ×1; gasket G-45 ×2" },
      { label: "Estimated Labour", value: "4.0 h (mechanical fitter)" },
      { label: "Target Completion", value: "2026-12-30" },
      { label: "Status", value: "Open" },
    ],
    table: {
      headers: ["Part / Task", "Code", "Qty / Hours", "Note"],
      rows: [
        ["Mechanical seal kit", "SK-220", "1", "Replace"],
        ["Gasket", "G-45", "2", "Replace"],
        ["Mechanical fitter labour", "LAB-MF", "4.0 h", "Estimated"],
      ],
    },
    ocrNotes: [
      "Decoded circled priority mark as 'HIGH'.",
      "Split the parts list into structured line items.",
      "Mean simulated OCR confidence 94.2%.",
    ],
    validation: [
      { label: "Required work-order fields", status: "pass", detail: "9 of 9 fields present (asset, location, parts, labour)." },
      { label: "Parts & labour sanity", status: "pass", detail: "Stores catalogue SKU pattern matched for SK-220 and G-45." },
      { label: "Target completion date", status: "warn", detail: "2026-12-30 falls inside the shutdown window — confirm planner availability." },
    ],
    json: `{
  "document_id": "DOC-2026-MWO2291",
  "document_type": "maintenance_work_order",
  "work_order_id": "MWO-2291",
  "priority": "high",
  "asset": {
    "tag": "PUMP-04",
    "type": "centrifugal_pump",
    "location": "Pump House B"
  },
  "reported_issue": {
    "summary": "Mechanical seal leak",
    "vibration_mm_s": 6.8
  },
  "parts": [
    { "code": "SK-220", "description": "Mechanical seal kit", "qty": 1 },
    { "code": "G-45", "description": "Gasket", "qty": 2 }
  ],
  "estimated_labour_hours": 4.0,
  "target_completion": "2026-12-30",
  "status": "open",
  "validation_status": "passed_with_warnings",
  "warnings": ["Target completion falls within the shutdown window — confirm planner availability."]
}`,
  },
];

function StageWorkspace({ sample, stage }: { sample: SampleDoc; stage: number }) {
  const warnings = sample.validation.filter((v) => v.status === "warn");
  const passed = sample.validation.length - warnings.length;

  if (stage === 0) {
    return (
      <div className="space-y-3">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {[
            { label: "File", value: sample.fileName },
            { label: "Type", value: sample.kind },
            { label: "Pages", value: `${sample.pages} pages` },
            { label: "Document ID", value: sample.docId },
          ].map((m) => (
            <div key={m.label} className="rounded-lg bg-slate-900/80 border border-slate-800 p-2.5">
              <div className="text-[9px] uppercase tracking-wider text-slate-500">{m.label}</div>
              <div className="text-[11px] font-mono-tech text-slate-200 mt-0.5 break-all">{m.value}</div>
            </div>
          ))}
        </div>
        <p className="text-xs text-slate-300 leading-relaxed">
          Sample document opened in read-only sandbox. {sample.pages} pages queued for layout extraction —
          this is fictional preloaded content, not a live upload.
        </p>
        <div className="p-3 rounded-lg bg-slate-950 border border-slate-800 font-mono-tech text-[11px] text-slate-300 overflow-x-auto">
          <div className="text-slate-500 mb-1">{"// Raw source text (pre-extraction sample)"}</div>
          {sample.sourceSnippet.map((line, i) => (
            <div key={i} className="whitespace-pre leading-relaxed">
              <span className="text-slate-600 mr-2 select-none">{String(i + 1).padStart(2, "0")}</span>
              {line}
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (stage === 1) {
    const cells = sample.fields.length + (sample.table.headers.length - 1) * sample.table.rows.length;
    return (
      <div className="space-y-3">
        <p className="text-xs text-slate-300 leading-relaxed">
          Layout analysis detected <span className="text-sky-300 font-mono-tech">{sample.fields.length} key-value fields</span>,{" "}
          <span className="text-sky-300 font-mono-tech">1 parameter table</span> ({sample.table.rows.length} rows ×{" "}
          {sample.table.headers.length} columns) and {sample.pages} page region(s) in reading order.
        </p>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
          {sample.fields.map((f) => (
            <div key={f.label} className="rounded-lg bg-slate-900/80 border border-slate-800 px-2.5 py-2">
              <div className="text-[9px] uppercase tracking-wider text-slate-500">Field region</div>
              <div className="text-[11px] text-amber-200 mt-0.5">{f.label}</div>
            </div>
          ))}
        </div>
        <div className="rounded-lg bg-slate-950/70 border border-slate-800 p-2.5 text-[11px] font-mono-tech text-slate-400">
          Table region: <span className="text-emerald-300">{sample.table.headers.join(" | ")}</span> · {cells} values
          mapped to extraction cells (simulated).
        </div>
      </div>
    );
  }

  if (stage === 2) {
    return (
      <div className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[10px] uppercase tracking-wider text-slate-400">Simulated OCR Confidence</span>
          <span className="text-[11px] font-mono-tech text-emerald-300">{sample.ocrConfidence.toFixed(1)}%</span>
        </div>
        <div className="w-full h-2 rounded-full bg-slate-800 overflow-hidden">
          <div className="h-full bg-emerald-400" style={{ width: `${sample.ocrConfidence}%` }} />
        </div>
        <div className="p-3 rounded-lg bg-slate-950 border border-slate-800 font-mono-tech text-[11px] text-slate-200 overflow-x-auto">
          <div className="text-slate-500 mb-1">{"// OCR output (simulated engine)"}</div>
          {sample.sourceSnippet.map((line, i) => (
            <div key={i} className="whitespace-pre leading-relaxed">
              {line}
            </div>
          ))}
        </div>
        <ul className="space-y-1 text-[11px] text-slate-300">
          {sample.ocrNotes.map((n) => (
            <li key={n} className="flex gap-1.5">
              <span className="text-sky-400">•</span>
              <span>{n}</span>
            </li>
          ))}
        </ul>
      </div>
    );
  }

  if (stage === 3) {
    return (
      <div className="space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {sample.fields.map((f) => (
            <div key={f.label} className="rounded-lg bg-slate-900/80 border border-slate-800 px-2.5 py-2">
              <div className="text-[9px] uppercase tracking-wider text-slate-500">{f.label}</div>
              <div className="text-[11px] font-mono-tech text-white mt-0.5 break-words">{f.value}</div>
            </div>
          ))}
        </div>
        <div className="overflow-x-auto rounded-lg border border-slate-800">
          <table className="w-full text-left text-[11px]">
            <thead className="bg-slate-900/90 text-[10px] uppercase tracking-wider text-slate-400">
              <tr>
                {sample.table.headers.map((h) => (
                  <th key={h} className="px-2.5 py-2 font-medium whitespace-nowrap">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80 bg-slate-950/50 font-mono-tech text-slate-200">
              {sample.table.rows.map((row) => (
                <tr key={row.join("|")}>
                  {row.map((cell, ci) => (
                    <td key={ci} className="px-2.5 py-2 whitespace-nowrap">
                      {cell}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  if (stage === 4) {
    return (
      <div className="space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <StatusBadge
            status={warnings.length > 0 ? "warning" : "normal"}
            label={warnings.length > 0 ? "PASSED WITH WARNINGS" : "ALL CHECKS PASSED"}
          />
          <span className="text-[11px] font-mono-tech text-slate-400">
            {passed} passed · {warnings.length} warning(s) · 0 errors
          </span>
        </div>
        <div className="space-y-2">
          {sample.validation.map((v) => (
            <div key={v.label} className="rounded-lg bg-slate-900/80 border border-slate-800 p-2.5">
              <div className="flex flex-wrap items-center justify-between gap-1.5">
                <span className="text-xs font-medium text-slate-100">{v.label}</span>
                <StatusBadge status={v.status === "pass" ? "normal" : "warning"} label={v.status === "pass" ? "PASS" : "WARNING"} />
              </div>
              <p className="text-[11px] text-slate-400 mt-1 leading-relaxed">{v.detail}</p>
            </div>
          ))}
        </div>
        <p className="text-[11px] text-slate-500">
          Validation rules are illustrative and deterministic for this fictional sample.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
        {[
          { label: "Output schema", value: "Document Extraction Schema v2.1" },
          { label: "Target store", value: "asset_documents (simulated)" },
          { label: "Validation status", value: warnings.length > 0 ? "passed_with_warnings" : "passed" },
          { label: "Ready for ingestion", value: warnings.length > 0 ? "Yes — with reviewer note" : "Yes" },
        ].map((m) => (
          <div key={m.label} className="rounded-lg bg-slate-900/80 border border-slate-800 px-2.5 py-2">
            <div className="text-[9px] uppercase tracking-wider text-slate-500">{m.label}</div>
            <div className="text-[11px] font-mono-tech text-slate-200 mt-0.5 break-words">{m.value}</div>
          </div>
        ))}
      </div>
      {warnings.length > 0 ? (
        <div className="rounded-lg bg-amber-500/10 border border-amber-400/30 p-2.5">
          <div className="text-[10px] font-mono-tech uppercase tracking-wider text-amber-300 mb-1">
            Reviewer Warnings ({warnings.length})
          </div>
          <ul className="space-y-1 text-[11px] text-amber-100">
            {warnings.map((w) => (
              <li key={w.label}>
                ▲ {w.label}: {w.detail}
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <div className="rounded-lg bg-emerald-500/10 border border-emerald-400/25 p-2.5 text-[11px] text-emerald-200">
          ✓ No warnings — structured JSON is ready for the downstream document store (simulated).
        </div>
      )}
      <p className="text-[11px] text-slate-400 leading-relaxed">
        The JSON panel on the right updates for this sample and is the hand-off contract between extraction and
        ingestion. Reviewers should confirm any warning before publishing.
      </p>
    </div>
  );
}

export function DocPipelineDemo() {
  const [activeStage, setActiveStage] = useState(5);
  const [sampleId, setSampleId] = useState(SAMPLES[0].id);
  const sample = SAMPLES.find((s) => s.id === sampleId) ?? SAMPLES[0];
  const stage = STAGES[activeStage] ?? STAGES[0];
  const warnings = sample.validation.filter((v) => v.status === "warn");

  return (
    <>
      <div className="iiot-panel p-3.5 mb-4 flex flex-wrap items-center justify-between gap-2">
        <div>
          <span className="text-[10px] font-mono-tech uppercase tracking-wider text-amber-300">
            Conceptual Document Intelligence Pipeline (Preloaded Fictional Samples)
          </span>
          <p className="text-xs text-slate-300 mt-0.5">
            Simulated OCR and extraction — not connected to a real OCR engine, parser or database. Pick a
            sample and step through how unstructured documents become structured JSON.
          </p>
        </div>
        <button
          type="button"
          id="doc-advance-btn"
          onClick={() => setActiveStage((prev) => (prev + 1) % STAGES.length)}
          className="px-3 py-1.5 rounded-lg text-xs font-medium bg-sky-500/20 text-sky-200 border border-sky-400/40 hover:bg-sky-500/30 cursor-pointer"
        >
          Advance Pipeline Stage →
        </button>
      </div>

      {/* Sample selector */}
      <div className="iiot-panel p-3.5 mb-4">
        <div className="text-[10px] uppercase tracking-wider text-slate-400 mb-1.5">
          Sample Document (Fictional)
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
          {SAMPLES.map((s) => {
            const active = sampleId === s.id;
            const sWarn = s.validation.some((v) => v.status === "warn");
            return (
              <button
                key={s.id}
                type="button"
                data-doc-sample={s.id}
                aria-pressed={active}
                onClick={() => setSampleId(s.id)}
                className={`p-2.5 rounded-xl text-left cursor-pointer transition border ${
                  active
                    ? "bg-sky-500/20 border-sky-400/50 text-white"
                    : "bg-slate-900/80 border-slate-800 text-slate-300 hover:border-slate-700"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold">{s.shortName}</span>
                  <span className={`text-[9px] font-mono-tech uppercase ${sWarn ? "text-amber-300" : "text-emerald-300"}`}>
                    {sWarn ? "warning" : "pass"}
                  </span>
                </div>
                <div className="text-[10px] font-mono-tech text-slate-400 mt-0.5 truncate">{s.fileName}</div>
                <div className="text-[10px] text-slate-500 mt-0.5">
                  {s.kind} · {s.pages} pp
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Stage stepper */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2 mb-4">
        {STAGES.map((s) => {
          const active = activeStage === s.id;
          const done = s.id < activeStage;
          return (
            <button
              key={s.id}
              type="button"
              data-doc-stage={s.id}
              aria-current={active ? "step" : undefined}
              onClick={() => setActiveStage(s.id)}
              className={`p-2.5 rounded-xl text-left cursor-pointer transition border ${
                active
                  ? "bg-sky-500/20 border-sky-400/50 text-white"
                  : done
                    ? "bg-emerald-500/[0.07] border-emerald-400/25 text-slate-300 hover:border-emerald-400/40"
                    : "bg-slate-900/80 border-slate-800 text-slate-400 hover:text-white"
              }`}
            >
              <div
                className={`text-[10px] font-mono-tech uppercase ${
                  active ? "text-sky-300" : done ? "text-emerald-300" : "text-slate-500"
                }`}
              >
                Stage 0{s.id + 1} {done ? "✓" : ""}
              </div>
              <div className="text-xs font-semibold mt-0.5">{s.name}</div>
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="iiot-panel p-4 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
            <span className="text-[10px] font-mono-tech uppercase tracking-wider text-slate-400">
              Stage Workspace · {sample.shortName}
            </span>
            <span className="text-[10px] font-mono-tech text-slate-500">Schema v2.1</span>
          </div>
          <h3 className="text-sm font-semibold text-white">
            {stage.id + 1}. {stage.name}
          </h3>
          <p className="text-xs text-slate-400 mt-1 mb-3 leading-relaxed">{stage.detail}</p>
          <StageWorkspace sample={sample} stage={activeStage} />
        </div>

        <div className="iiot-panel p-4 lg:col-span-5">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
            <span className="text-[10px] font-mono-tech uppercase tracking-wider text-emerald-300">
              Structured JSON Output (Simulated)
            </span>
            <StatusBadge
              status={warnings.length > 0 ? "warning" : "normal"}
              label={warnings.length > 0 ? "PASS + WARNINGS" : "VALIDATED"}
            />
          </div>
          <pre className="p-3 rounded-lg bg-slate-950 border border-slate-800 font-mono-tech text-[11px] text-emerald-200 overflow-x-auto leading-relaxed max-h-[520px] overflow-y-auto custom-scroll">
            {sample.json}
          </pre>
          <p className="text-[10px] text-slate-500 mt-2 leading-relaxed">
            Updates per sample and stage selection. Fictional data only — simulated extraction, no OCR engine
            or database connected.
          </p>
        </div>
      </div>
    </>
  );
}
