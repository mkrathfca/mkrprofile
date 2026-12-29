import { ArrowUpRight } from "lucide-react";
import { profile } from "@/data/profile";
import { sectionCopy } from "@/data/content";
import { safeHref } from "@/lib/utils";
import { ScrollLink } from "./ui/ScrollLink";

/** "On the bench right now" list of current builds, experiments and learning. */
export function CurrentlyBuilding() {
  const items = profile.currentlyBuilding;
  if (items.length === 0) return null;

  return (
    <aside className="now" aria-label={sectionCopy.bench.heading}>
      <h2 data-b="text">{sectionCopy.bench.heading}</h2>
      <ul>
        {items.map((item, index) => {
          const href = item.url ? safeHref(item.url) : null;
          const tag = item.placeholder ? "Placeholder" : item.status;
          return (
            <li key={`${item.name}-${index}`} data-b="box">
              <strong data-b="text">
                {item.name}
                {tag ? <em className="now-tag">{tag}</em> : null}
              </strong>
              <span data-b="text">{item.description}</span>
              {href ? (
                <ScrollLink className="now-link" href={href} data-b="text">
                  Take a look
                  <ArrowUpRight aria-hidden="true" />
                </ScrollLink>
              ) : null}
            </li>
          );
        })}
      </ul>
    </aside>
  );
}
