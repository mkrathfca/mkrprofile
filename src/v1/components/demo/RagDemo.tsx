"use client";

import { useState } from "react";

interface KnowledgeBase {
  name: string;
  docs: string[];
  prompts: string[];
  passages: { source: string; score: string; text: string }[];
  answer: string;
}

const KNOWLEDGE_BASE: KnowledgeBase = {
  name: "Industrial IoT & Condition Monitoring Corpus",
  docs: [
    "SealPot_Operations_Manual_v4.pdf",
    "EMS_Feeder_Load_Guidelines.docx",
    "CNC_Vibration_Diagnostics.pptx",
  ],
  prompts: [
    "How does multi-sensor telemetry detect early seal-pot degradation?",
    "What parameters drive power factor optimization in plant EMS?",
    "How are CNC spindle load and vibration correlated for tool wear?",
  ],
  passages: [
    {
      source: "SealPot_Operations_Manual_v4.pdf • Sec 3.2",
      score: "0.94",
      text: "Correlating barrier fluid level decay with gradual temperature rise and pressure drift enables early identification of mechanical seal wear prior to primary process interruption.",
    },
    {
      source: "EMS_Feeder_Load_Guidelines.docx • Sec 2.1",
      score: "0.89",
      text: "Continuous monitoring of feeder-level active power (kW), apparent power (kVA), and power factor highlights inductive load imbalances and peak demand windows.",
    },
  ],
  answer:
    "By ingesting multi-format technical manuals into isolated vector repositories (FAISS / Qdrant), the RAG retriever surfaces grounded operational procedures—such as correlating barrier fluid level, pressure, and temperature drift—with full source citations.",
};

export function RagDemo() {
  const kb = KNOWLEDGE_BASE;
  const [currentQuestion, setCurrentQuestion] = useState(kb.prompts[0]);
  const [queryInput, setQueryInput] = useState(kb.prompts[0]);

  const selectSuggested = (q: string) => {
    setCurrentQuestion(q);
    setQueryInput(q);
  };

  const runRetrieve = () => {
    const val = queryInput.trim();
    if (val) setCurrentQuestion(val);
  };

  return (
    <>
      <div className="iiot-panel p-3.5 mb-4 flex flex-wrap items-center justify-between gap-2">
        <div>
          <span className="text-[10px] font-mono-tech uppercase tracking-wider text-amber-300">
            Interactive RAG &amp; Agentic Architecture Demonstration
          </span>
          <p className="text-xs text-slate-300 mt-0.5">
            Simulated semantic retrieval over a preloaded sample knowledge repository (no external LLM API
            calls).
          </p>
        </div>
        <span className="px-3 py-1.5 rounded-lg text-xs font-medium bg-sky-500/25 text-sky-200 border border-sky-400/40">
          KB: IIoT &amp; Engineering
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Left: Repository & Suggested Questions */}
        <div className="iiot-panel p-4 lg:col-span-5 space-y-3">
          <div>
            <div className="text-[10px] uppercase tracking-wider text-slate-400 mb-1.5">
              Indexed Sample Documents
            </div>
            <div className="space-y-1.5">
              {kb.docs.map((d) => (
                <div
                  key={d}
                  className="flex items-center justify-between px-2.5 py-1.5 rounded bg-slate-900 border border-slate-800 text-[11px] font-mono-tech text-slate-200"
                >
                  <span>📄 {d}</span>
                  <span className="text-[9px] text-emerald-400">Embedded</span>
                </div>
              ))}
            </div>
          </div>

          <div>
            <div className="text-[10px] uppercase tracking-wider text-slate-400 mb-1.5">
              Suggested Queries
            </div>
            <div className="space-y-1.5">
              {kb.prompts.map((q) => (
                <button
                  key={q}
                  type="button"
                  data-rag-q={q}
                  onClick={() => selectSuggested(q)}
                  className={`w-full text-left px-3 py-2 rounded-lg text-xs cursor-pointer transition ${
                    currentQuestion === q
                      ? "bg-sky-500/20 text-white border border-sky-400/40"
                      : "bg-slate-900/80 hover:bg-slate-800 text-slate-300 border border-slate-800"
                  }`}
                >
                  {q}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right: Retrieved Passages & Grounded Response */}
        <div className="iiot-panel p-4 lg:col-span-7 space-y-3">
          <div>
            <label
              className="block text-[10px] uppercase tracking-wider text-slate-400 mb-1"
              htmlFor="rag-custom-input"
            >
              Active Query
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                id="rag-custom-input"
                value={queryInput}
                onChange={(e) => setQueryInput(e.target.value)}
                className="flex-1 bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white"
              />
              <button
                type="button"
                id="rag-run-btn"
                onClick={runRetrieve}
                className="px-3.5 py-2 rounded-lg text-xs font-semibold bg-sky-500 text-slate-950 hover:bg-sky-400 cursor-pointer"
              >
                Retrieve
              </button>
            </div>
          </div>

          <div className="rounded-xl bg-slate-900/90 border border-sky-400/25 p-3.5">
            <div className="flex items-center justify-between mb-1">
              <span className="text-[10px] font-mono-tech uppercase tracking-wider text-sky-300">
                Synthesized Grounded Response (Simulated)
              </span>
              <span className="text-[10px] font-mono-tech text-emerald-300">2 Citations Verified</span>
            </div>
            <p className="text-xs sm:text-[13px] text-slate-100 leading-relaxed mt-1">{kb.answer}</p>
          </div>

          <div>
            <div className="text-[10px] uppercase tracking-wider text-slate-400 mb-1.5">
              Top Retrieved Vector Chunks (FAISS Cosine Similarity)
            </div>
            <div className="space-y-2">
              {kb.passages.map((p) => (
                <div key={p.source} className="rounded-lg bg-slate-900/75 border border-slate-800 p-3 text-xs">
                  <div className="flex items-center justify-between text-[10px] font-mono-tech mb-1">
                    <span className="text-amber-300">{p.source}</span>
                    <span className="text-emerald-300">Similarity: {p.score}</span>
                  </div>
                  <p className="text-slate-300 text-[11px] leading-relaxed">{p.text}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
