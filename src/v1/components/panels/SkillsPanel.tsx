"use client";

import type { SectionKey } from "../../data/sections";

const PROFICIENCY_BARS = [
  {
    label: "Generative AI, LLMs & Agentic Workflows (Gemini, OpenAI, LangGraph, RAG)",
    width: "96%",
  },
  {
    label: "Deep Learning, Computer Vision & Document OCR (PyTorch, DeepLabV3+, MiDaS, FAISS)",
    width: "94%",
  },
  {
    label: "Full-Stack & Systems Engineering (Python, Django, React/Vite, Java, C++, REST APIs)",
    width: "92%",
  },
  {
    label: "Cloud, Enterprise Data Platforms & IIoT (Azure AI, Vertex AI, Fabric, Databricks)",
    width: "90%",
  },
];

const TECH_MATRIX = [
  {
    title: "LLMs, Agentic & Local AI",
    body: "OpenAI, Google Gemini, Mistral, Azure AI Foundry, Google Vertex AI, LangChain, LangGraph, Tool Calling, Structured Outputs, OLLAMA, LM Studio",
  },
  {
    title: "Vector DBs & Document Intelligence",
    body: "FAISS, Qdrant, ChromaDB, Weaviate, Supabase, PgVector, Mistral OCR, LlamaParse, SentenceTransformers",
  },
  {
    title: "Full-Stack, Cloud & Data Platforms",
    body: "ReactJS, React with Vite, Python, Django, Streamlit, Java, C++, SQLite, Cloudflare D1, Microsoft Azure, GCP, Docker, Microsoft Fabric, Databricks, Snowflake, Amazon Redshift",
  },
  {
    title: "Computer Vision, IIoT & STEM",
    body: "PyTorch, TensorFlow, Hugging Face, DeepLabV3+, MiDaS, SCADA Telemetry, Sensor Integration, Scratch, PictoBlox, Robotics",
  },
];

export function SkillsPanel({ onJump }: { onJump: (section: SectionKey) => void }) {
  return (
    <div id="panel-skills" className="stage-panel panel-animate">
      <h2 className="text-2xl sm:text-[26px] font-semibold text-white tracking-tight">
        Tech Stack &amp; Ecosystem
      </h2>
      <p className="text-xs text-gray-400 mt-1 mb-4">
        Foundation models, agentic orchestration, computer vision, full-stack &amp; cloud data platforms
      </p>

      <div className="space-y-3.5">
        {PROFICIENCY_BARS.map((bar) => (
          <div key={bar.label}>
            <div className="flex justify-between text-xs mb-1">
              <span className="text-gray-200 font-medium">{bar.label}</span>
              <span className="accent-label font-medium">Core</span>
            </div>
            <div className="w-full h-1.5 rounded-full bg-white/[0.07] overflow-hidden">
              <div className="accent-bar-fill h-full rounded-full" style={{ width: bar.width }}></div>
            </div>
          </div>
        ))}
      </div>

      {/* Slow-Motion Expanded Details: Complete Technical Matrix */}
      <div className="expanded-detail mt-4 pt-4 border-t border-white/[0.08] space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
          {TECH_MATRIX.map((item) => (
            <div
              key={item.title}
              className="rounded-xl bg-white/[0.025] border border-white/[0.06] p-3"
            >
              <div className="accent-label text-[10px] uppercase tracking-wider font-semibold mb-1.5">
                {item.title}
              </div>
              <p className="text-[11px] text-gray-300 leading-relaxed">{item.body}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-4 pt-3.5 border-t border-white/[0.07] flex items-center justify-between">
        <span className="text-[11px] text-gray-400">End-to-end architecture from research to cloud</span>
        <button
          type="button"
          data-jump="about"
          onClick={() => onJump("about")}
          className="accent-label text-xs font-medium hover:underline cursor-pointer shrink-0 ml-2"
        >
          Back to Overview →
        </button>
      </div>
    </div>
  );
}
