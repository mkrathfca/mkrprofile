"use client";

import type { SectionKey } from "../../data/sections";

export function AboutPanel({ onJump }: { onJump: (section: SectionKey) => void }) {
  return (
    <div id="panel-about" className="stage-panel panel-animate">
      <h2 className="text-xl sm:text-[24px] font-semibold text-white tracking-tight leading-snug">
        Bridging AI research, industrial telemetry &amp; enterprise innovation.
      </h2>
      <p className="text-xs sm:text-[13px] text-gray-300/90 leading-relaxed mt-2.5">
        <span className="text-white font-medium">Manas Kumar Rath</span> is an AI &amp; Technology
        Advisor and Generative AI &amp; Agentic AI Consultant associated full-time with{" "}
        <span className="text-white font-medium">Brandscapes Worldwide</span>. With a
        multidisciplinary background across Computer Science, Electronics, Software Engineering, and
        Industrial IoT, he designs practical, scalable AI and analytical architectures.
      </p>

      {/* Key Academic & Experience Highlights Grid */}
      <div className="grid grid-cols-3 gap-2.5 my-4">
        <div className="rounded-xl bg-white/[0.03] border border-white/[0.06] p-3 text-center">
          <div className="accent-label text-base sm:text-lg font-semibold">Ph.D.</div>
          <div className="text-[10px] text-gray-400 uppercase tracking-wider mt-0.5">Computer Sc</div>
        </div>
        <div className="rounded-xl bg-white/[0.03] border border-white/[0.06] p-3 text-center">
          <div className="accent-label text-base sm:text-lg font-semibold">3 Master&apos;s</div>
          <div className="text-[10px] text-gray-400 uppercase tracking-wider mt-0.5">
            MTech • MCA • MSc
          </div>
        </div>
        <div className="rounded-xl bg-white/[0.03] border border-white/[0.06] p-3 text-center">
          <div className="accent-label text-base sm:text-lg font-semibold">20+ Yrs</div>
          <div className="text-[10px] text-gray-400 uppercase tracking-wider mt-0.5">
            Higher Ed &amp; R&amp;D
          </div>
        </div>
      </div>

      {/* Core Focus Areas */}
      <div className="mb-5">
        <div className="text-[10px] uppercase tracking-[0.18em] text-gray-400 mb-2">
          Core Technology &amp; Innovation Pillars
        </div>
        <div className="flex flex-wrap gap-1.5">
          <span className="accent-pill text-[11px] px-2.5 py-1 rounded-lg font-medium">
            Generative &amp; Agentic AI
          </span>
          <span className="accent-pill text-[11px] px-2.5 py-1 rounded-lg font-medium">
            Industrial IoT &amp; Telemetry
          </span>
          <span className="accent-pill text-[11px] px-2.5 py-1 rounded-lg font-medium">
            RAG &amp; Document Intelligence
          </span>
          <span className="accent-pill text-[11px] px-2.5 py-1 rounded-lg font-medium">
            Computer Vision &amp; ITS
          </span>
          <span className="accent-pill text-[11px] px-2.5 py-1 rounded-lg font-medium">
            Advanced Analytics
          </span>
          <span className="accent-pill text-[11px] px-2.5 py-1 rounded-lg font-medium">
            STEM &amp; AI Education
          </span>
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
                Applying Generative AI, Agentic AI, advanced analytics, and intelligent automation to
                improve business processes and decision-making.
              </li>
              <li>
                <span className="text-white font-medium">Technology-Driven Innovation:</span> Combining
                software engineering, AI, computer vision, and industrial intelligence to create
                scalable solutions for complex real-world problems.
              </li>
              <li>
                <span className="text-white font-medium">Knowledge &amp; Technology Empowerment:</span>{" "}
                Promoting research, practical learning, STEM education, and AI literacy across academic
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
                  <span className="text-gray-400 shrink-0">AI &amp; Research</span>
                </li>
                <li className="flex justify-between gap-2">
                  <span className="font-medium text-white">MCA &amp; M.Tech.</span>
                  <span className="text-gray-400 shrink-0">Computer Science</span>
                </li>
                <li className="flex justify-between gap-2">
                  <span className="font-medium text-white">M.Sc.</span>
                  <span className="text-gray-400 shrink-0">Electronics</span>
                </li>
              </ul>
            </div>
            <div className="pt-2.5 border-t border-white/[0.06]">
              <h3 className="accent-label text-[11px] uppercase tracking-[0.18em] font-semibold mb-1">
                Academic &amp; Interdisciplinary Leadership
              </h3>
              <p className="text-[11px] text-gray-300 leading-relaxed">
                More than 20 years in higher education, teaching, research, academic mentoring, and
                interdisciplinary technology education—bridging foundational theory, engineering
                rigor, and practical implementation.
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
          Launch Interactive Demos
        </button>
        <button
          type="button"
          data-jump="advisory"
          onClick={() => onJump("advisory")}
          className="social-btn py-2.5 px-3 rounded-xl text-xs font-medium cursor-pointer text-center"
        >
          Advisory &amp; Experience
        </button>
      </div>
    </div>
  );
}
