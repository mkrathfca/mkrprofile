"use client";

import {
  CATEGORY_FILTERS,
  PORTFOLIO_PROJECTS,
  TECHNOLOGY_FILTERS,
  TYPE_FILTERS,
  type Project,
  type ProjectCategory,
  type ProjectType,
} from "../../data/projects";
import { CategoryThumbnail } from "../demo/ui";

export type CategoryFilterValue = "ALL" | ProjectCategory;
export type TypeFilterValue = "ALL" | ProjectType;

interface SolutionsPanelProps {
  searchQuery: string;
  category: CategoryFilterValue;
  technology: string;
  projectType: TypeFilterValue;
  featuredOnly: boolean;
  onSearchChange: (value: string) => void;
  onCategoryChange: (value: CategoryFilterValue) => void;
  onTechnologyChange: (value: string) => void;
  onProjectTypeChange: (value: TypeFilterValue) => void;
  onFeaturedChange: (value: boolean) => void;
  onResetFilters: () => void;
  onOpenDemo: (project: Project, trigger: HTMLElement | null) => void;
}

/**
 * Pure filter helper used by the studio panel. Kept as a standalone export so
 * the registry/filter behaviour can be reasoned about (and tested) separately
 * from rendering.
 */
export function filterProjects(
  searchQuery: string,
  category: CategoryFilterValue,
  technology: string = "ALL",
  projectType: TypeFilterValue = "ALL",
  featuredOnly: boolean = false,
): Project[] {
  const q = searchQuery.trim().toLowerCase();
  const techFilter = TECHNOLOGY_FILTERS.find((f) => f.value === technology);

  return PORTFOLIO_PROJECTS.filter((proj) => {
    if (category !== "ALL" && proj.category !== category) return false;
    if (projectType !== "ALL" && proj.type !== projectType) return false;
    if (featuredOnly && !proj.featured) return false;

    if (techFilter && techFilter.value !== "ALL") {
      const techHaystack = [proj.title, proj.summary, ...proj.technologies]
        .join(" ")
        .toLowerCase();
      const matched = techFilter.keywords.some((kw) => techHaystack.includes(kw));
      if (!matched) return false;
    }

    if (!q) return true;
    const haystack = [
      proj.title,
      proj.categoryLabel,
      proj.summary,
      proj.status,
      proj.type,
      ...proj.technologies,
      ...proj.useCases,
    ]
      .join(" ")
      .toLowerCase();
    return haystack.includes(q);
  });
}

