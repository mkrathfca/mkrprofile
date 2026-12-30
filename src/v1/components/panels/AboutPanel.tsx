"use client";

import type { SectionKey } from "../../data/sections";

const ACADEMIC_CREDENTIALS = [
  { value: "Ph.D.", label: "Computer Science" },
  { value: "MCA", label: "Computer Science" },
  { value: "M.Tech.", label: "Computer Science" },
  { value: "M.Sc.", label: "Electronics" },
];

const DOMAIN_CHIPS = [
  "Generative & Agentic AI",
  "RAG & Knowledge AI",
  "Industrial IoT & Telemetry",
  "Business Analytics & Optimisation",
  "Embedded Systems & Robotics",
  "STEM & AI Education",
];

export function AboutPanel({ onJump }: { onJump: (section: SectionKey) => void }) {
  return (
    <div id="panel-about" className="stage-panel panel-animate">
      <div className="accent-label text-[10px] font-mono-tech uppercase tracking-[0.18em] mb-1">
        Think. Architect. Build. Demonstrate.
      </div>
      <h2 className="text-xl sm:text-[24px] font-semibold text-white tracking-tight leading-snug">
        Bridging Artificial Intelligence, Industrial Intelligence, Research &amp; Technology
        Innovation.
      </h2>
      <p className="text-xs sm:text-[13px] text-gray-300/90 leading-relaxed mt-2.5">
        <span className="text-white font-medium">Manas Kumar Rath</span> is an AI &amp; Technology
        Advisor and Generative AI &amp; Agentic AI Consultant associated full-time with{" "}
        <span className="text-white font-medium">Brandscapes Worldwide</span>. He works across AI
        and technology advisory, consulting, architecture, research, engineering and implementation
        — designing practical, scalable AI, analytics and industrial IoT solutions.
      </p>

      {/* Academic Credentials */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 my-3.5">
        {ACADEMIC_CREDENTIALS.map((cred) => (
          <div
            key={cred.value}
            className="rounded-xl bg-white/[0.03] border border-white/[0.06] p-2.5 text-center"
          >
            <div className="accent-label text-sm sm:text-base font-semibold leading-tight">
              {cred.value}
            </div>
            <div className="text-[9px] sm:text-[10px] text-gray-400 uppercase tracking-wider mt-0.5">
              {cred.label}
            </div>
          </div>
        ))}
      </div>
      <div className="rounded-xl bg-white/[0.025] border border-white/[0.06] px-3 py-2 flex flex-wrap items-center justify-between gap-1.5">
        <span className="text-[11px] text-gray-300">
          <span className="text-white font-semibold">20+ years</span> in higher education, teaching,
          research, mentoring &amp; interdisciplinary education
        </span>
        <span className="accent-pill text-[9px] px-2 py-0.5 rounded font-mono-tech uppercase tracking-wider">
          Academic &amp; Research Experience
        </span>
      </div>

      {/* Main Technical Domains */}
      <div className="mt-3.5 mb-4">
        <div className="text-[10px] uppercase tracking-[0.18em] text-gray-400 mb-1.5">
          Main Technical Domains
        </div>
        <div className="flex flex-wrap gap-1.5">
          {DOMAIN_CHIPS.map((chip) => (
            <span key={chip} className="accent-pill text-[10.5px] px-2.5 py-1 rounded-lg font-medium">
              {chip}
            </span>
          ))}
        </div>
      </div>

      {/* Slow-Motion Expanded Details for About */}
      <div className="expanded-detail border-t border-white/[0.08] pt-4 mb-5 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="rounded-xl bg-white/[0.025] border border-white/[0.06] p-4">
            <h3 className="accent-label text-[11px] uppercase tracking-[0.18em] font-semibold mb-2">
              Three-Pillar Professional Vision
            </h3>
            <ul className="space-y-2 text-xs text-gray-300 leading-relaxed">
              <li>
                <span className="text-white font-medium">Intelligent Business Transformation:</span>{" "}
                Applying Generative AI, Agentic AI, advanced analytics and intelligent automation to
                improve business processes and decision-making.
              </li>
              <li>
                <span className="text-white font-medium">Technology-Driven Innovation:</span>{" "}
                Combining software engineering, AI, industrial intelligence and embedded systems to
                create scalable solutions for complex real-world problems.
              </li>
              <li>
                <span className="text-white font-medium">Knowledge &amp; Technology Empowerment:</span>{" "}
                Promoting research, practical learning, STEM education and AI literacy across academic
                and technical communities.
              </li>
            </ul>
          </div>
          <div className="rounded-xl bg-white/[0.025] border border-white/[0.06] p-4 space-y-3">
            <div>
              <h3 className="accent-label text-[11px] uppercase tracking-[0.18em] font-semibold mb-1.5">
                Academic Qualifications
              </h3>
              <ul className="space-y-1 text-xs text-gray-300">
                <li className="flex justify-between gap-2">
                  <span className="font-medium text-white">Ph.D. in Computer Science</span>
                  <span className="text-gray-400 shrink-0">Doctoral</span>
                </li>
                <li className="flex justify-between gap-2">
                  <span className="font-medium text-white">MCA — Computer Science</span>
                  <span className="text-gray-400 shrink-0">Postgraduate</span>
                </li>
                <li className="flex justify-between gap-2">
                  <span className="font-medium text-white">M.Tech. — Computer Science</span>
                  <span className="text-gray-400 shrink-0">Postgraduate</span>
                </li>
                <li className="flex justify-between gap-2">
                  <span className="font-medium text-white">M.Sc. — Electronics</span>
                  <span className="text-gray-400 shrink-0">Postgraduate</span>
                </li>
              </ul>
            </div>
            <div className="pt-2.5 border-t border-white/[0.06]">
              <h3 className="accent-label text-[11px] uppercase tracking-[0.18em] font-semibold mb-1">
                Academic &amp; Interdisciplinary Experience
              </h3>
              <p className="text-[11px] text-gray-300 leading-relaxed">
                More than 20 years in higher education, teaching, research, academic mentoring and
                interdisciplinary technology education — bridging foundational theory, engineering
                rigour and practical implementation. Currently associated full-time with Brandscapes
                Worldwide in an AI and technology advisory role.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Action Buttons */}
      <div className="grid grid-cols-2 gap-2.5">
        <button
          type="button"
          data-jump="solutions"
          onClick={() => onJump("solutions")}
          className="primary-cta py-2.5 px-3 rounded-xl text-xs tracking-wide cursor-pointer text-center"
        >
          Explore Demo Studio
        </button>
        <button
          type="button"
          data-jump="advisory"
          onClick={() => onJump("advisory")}
          className="social-btn py-2.5 px-3 rounded-xl text-xs font-medium cursor-pointer text-center"
        >
          Advisory Approach
        </button>
      </div>
    </div>
  );
}
