import type { AccentName } from "@/types";

/** 18 distinct cursor colours, in the spirit of the reference palette. */
export const HUES: readonly string[] = [
  "#ff6b5e",
  "#ffb02e",
  "#ffe14d",
  "#7dff8f",
  "#35e0c2",
  "#4db8ff",
  "#8f93ff",
  "#d07bff",
  "#ff7ac8",
  "#ff8f6b",
  "#ffc85e",
  "#f2f56b",
  "#a6ff9e",
  "#5cebd8",
  "#6fd0ff",
  "#a8afff",
  "#e39bff",
  "#ff9dd8",
];

export const ACCENTS: Record<AccentName, string> = {
  yellow: "#fff313",
  red: "#ff3348",
  mint: "#3dffb0",
  violet: "#a58bff",
};

export const ACCENT_ORDER: AccentName[] = ["yellow", "red", "mint", "violet"];
export const NEUTRAL_ACCENT = "#77777c";
export const SELECTION_BLUE = "#1f9dff";
export const DEFAULT_AGENTS = 18;
export const SPEED_PRESETS = [1, 2, 0.5] as const;

export const AGENT_ROLES = [
  "layout",
  "type",
  "color",
  "copy",
  "motion",
  "pixels",
] as const;

type AgentRole = (typeof AGENT_ROLES)[number];

const ASSIGNED_TASKS: Record<AgentRole, string> = {
  layout: "Wireframes & section layout",
  type: "Headlines & body copy",
  color: "Accent colour & portrait",
  copy: "Microcopy & labels",
  motion: "Transitions & pacing",
  pixels: "Chips, tags & details",
};

export interface AgentDescriptor {
  id: number;
  name: string;
  color: string;
  role: AgentRole | null;
  assignedTask: string;
  /** Deterministic orbit traits so every replay follows the same choreography. */
  phase: number;
  radius: number;
  omega: number;
  startOffset: { x: number; y: number };
  /** Filled in by the engine when a job is assigned. */
  targetPosition: { x: number; y: number } | null;
  duration: number;
}

/**
 * Deterministic agent roster. Each agent keeps the same colour, label, orbit
 * and behaviour on every run — nothing is randomised between renders.
 */
export function createAgentRoster(
  count: number,
  rng: () => number,
  origin: { x: number; y: number },
): AgentDescriptor[] {
  return Array.from({ length: count }, (_, i) => {
    const role = i < AGENT_ROLES.length ? AGENT_ROLES[i] : null;
    const startOffset = { x: (rng() * 2 - 1) * 40, y: (rng() * 2 - 1) * 40 };
    return {
      id: i + 1,
      name: `Agent ${String(i + 1).padStart(2, "0")}`,
      color: HUES[i % HUES.length],
      role,
      assignedTask: role ? ASSIGNED_TASKS[role] : "General builder",
      phase: rng() * Math.PI * 2,
      radius: 0.75 + rng() * 0.5,
      omega: (0.9 + rng() * 0.6) * (rng() < 0.5 ? 1 : -1),
      startOffset,
      targetPosition: origin,
      duration: 1.4 + rng() * 0.8,
    };
  });
}

/** Small, fast, seedable PRNG (Mulberry32). Same seed → same animation. */
export function createRng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export interface ShortcutInfo {
  keys: string[];
  label: string;
  description: string;
}

export const KEYBOARD_SHORTCUTS: ShortcutInfo[] = [
  { keys: ["Space"], label: "Play / pause", description: "Start, pause or resume the build" },
  { keys: ["R"], label: "Replay", description: "Rebuild the whole page from scratch" },
  { keys: ["A"], label: "Slow glide", description: "Slow animation mode (0.5× ↔ 1×)" },
  { keys: ["1", "2", "3"], label: "Speed", description: "1×, 2× or 0.5× playback" },
  { keys: ["M"], label: "Sound", description: "Mute or unmute the build sounds" },
  { keys: ["C"], label: "Accent", description: "Cycle the brand accent colour" },
  { keys: ["H"], label: "Focus mode", description: "Hide or show the agents and HUD" },
];
