"use client";

import {
  CATEGORY_FILTERS,
  PORTFOLIO_PROJECTS,
  type Project,
  type ProjectCategory,
} from "../../data/projects";
import { CategoryThumbnail } from "../demo/ui";

export type CategoryFilterValue = "ALL" | ProjectCategory;

interface SolutionsPanelProps {
  searchQuery: string;
  category: CategoryFilterValue;
  onSearchChange: (value: string) => void;
  onCategoryChange: (value: CategoryFilterValue) => void;
  onResetFilters: () => void;
  onOpenDemo: (project: Project, trigger: HTMLElement | null) => void;
}

export function filterProjects(
  searchQuery: string,
  category: CategoryFilterValue,
): Project[] {
  const q = searchQuery.trim().toLowerCase();
  return PORTFOLIO_PROJECTS.filter((proj) => {
    const matchesCat = category === "ALL" || proj.category === category;
    if (!matchesCat) return false;
    if (!q) return true;
    const haystack = [
      proj.title,
      proj.categoryLabel,
      proj.summary,
      ...proj.technologies,
    ]
      .join(" ")
      .toLowerCase();
    return haystack.includes(q);
  });
}

export function SolutionsPanel({
  searchQuery,
  category,
  onSearchChange,
  onCategoryChange,
  onResetFilters,
  onOpenDemo,
}: SolutionsPanelProps) {
  const filtered = filterProjects(searchQuery, category);

  return (
    <div id="panel-solutions" className="stage-panel panel-animate">
      <div className="flex items-start justify-between gap-2">
        <div>
          <h2 className="text-xl sm:text-[25px] font-semibold text-white tracking-tight">
            Technology Demonstration Studio
          </h2>
          <p className="text-[11px] sm:text-xs text-gray-400 mt-0.5">
            Explore interactive IIoT telemetry dashboards, Generative AI, Analytics &amp; STEM demos
          </p>
        </div>
        <span
          id="solutions-count-badge"
          className="accent-pill text-[10px] font-mono-tech px-2 py-0.5 rounded-md shrink-0"
        >
          {filtered.length} Demo{filtered.length === 1 ? "" : "s"}
        </span>
      </div>

      {/* Search & Category Filter Controls */}
      <div className="mt-3 mb-2.5 space-y-2">
        <div className="relative">
          <span className="absolute inset-y-0 left-3 flex items-center text-gray-500 pointer-events-none">
            <svg
              className="w-3.5 h-3.5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth="2"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M21 21l-4.35-4.35m1.85-5.15a7 7 0 11-14 0 7 7 0 0114 0z"
              />
            </svg>
          </span>
          <input
            type="search"
            id="project-search-input"
            placeholder="Search IIoT, Seal-pot, EMS, CNC, Crane Fleet, RAG, MMM, STEM..."
            aria-label="Search technology demonstrations"
            className="input-field w-full rounded-xl pl-8 pr-3 py-1.5 text-xs"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
          />
        </div>

        {/* Category Filter Pills */}
        <div
          id="project-category-filters"
          className="flex flex-wrap gap-1.5"
          role="group"
          aria-label="Filter projects by category"
        >
          {CATEGORY_FILTERS.map((f) => (
            <button
              key={f.value}
              type="button"
              data-cat={f.value}
              onClick={() => onCategoryChange(f.value)}
              className={`cat-filter-btn px-2.5 py-1 rounded-lg text-[10px] font-medium cursor-pointer${
                category === f.value ? " active" : ""
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {/* Project Cards Grid */}
      <div id="solutions-grid" className="custom-scroll">
        {filtered.length === 0 ? (
          <div className="rounded-xl bg-white/[0.02] border border-white/[0.06] p-5 text-center col-span-full">
            <p className="text-xs text-gray-300">
              No demonstrations matched &quot;<span className="text-white font-medium">{searchQuery}</span>
              &quot;.
            </p>
            <button
              type="button"
              id="reset-gallery-filters-btn"
              onClick={onResetFilters}
              className="mt-2.5 px-3 py-1 rounded-lg text-[11px] accent-pill cursor-pointer"
            >
              Reset Search &amp; Filters
            </button>
          </div>
        ) : (
          filtered.map((proj) => (
            <article
              key={proj.id}
              className="project-item rounded-xl p-3.5 flex flex-col justify-between gap-2.5"
            >
              <div>
                <div className="flex items-start justify-between gap-2 mb-1.5">
                  <span className="accent-pill text-[9px] uppercase tracking-wider px-2 py-0.5 rounded font-semibold">
                    {proj.categoryLabel}
                  </span>
                  <span className="text-[9px] font-mono-tech text-gray-400 bg-white/[0.03] border border-white/[0.06] px-1.5 py-0.5 rounded">
                    {proj.status}
                  </span>
                </div>
                <h3 className="text-[13px] sm:text-sm font-semibold text-white leading-snug">
                  {proj.title}
                </h3>
                <p className="text-[11px] text-gray-400 mt-1 leading-relaxed line-clamp-2">
                  {proj.summary}
                </p>
              </div>

              <div className="space-y-2">
                <CategoryThumbnail category={proj.category} />
                <div className="flex flex-wrap gap-1">
                  {proj.technologies.slice(0, 3).map((tech) => (
                    <span
                      key={tech}
                      className="px-1.5 py-0.5 rounded bg-white/[0.04] text-[10px] text-gray-300"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
                <button
                  type="button"
                  data-open-demo={proj.id}
                  onClick={(e) => onOpenDemo(proj, e.currentTarget)}
                  className="primary-cta w-full py-2 px-3 rounded-lg text-[11px] tracking-wide cursor-pointer flex items-center justify-center gap-1.5"
                >
                  <span>Open Interactive Demo</span>
                  <svg
                    className="w-3.5 h-3.5"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth="2"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M13.5 6H5.25A2.25 2.25 0 003 8.25v10.5A2.25 2.25 0 005.25 21h10.5A2.25 2.25 0 0018 18.75V10.5m-10.5 6L21 3m0 0h-5.25M21 3v5.25"
                    />
                  </svg>
                </button>
              </div>
            </article>
          ))
        )}
      </div>
    </div>
  );
}
