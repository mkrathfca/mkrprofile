import { profile } from "@/data/profile";
import { sectionCopy } from "@/data/content";

/** Compact statistics strip along the bottom of the hero. */
export function Stats() {
  const stats = profile.statistics;
  if (stats.length === 0) return null;

  return (
    <div className="stats" data-block>
      {stats.map((stat, index) => (
        <div className="stat" data-b="box" key={`${stat.label}-${index}`}>
          <b>{stat.value}</b>
          <span>{stat.label}</span>
        </div>
      ))}
      {profile.statsArePlaceholders ? (
        <p className="ph-note stats-note" data-b="text">
          {sectionCopy.stats.placeholderNote}
        </p>
      ) : null}
    </div>
  );
}
