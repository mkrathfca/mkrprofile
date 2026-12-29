import type { TechGroup } from "@/types";
import { stackGroups } from "@/data/expertise";

/**
 * Real toolkit from the Tech Stack & Ecosystem panel at https://www.mkrath.com/.
 * Groups map onto the four-column matrix on the V2 advisory brief and the
 * typographic chip list on the V2 interactive build.
 */
export const techStackIsSample = false;

const LABELS: Record<string, string> = {
  "LLMs, Agentic & Local AI": "LLMs & Agentic AI",
  "Vector DBs & Document Intelligence": "Vector DBs & RAG",
  "Full-Stack, Cloud & Data Platforms": "Full-Stack & Cloud",
  "Computer Vision, IIoT & STEM": "Vision, IIoT & STEM",
};

export const technologies: TechGroup[] = stackGroups.map((group) => ({
  category: LABELS[group.label] ?? group.label,
  items: group.items,
  highlight: group.highlight,
}));
