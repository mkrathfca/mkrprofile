"use client";

import { useMemo, useState } from "react";
import { ChevronDown } from "lucide-react";
import { DEMO_CATEGORIES, demos } from "@/data/demos";
import type { ProjectCategory } from "@/types";
import { cn } from "@/lib/utils";

type Filter = "All" | ProjectCategory;

const FILTERS: Filter[] = ["All", ...DEMO_CATEGORIES];

/**
 * The V2 advisory brief's Technology Demonstration Studio: all ten real
 * demos from mkrath.com, filterable by category. Every card is server-rendered under the
 * default "All" filter, so the full studio is readable without JavaScript.
 */
export function StudioGallery() {
  const [filter, setFilter] = useState<Filter>("All");

  const counts = useMemo(() => {
    const map = new Map<Filter, number>([["All", demos.length]]);
    for (const category of DEMO_CATEGORIES) {
      map.set(
        category,
        demos.filter((demo) => demo.category === category).length,
      );
    }
    return map;
  }, []);

  const visible = useMemo(
    () => (filter === "All" ? demos : demos.filter((demo) => demo.category === filter)),
    [filter],
  );

  return (
    <div className="adv-studio">
      <div className="adv-studio-bar">
        <div
          className="adv-filters"
          role="group"
          aria-label="Filter demonstrations by category"
        >
          {FILTERS.map((item) => (
            <button
              key={item}
              type="button"
              className={cn("adv-filter", filter === item && "is-active")}
              aria-pressed={filter === item}
              onClick={() => setFilter(item)}
            >
              {item}
              <span aria-hidden="true">{counts.get(item) ?? 0}</span>
            </button>
          ))}
        </div>
        <p className="adv-count" role="status" aria-live="polite">
          Showing <b>{visible.length}</b> of {demos.length} demonstrations
        </p>
      </div>

      <div className="adv-demos">
        {visible.map((demo) => {
          const index = demos.findIndex((item) => item.id === demo.id) + 1;
          return (
            <article className="adv-demo" key={demo.id}>
              <header className="adv-demo-top">
                <span className="adv-demo-num" aria-hidden="true">
                  {String(index).padStart(2, "0")}
                </span>
                <span className="adv-demo-cat">{demo.category}</span>
                <span className="adv-demo-status">{demo.status}</span>
              </header>

              <h3>{demo.title}</h3>
              <p className="adv-demo-sum">{demo.summary}</p>

              <ul className="adv-demo-uses">
                {demo.useCases.map((useCase) => (
                  <li key={useCase}>{useCase}</li>
                ))}
              </ul>

              <div className="adv-demo-tags" aria-label="Technologies">
                {demo.technologies.map((tech) => (
                  <span key={tech}>{tech}</span>
                ))}
              </div>

              <details className="adv-flow">
                <summary>
                  Data flow
                  <ChevronDown aria-hidden="true" />
                </summary>
                <ol>
                  {demo.dataFlow.map((step, stepIndex) => (
                    <li key={step}>
                      <span aria-hidden="true">{String(stepIndex + 1).padStart(2, "0")}</span>
                      {step}
                    </li>
                  ))}
                </ol>
              </details>
            </article>
          );
        })}
      </div>
    </div>
  );
}
