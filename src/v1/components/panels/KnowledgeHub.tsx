"use client";

import { useMemo, useState } from "react";
import {
  KNOWLEDGE_ARTICLES,
  KNOWLEDGE_CATEGORIES,
  type KnowledgeArticle,
} from "../../data/knowledge";

/**
 * Professional Knowledge Hub. Lists approved knowledge notes with category
 * filtering and opens an in-panel reading view for each article.
 */
export function KnowledgeHub() {
  const [category, setCategory] = useState<string>("ALL");
  const [readingId, setReadingId] = useState<string | null>(null);
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return KNOWLEDGE_ARTICLES.filter((article) => {
      if (category !== "ALL" && article.category !== category) return false;
      if (!q) return true;
      return [article.title, article.summary, article.category, ...article.sections.map((s) => s.heading)]
        .join(" ")
        .toLowerCase()
        .includes(q);
    });
  }, [category, query]);

  const readingArticle: KnowledgeArticle | undefined = readingId
    ? KNOWLEDGE_ARTICLES.find((a) => a.id === readingId)
    : undefined;

  if (readingArticle) {
    return (
      <div
        className="v1-research-scroll custom-scroll"
        data-knowledge-reader={readingArticle.id}
      >
        <article className="rounded-xl bg-white/[0.025] border border-white/[0.07] p-4">
          <button
            type="button"
            id="knowledge-back-btn"
            onClick={() => setReadingId(null)}
            className="accent-label text-[11px] font-medium hover:underline cursor-pointer mb-2.5 inline-flex items-center gap-1"
          >
            ← Back to Knowledge Hub
          </button>
          <div className="flex flex-wrap items-center gap-1.5 mb-1.5">
            <span className="accent-pill text-[9px] uppercase tracking-wider px-2 py-0.5 rounded font-semibold">
              {readingArticle.category}
            </span>
            <span className="text-[10px] font-mono-tech text-gray-400">
              {readingArticle.dateLabel} · {readingArticle.readMinutes} min read
            </span>
          </div>
          <h3 className="text-base sm:text-lg font-semibold text-white leading-snug">
            {readingArticle.title}
          </h3>
          <p className="text-[11.5px] text-gray-300 leading-relaxed mt-1.5">
            {readingArticle.summary}
          </p>
          <div className="mt-3.5 space-y-3.5">
            {readingArticle.sections.map((section) => (
              <section key={section.heading}>
                <h4 className="text-xs font-semibold text-white mb-1">{section.heading}</h4>
                {section.paragraphs.map((paragraph) => (
                  <p key={paragraph} className="text-[11.5px] text-gray-300 leading-relaxed mb-1.5">
                    {paragraph}
                  </p>
                ))}
                {section.bullets ? (
                  <ul className="list-disc pl-4 space-y-1 text-[11px] text-gray-300 leading-relaxed">
                    {section.bullets.map((bullet) => (
                      <li key={bullet}>{bullet}</li>
                    ))}
                  </ul>
                ) : null}
              </section>
            ))}
          </div>
          <p className="mt-4 pt-2.5 border-t border-white/[0.07] text-[10px] text-gray-500 leading-relaxed">
            Original knowledge note published on this portfolio ({readingArticle.dateLabel}). These
            notes share practical engineering understanding; they are not claims of peer-reviewed
            publication.
          </p>
        </article>
      </div>
    );
  }

  return (
    <div className="space-y-2.5" data-knowledge-hub>
      <div className="iiot-panel p-3">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
          <div>
            <div className="accent-label text-[10px] font-mono-tech uppercase tracking-[0.18em]">
              Professional Knowledge Hub
            </div>
            <p className="text-[11px] text-gray-400 mt-0.5">
              {KNOWLEDGE_ARTICLES.length} practical knowledge notes on AI, IIoT, analytics and technology
              education
            </p>
          </div>
          <span className="text-[10px] font-mono-tech text-gray-500">
            {filtered.length} shown
          </span>
        </div>
        <div className="relative mb-2">
          <input
            type="search"
            id="knowledge-search-input"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search knowledge notes…"
            aria-label="Search knowledge hub articles"
            className="input-field w-full rounded-lg px-2.5 py-1.5 text-[11px]"
          />
        </div>
        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter knowledge notes by category">
          <button
            type="button"
            data-knowledge-cat="ALL"
            onClick={() => setCategory("ALL")}
            aria-pressed={category === "ALL"}
            className={`cat-filter-btn px-2 py-0.5 rounded-md text-[10px] font-medium cursor-pointer${
              category === "ALL" ? " active" : ""
            }`}
          >
            All ({KNOWLEDGE_ARTICLES.length})
          </button>
          {KNOWLEDGE_CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              data-knowledge-cat={cat}
              onClick={() => setCategory(cat)}
              aria-pressed={category === cat}
              className={`cat-filter-btn px-2 py-0.5 rounded-md text-[10px] font-medium cursor-pointer${
                category === cat ? " active" : ""
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      <div className="v1-research-scroll custom-scroll v1-knowledge-list">
        <div className="space-y-2.5">
          {filtered.length === 0 ? (
            <div className="rounded-xl bg-white/[0.02] border border-white/[0.06] p-4 text-center text-[11px] text-gray-400">
              No knowledge notes matched your filters.
            </div>
          ) : (
            filtered.map((article) => (
              <article
                key={article.id}
                className="project-item rounded-xl p-3.5"
                data-knowledge-article={article.id}
              >
                <div className="flex flex-wrap items-center justify-between gap-1.5 mb-1">
                  <span className="accent-pill text-[9px] uppercase tracking-wider px-2 py-0.5 rounded font-semibold">
                    {article.category}
                  </span>
                  <span className="text-[10px] font-mono-tech text-gray-400">
                    {article.dateLabel} · {article.readMinutes} min read
                  </span>
                </div>
                <h3 className="text-xs sm:text-[13px] font-semibold text-white leading-snug">
                  {article.title}
                </h3>
                <p className="text-[11px] text-gray-300/90 mt-1 leading-relaxed">{article.summary}</p>
                <button
                  type="button"
                  data-knowledge-open={article.id}
                  onClick={() => setReadingId(article.id)}
                  className="mt-2 accent-label text-[11px] font-medium hover:underline cursor-pointer inline-flex items-center gap-1"
                >
                  Read note →
                </button>
              </article>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
