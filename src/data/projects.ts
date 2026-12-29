import type { Project, ThumbnailArt } from "@/types";
import { getDemo } from "@/data/demos";

/**
 * The V2 interactive build shows six featured cards selected from the ten
 * interactive demos in `src/data/demos.ts` — one per remaining studio category,
 * with extra Industrial IoT and GenAI depth. Titles, summaries, statuses and
 * technology tags are taken verbatim from https://www.mkrath.com/.
 *
 * The demos don't have individual public URLs (they run inside the live
 * studio), so no per-card links are invented. Change `SELECTED` to swap cards.
 */
const SELECTED: Array<{ id: string; art: ThumbnailArt }> = [
  { id: "seal-pot", art: "telemetry" },
  { id: "cnc", art: "cnc" },
  { id: "multi-kb-rag", art: "rag" },
  { id: "agentic-workflow", art: "rag" },
  { id: "mmm-roi", art: "mmm" },
  { id: "stem-robotics-lab", art: "robot" },
];

export const projects: Project[] = SELECTED.map(({ id, art }) => {
  const demo = getDemo(id);
  return {
    id: demo.id,
    name: demo.title,
    category: demo.category,
    description: demo.summary,
    technologies: demo.technologies,
    status: demo.status,
    art,
  };
});
