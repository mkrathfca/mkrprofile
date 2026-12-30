"use client";

import { useState } from "react";
import Image from "next/image";
import { researchInterests, researchStreams, stemDemos } from "@/data/expertise";
import { SCHOLAR_PROFILE, YOUTUBE_CHANNELS, mediaItemLabel } from "@/data/media";
import type { SectionKey } from "../../data/sections";
import { APPROVED_PUBLICATIONS_NOTE, KNOWLEDGE_ARTICLES } from "../../data/knowledge";
import { ContactSection } from "./ContactSection";
import { KnowledgeHub } from "./KnowledgeHub";

type ResearchTab = "media" | "knowledge" | "publications" | "contact";

const RESEARCH_TABS: { id: ResearchTab; label: string }[] = [
  { id: "media", label: "Research & Media" },
  { id: "knowledge", label: `Knowledge Hub (${KNOWLEDGE_ARTICLES.length})` },
  { id: "publications", label: "Publications" },
  { id: "contact", label: "Contact" },
];

export function ResearchPanel({ onJump }: { onJump: (section: SectionKey) => void }) {
  const [activeTab, setActiveTab] = useState<ResearchTab>("media");

  return (
    <div id="panel-research" className="stage-panel panel-animate">
      <h2 className="text-2xl sm:text-[26px] font-semibold text-white tracking-tight">
        Research, Education &amp; Media
      </h2>
      <p className="text-xs text-gray-400 mt-1 mb-3">
        Google Scholar profile, applied AI research, STEM outreach, knowledge notes, publications
        &amp; professional contact
      </p>

      {/* Section tabs */}
      <div
        id="research-tabs"
        className="flex flex-wrap gap-1.5 mb-3"
        role="tablist"
        aria-label="Research, knowledge and contact sections"
      >
        {RESEARCH_TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            id={`research-tab-${tab.id}`}
            aria-selected={activeTab === tab.id}
            aria-controls="research-tabpanel"
            data-research-tab={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`cat-filter-btn px-2.5 py-1 rounded-lg text-[10.5px] font-medium cursor-pointer${
              activeTab === tab.id ? " active" : ""
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div id="research-tabpanel" role="tabpanel" aria-labelledby={`research-tab-${activeTab}`}>
        {activeTab === "media" ? (
          <>
            <div className="v1-research-scroll custom-scroll">
              <div className="space-y-2.5">
                {researchStreams.map((stream) => (
                  <div key={stream.title} className="project-item rounded-xl p-3.5">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="text-xs sm:text-sm font-semibold text-white">{stream.title}</h3>
                      <span className="accent-pill text-[10px] px-2 py-0.5 rounded-md shrink-0 font-medium">
                        {stream.tag}
                      </span>
                    </div>
                    <p className="text-[11px] text-gray-300/90 mt-1.5 leading-relaxed">
                      {stream.description}
                    </p>
                    {stream.tech ? (
                      <div className="v1-research-tech">
                        {stream.tech.map((item) => (
                          <span key={item}>{item}</span>
                        ))}
                      </div>
                    ) : null}
                    {stream.url ? (
                      <a
                        className="v1-research-link"
                        href={stream.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        data-scholar-link
                      >
                        {stream.linkLabel ?? "Open research profile"}
                        <span aria-hidden="true">↗</span>
                      </a>
                    ) : null}
                  </div>
                ))}
              </div>

              {/* YouTube contributions */}
              <div className="v1-yt-block">
                <div className="v1-yt-head">
                  <h3>YouTube Contributions</h3>
                  <span>4 channels · videos &amp; Shorts</span>
                </div>
                <div className="v1-yt-grid">
                  {YOUTUBE_CHANNELS.map((channel) => (
                    <article
                      key={channel.id}
                      className="project-item v1-yt-card rounded-xl"
                      data-yt-channel={channel.id}
                    >
                      <div className="v1-yt-head-row">
                        <Image
                          src={channel.avatar}
                          alt={`${channel.name} channel avatar`}
                          width={40}
                          height={40}
                          className="v1-yt-avatar"
                        />
                        <div className="min-w-0 flex-1">
                          <div className="v1-yt-id">
                            <a
                              href={channel.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="v1-yt-name"
                              data-yt-channel-link={channel.id}
                            >
                              {channel.name}
                            </a>
                            <span className="v1-yt-handle">{channel.handle}</span>
                          </div>
                          <div className="v1-yt-tagline">{channel.tagline}</div>
                        </div>
                      </div>

                      <p className="v1-yt-desc">{channel.description}</p>

                      <div className="v1-yt-thumbs">
                        {channel.items.slice(0, 3).map((item) => (
                          <a
                            key={item.id}
                            href={item.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="v1-yt-thumb"
                            data-yt-thumb={item.id}
                            aria-label={mediaItemLabel(item)}
                            title={item.title}
                          >
                            <span className="v1-yt-thumb-frame">
                              <Image
                                src={item.thumb}
                                alt={item.title}
                                width={640}
                                height={360}
                                className="v1-yt-thumb-img"
                              />
                              <span className="v1-yt-badge">
                                {item.kind === "short" ? "Short" : item.duration ?? "Video"}
                              </span>
                            </span>
                          </a>
                        ))}
                      </div>

                      <div className="v1-yt-links">
                        <a href={channel.url} target="_blank" rel="noopener noreferrer">
                          Visit channel <span aria-hidden="true">↗</span>
                        </a>
                        {channel.extraLink ? (
                          <a
                            href={channel.extraLink.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            data-yt-extra={channel.id}
                          >
                            {channel.extraLink.label} <span aria-hidden="true">↗</span>
                          </a>
                        ) : null}
                      </div>
                    </article>
                  ))}
                </div>
              </div>
            </div>

            {/* Slow-Motion Expanded Details */}
            <div className="expanded-detail mt-4 pt-4 border-t border-white/[0.08] space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                <div className="rounded-xl bg-white/[0.025] border border-white/[0.06] p-3">
                  <div className="accent-label text-[10px] uppercase tracking-wider font-semibold mb-1.5">
                    Research Interests
                  </div>
                  <ul className="text-[11px] text-gray-300 space-y-1 leading-relaxed">
                    {researchInterests.map((item) => (
                      <li key={item}>• {item}</li>
                    ))}
                  </ul>
                </div>
                <div className="rounded-xl bg-white/[0.025] border border-white/[0.06] p-3">
                  <div className="accent-label text-[10px] uppercase tracking-wider font-semibold mb-1.5">
                    STEM &amp; Robotics Demonstrations
                  </div>
                  <ul className="text-[11px] text-gray-300 space-y-1 leading-relaxed">
                    {stemDemos.map((item) => (
                      <li key={item}>• {item}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </>
        ) : null}

        {activeTab === "knowledge" ? <KnowledgeHub /> : null}

        {activeTab === "publications" ? (
          <div className="v1-research-scroll custom-scroll" data-publications-tab>
            <div className="space-y-2.5">
              <div className="project-item rounded-xl p-3.5">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <h3 className="text-xs sm:text-sm font-semibold text-white">
                      Approved Public Research Outputs
                    </h3>
                    <p className="accent-label text-[11px] font-medium mt-0.5">
                      Verified via Google Scholar
                    </p>
                  </div>
                  <span className="accent-pill text-[10px] px-2 py-0.5 rounded-md shrink-0 font-medium">
                    Research Profile
                  </span>
                </div>
                <p className="text-[11px] text-gray-300/90 mt-2 leading-relaxed">
                  {APPROVED_PUBLICATIONS_NOTE}
                </p>
                <a
                  className="v1-research-link"
                  href={SCHOLAR_PROFILE.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-scholar-link
                >
                  View Google Scholar profile <span aria-hidden="true">↗</span>
                </a>
              </div>

              <div className="rounded-xl bg-white/[0.025] border border-white/[0.06] p-3.5">
                <div className="accent-label text-[10px] uppercase tracking-wider font-semibold mb-1.5">
                  Listing Policy
                </div>
                <ul className="text-[11px] text-gray-300 space-y-1 leading-relaxed list-disc pl-4">
                  <li>
                    Only actual published and approved research outputs are listed on this portfolio.
                  </li>
                  <li>
                    Paper titles, journal names, DOI references, awards and publication statuses are
                    never generated or inferred.
                  </li>
                  <li>
                    For current verified publication records, citations and h-index, use the Google
                    Scholar profile above.
                  </li>
                  <li>
                    Practical knowledge notes on AI, IIoT, analytics and education are available in the
                    Knowledge Hub tab.
                  </li>
                </ul>
              </div>
            </div>
          </div>
        ) : null}

        {activeTab === "contact" ? (
          <div className="v1-research-scroll custom-scroll">
            <ContactSection />
          </div>
        ) : null}
      </div>

      <div className="mt-4 pt-3 border-t border-white/[0.07] flex items-center justify-between gap-2">
        <span className="text-[11px] text-gray-400">
          Interactive IIoT, GenAI, analytics &amp; STEM simulators available
        </span>
        <button
          type="button"
          data-jump="solutions"
          onClick={() => onJump("solutions")}
          className="accent-label text-xs font-medium hover:underline cursor-pointer shrink-0 ml-2"
        >
          Open Demo Studio →
        </button>
      </div>
    </div>
  );
}