export function SolutionsPanel({
  searchQuery,
  category,
  technology,
  projectType,
  featuredOnly,
  onSearchChange,
  onCategoryChange,
  onTechnologyChange,
  onProjectTypeChange,
  onFeaturedChange,
  onResetFilters,
  onOpenDemo,
}: SolutionsPanelProps) {
  const filtered = filterProjects(searchQuery, category, technology, projectType, featuredOnly);
  const hasActiveFilters =
    searchQuery.trim() !== "" ||
    category !== "ALL" ||
    technology !== "ALL" ||
    projectType !== "ALL" ||
    featuredOnly;
  const totalCount = PORTFOLIO_PROJECTS.length;

  return (
    <div id="panel-solutions" className="stage-panel panel-animate">
      <div className="flex items-start justify-between gap-2">
        <div>
          <span className="text-[9px] font-mono-tech uppercase tracking-[0.2em] accent-label">
            Technology Demonstration Studio
          </span>
          <h2 className="text-xl sm:text-[25px] font-semibold text-white tracking-tight leading-tight">
            AI, Industrial IoT &amp; Technology Innovation Showcase
          </h2>
          <p className="text-[11px] sm:text-xs text-gray-400 mt-0.5">
            Explore {totalCount} interactive projects across IIoT dashboards, Generative AI, analytics
            and embedded systems
          </p>
        </div>
        <span
          id="solutions-count-badge"
          className="accent-pill text-[10px] font-mono-tech px-2 py-0.5 rounded-md shrink-0"
          aria-live="polite"
        >
          {filtered.length} Demo{filtered.length === 1 ? "" : "s"}
        </span>
      </div>

      {/* Search, Category, Technology, Project-Type & Featured Filters */}
      <div className="mt-3 mb-2.5 space-y-2">
        <div className="relative">
          <span className="absolute inset-y-0 left-3 flex items-center text-gray-500 pointer-events-none">
            <svg
              className="w-3.5 h-3.5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth="2"
              aria-hidden="true"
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
            placeholder="Search IIoT, RAG, Agentic AI, MMM, ESP32, classroom, transformer..."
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
              title={f.label}
              aria-pressed={category === f.value}
              onClick={() => onCategoryChange(f.value)}
              className={`cat-filter-btn px-2.5 py-1 rounded-lg text-[10px] font-medium cursor-pointer${
                category === f.value ? " active" : ""
              }`}
            >
              {f.value === "ALL" ? f.label : `${f.shortLabel} (${PORTFOLIO_PROJECTS.filter((p) => p.category === f.value).length})`}
            </button>
          ))}
        </div>

        {/* Technology, Project-Type & Featured Filters */}
        <div className="flex flex-wrap items-center gap-1.5">
          <label className="sr-only" htmlFor="project-tech-filter">
            Filter by technology
          </label>
          <select
            id="project-tech-filter"
            data-tech-filter
            value={technology}
            onChange={(e) => onTechnologyChange(e.target.value)}
            className="input-field rounded-lg px-2 py-1 text-[10px] cursor-pointer"
          >
            {TECHNOLOGY_FILTERS.map((f) => (
              <option key={f.value} value={f.value}>
                {f.label}
              </option>
            ))}
          </select>

          <label className="sr-only" htmlFor="project-type-filter">
            Filter by project type
          </label>
          <select
            id="project-type-filter"
            data-type-filter
            value={projectType}
            onChange={(e) => onProjectTypeChange(e.target.value as TypeFilterValue)}
            className="input-field rounded-lg px-2 py-1 text-[10px] cursor-pointer"
          >
            {TYPE_FILTERS.map((f) => (
              <option key={f.value} value={f.value}>
                {f.label}
              </option>
            ))}
          </select>

          <button
            type="button"
            data-featured-filter
            aria-pressed={featuredOnly}
            onClick={() => onFeaturedChange(!featuredOnly)}
            className={`cat-filter-btn inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[10px] font-medium cursor-pointer${
              featuredOnly ? " active" : ""
            }`}
          >
            <span aria-hidden="true">★</span>
            Featured
          </button>

          {hasActiveFilters ? (
            <button
              type="button"
              id="clear-active-filters-btn"
              onClick={onResetFilters}
              className="ml-auto text-[10px] accent-label hover:underline cursor-pointer"
            >
              Clear filters
            </button>
          ) : null}
        </div>
      </div>

      {/* Project Cards Grid */}
      <div id="solutions-grid" className="custom-scroll">
        {filtered.length === 0 ? (
          <div className="rounded-xl bg-white/[0.02] border border-white/[0.06] p-5 text-center col-span-full">
            <p className="text-xs text-gray-300">
              No demonstrations matched your search and filters
              {searchQuery.trim() ? (
                <>
                  {" "}for &quot;<span className="text-white font-medium">{searchQuery}</span>&quot;
                </>
              ) : null}
              .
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
              data-project-card={proj.id}
            >
              <div>
                <div className="flex flex-wrap items-center justify-between gap-1.5 mb-1.5">
                  <span className="accent-pill text-[9px] uppercase tracking-wider px-2 py-0.5 rounded font-semibold">
                    {proj.categoryLabel}
                  </span>
                  <div className="flex flex-wrap items-center gap-1">
                    {proj.featured ? (
                      <span
                        className="text-[9px] font-mono-tech text-amber-300 bg-amber-500/10 border border-amber-400/25 px-1.5 py-0.5 rounded"
                        title="Featured project"
                      >
                        ★ Featured
                      </span>
                    ) : null}
                    <span className="text-[9px] font-mono-tech text-gray-400 bg-white/[0.03] border border-white/[0.06] px-1.5 py-0.5 rounded">
                      {proj.status}
                    </span>
                  </div>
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
                  {proj.technologies.length > 3 ? (
                    <span
                      className="px-1.5 py-0.5 rounded bg-white/[0.04] text-[10px] text-gray-400"
                      title={proj.technologies.slice(3).join(", ")}
                    >
                      +{proj.technologies.length - 3}
                    </span>
                  ) : null}
                </div>
                <button
                  type="button"
                  data-open-demo={proj.id}
                  onClick={(e) => onOpenDemo(proj, e.currentTarget)}
                  className="primary-cta w-full py-2 px-3 rounded-lg text-[11px] tracking-wide cursor-pointer flex items-center justify-center gap-1.5"
                  aria-label={`Explore ${proj.title}`}
                >
                  <span>Explore Project</span>
                  <svg
                    className="w-3.5 h-3.5"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth="2"
                    aria-hidden="true"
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
