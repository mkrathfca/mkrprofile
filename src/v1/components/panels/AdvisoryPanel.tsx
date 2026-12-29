"use client";

import type { SectionKey } from "../../data/sections";

const CAPABILITY_AREAS = [
  "AI & GenAI Strategy",
  "Agentic Workflows",
  "RAG & Knowledge AI",
  "Advanced Analytics",
  "Industrial IoT & SCADA",
  "Computer Vision R&D",
  "Feasibility & PoC Design",
  "Technical Mentoring",
];

export function AdvisoryPanel({ onJump }: { onJump: (section: SectionKey) => void }) {
  return (
    <div id="panel-advisory" className="stage-panel panel-animate">
      <h2 className="text-2xl sm:text-[26px] font-semibold text-white tracking-tight">
        Experience &amp; Advisory
      </h2>
      <p className="text-xs text-gray-400 mt-1 mb-4">
        AI strategy, solution architecture &amp; multidisciplinary engineering background
      </p>

      <div className="space-y-2.5">
        {/* Current Association */}
        <div className="project-item rounded-xl p-3.5">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h3 className="text-sm font-semibold text-white">
                AI &amp; Technology Advisor / Consultant
              </h3>
              <p className="accent-label text-[11px] font-medium mt-0.5">
                Brandscapes Worldwide • Full-Time Association
              </p>
            </div>
            <span className="accent-pill text-[10px] px-2 py-0.5 rounded-md shrink-0 font-medium">
              Current Role
            </span>
          </div>
          <p className="text-[11px] text-gray-300/90 mt-2 leading-relaxed">
            Contributing to AI, analytics, and technology initiatives: AI strategy roadmaps, Generative
            AI solution architecture, Agentic workflow design, RAG knowledge systems, PoC development,
            and technical mentoring.
          </p>
        </div>

        {/* Academic & Research Experience */}
        <div className="project-item rounded-xl p-3.5">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h3 className="text-sm font-semibold text-white">
                Higher Education, Research &amp; Mentoring
              </h3>
              <p className="accent-label text-[11px] font-medium mt-0.5">
                20+ Years of Academic &amp; Research Experience
              </p>
            </div>
            <span className="accent-pill text-[10px] px-2 py-0.5 rounded-md shrink-0 font-medium">
              Academia
            </span>
          </div>
          <p className="text-[11px] text-gray-300/90 mt-2 leading-relaxed">
            Teaching, research guidance, and interdisciplinary technology education spanning Computer
            Science, AI/ML, Deep Learning, Computer Vision, Electronics, Embedded Systems, and
            Intelligent Transportation Systems.
          </p>
        </div>

        {/* Software Engineering & Systems Foundation */}
        <div className="project-item rounded-xl p-3.5">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h3 className="text-sm font-semibold text-white">
                Software Engineering &amp; Systems Foundation
              </h3>
              <p className="accent-label text-[11px] font-medium mt-0.5">
                Application Architecture &amp; Infrastructure Engineering
              </p>
            </div>
            <span className="accent-pill text-[10px] px-2 py-0.5 rounded-md shrink-0 font-medium">
              Engineering
            </span>
          </div>
          <p className="text-[11px] text-gray-300/90 mt-2 leading-relaxed">
            Strong foundation in object-oriented programming, Python, Java, C++, system-level
            engineering, REST APIs, database integration, and enterprise application architecture.
          </p>
        </div>
      </div>

      {/* Slow-Motion Expanded Details: 8 Core Domains & Consulting Approach */}
      <div className="expanded-detail mt-4 pt-4 border-t border-white/[0.08] space-y-3">
        <div className="rounded-xl bg-white/[0.025] border border-white/[0.06] p-3.5">
          <div className="accent-label text-[10px] uppercase tracking-[0.18em] font-semibold mb-2">
            Core Advisory &amp; Capability Areas
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px] text-gray-200">
            {CAPABILITY_AREAS.map((area) => (
              <div
                key={area}
                className="rounded-lg bg-white/[0.03] border border-white/[0.05] px-2.5 py-1.5"
              >
                {area}
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-xl bg-white/[0.02] border border-white/[0.05] p-3.5 text-xs text-gray-300 leading-relaxed">
          <span className="text-white font-medium">Advisory Approach:</span> Focused on understanding
          the underlying problem before recommending technology—evaluating emerging AI platforms,
          designing appropriate solution architectures, and ensuring practical, scalable
          implementation.
        </div>
      </div>

      <div className="mt-4 pt-3 border-t border-white/[0.07] flex items-center justify-between">
        <span className="text-[11px] text-gray-400">From feasibility PoCs to scalable architectures</span>
        <button
          type="button"
          data-jump="solutions"
          onClick={() => onJump("solutions")}
          className="accent-label text-xs font-medium hover:underline cursor-pointer shrink-0 ml-2"
        >
          Open Interactive Showcase →
        </button>
      </div>
    </div>
  );
}
