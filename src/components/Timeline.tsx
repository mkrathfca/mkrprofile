import { timeline } from "@/data/timeline";

/** Chronological milestone list. Entries flagged placeholder are visibly tagged. */
export function Timeline() {
  if (timeline.length === 0) return null;

  return (
    <ol className="time" data-block aria-label="Milestones">
      {timeline.map((entry, index) => (
        <li key={`${entry.year}-${index}`} data-b="box">
          <b data-b="text">{entry.year}</b>
          <span data-b="text">
            <strong className="t-title">{entry.title}</strong>
            {entry.description}
            {entry.placeholder ? <em className="t-ph">Placeholder</em> : null}
          </span>
        </li>
      ))}
    </ol>
  );
}
