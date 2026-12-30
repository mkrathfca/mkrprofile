"use client";

import type { SectionKey } from "../../data/sections";

interface CompetencyGroup {
  title: string;
  accent: string;
  items: string[];
}

/**
 * Structured competency groups. Deliberately no subjective proficiency
 * percentages — technologies are grouped by domain.
 */
export const COMPETENCY_GROUPS: CompetencyGroup[] = [
  {
    title: "AI & Generative AI",
    accent: "text-fuchsia-300",
    items: ["LLMs", "RAG", "Agentic AI", "LangChain", "LangGraph", "AI API integration"],
  },
  {
    title: "Data Science & Machine Learning",
    accent: "text-sky-300",
    items: ["PyTorch", "TensorFlow", "Hugging Face", "SentenceTransformers", "Model experimentation"],
  },
  {
    title: "Industrial IoT",
    accent: "text-emerald-300",
    items: ["Telemetry", "SCADA concepts", "Sensor integration", "Equipment monitoring", "Operational dashboards"],
  },
  {
    title: "Software Development",
    accent: "text-amber-300",
    items: ["Python", "Django", "ReactJS", "Vite", "Java", "C++", "REST APIs"],
  },
  {
    title: "Cloud & Data Platforms",
    accent: "text-cyan-300",
    items: ["Azure", "Vertex AI", "Docker", "Microsoft Fabric", "Databricks", "Snowflake", "Redshift"],
  },
  {
    title: "Embedded Systems & Education",
    accent: "text-teal-300",
    items: ["ESP32", "IoT", "Electronics", "Robotics", "Computational Thinking", "STEM Education"],
  },
];

export function SkillsPanel({ onJump }: { onJump: (section: SectionKey) => void }) {
  return (
    <div id="panel-skills" className="stage-panel panel-animate">
      <h2 className="text-2xl sm:text-[26px] font-semibold text-white tracking-tight">
        Skills &amp; Technology Competencies
      </h2>
      <p className="text-xs text-gray-400 mt-1 mb-4">
        Structured competency groups across AI, data, industrial IoT, software, cloud platforms and
        embedded systems education
      </p>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5" data-skills-groups>
        {COMPETENCY_GROUPS.map((group) => (
          <section
            key={group.title}
            className="rounded-xl bg-white/[0.025] border border-white/[0.06] p-3"
            data-skill-group={group.title}
          >
            <h3 className={`text-[10px] uppercase tracking-[0.14em] font-semibold mb-2 ${group.accent}`}>
              {group.title}
            </h3>
            <div className="flex flex-wrap gap-1.5">
              {group.items.map((item) => (
                <span
                  key={item}
                  className="px-2 py-0.5 rounded-md bg-white/[0.04] border border-white/[0.07] text-[10.5px] text-gray-200"
                >
                  {item}
                </span>
              ))}
            </div>
          </section>
        ))}
      </div>

      {/* Slow-Motion Expanded Details: how the groups are applied */}
      <div className="expanded-detail mt-4 pt-4 border-t border-white/[0.08] space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
          <div className="rounded-xl bg-white/[0.025] border border-white/[0.06] p-3">
            <div className="accent-label text-[10px] uppercase tracking-wider font-semibold mb-1.5">
              How These Competencies Combine
            </div>
            <p className="text-[11px] text-gray-300 leading-relaxed">
              Advisory work brings these groups together: retrieval and agentic patterns for knowledge
              applications, telemetry and condition-monitoring logic for industrial assets, analytics
              for allocation and decision support, and embedded sensing for classroom and field
              demonstrations.
            </p>
          </div>
          <div className="rounded-xl bg-white/[0.025] border border-white/[0.06] p-3">
            <div className="accent-label text-[10px] uppercase tracking-wider font-semibold mb-1.5">
              Education &amp; Knowledge Sharing
            </div>
            <p className="text-[11px] text-gray-300 leading-relaxed">
              Competencies are applied in teaching, mentoring and hands-on STEM activities — from
              Scratch and PictoBlox computational thinking to Python, ESP32 and UNIHIKER based
              electronics and robotics projects.
            </p>
          </div>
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
