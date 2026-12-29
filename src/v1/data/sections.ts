export type SectionKey = "about" | "advisory" | "solutions" | "research" | "skills";

export interface HueConfig {
  hue: number;
  sat: string;
  light: string;
}

/** Palette of lamp colors. Each pull picks a random hue different from the last. */
export const HUES: HueConfig[] = [
  { hue: 42, sat: "94%", light: "56%" },
  { hue: 190, sat: "90%", light: "52%" },
  { hue: 348, sat: "88%", light: "60%" },
  { hue: 156, sat: "84%", light: "48%" },
  { hue: 218, sat: "88%", light: "64%" },
  { hue: 272, sat: "86%", light: "66%" },
  { hue: 18, sat: "94%", light: "58%" },
  { hue: 48, sat: "95%", light: "54%" },
  { hue: 322, sat: "86%", light: "60%" },
  { hue: 172, sat: "86%", light: "48%" },
];

export interface SectionConfig {
  key: SectionKey;
  kicker: string;
  cordLength: number;
  handleOffsetY: number;
  localAnchor: [number, number, number];
}

export const SECTION_ORDER: SectionKey[] = [
  "about",
  "advisory",
  "solutions",
  "research",
  "skills",
];

export const SECTION_CONFIG: Record<SectionKey, SectionConfig> = {
  about: {
    key: "about",
    kicker: "About Manas Kumar Rath • Ph.D.",
    cordLength: 36,
    handleOffsetY: 6,
    localAnchor: [-0.46, -0.34, 0.14],
  },
  advisory: {
    key: "advisory",
    kicker: "Experience & Advisory",
    cordLength: 58,
    handleOffsetY: 6,
    localAnchor: [-0.23, -0.34, 0.24],
  },
  solutions: {
    key: "solutions",
    kicker: "Technology Demonstration Studio",
    cordLength: 82,
    handleOffsetY: 6,
    localAnchor: [0.0, -0.34, 0.28],
  },
  research: {
    key: "research",
    kicker: "Research, Education & YouTube",
    cordLength: 106,
    handleOffsetY: 6,
    localAnchor: [0.23, -0.34, 0.24],
  },
  skills: {
    key: "skills",
    kicker: "Tech Stack & Ecosystem",
    cordLength: 130,
    handleOffsetY: 7,
    localAnchor: [0.46, -0.34, 0.14],
  },
};

export interface CordMeta {
  section: SectionKey;
  hue: number;
  color: string;
  glow: string;
  ariaLabel: string;
  defaultAnchor: { x: number; y: number };
  tooltip: {
    label: string;
    textColor: string;
    borderColor: string;
    translateX: number;
    rectX: number;
    rectWidth: number;
    textX: number;
  };
  handle: {
    rectX: number;
    rectY: number;
    rectWidth: number;
    rectHeight: number;
    rectRx: number;
    strokeWidth: number;
    ring: boolean;
  };
  legend: {
    label: string;
    color: string;
    ring?: boolean;
  };
}

export const CORD_META: Record<SectionKey, CordMeta> = {
  about: {
    section: "about",
    hue: 190,
    color: "#06b6d4",
    glow: "rgba(6, 182, 212, 0.78)",
    ariaLabel: "Pull Cyan cord to open About Manas Kumar Rath",
    defaultAnchor: { x: 129, y: 132 },
    tooltip: {
      label: "ABOUT",
      textColor: "#67e8f9",
      borderColor: "rgba(6,182,212,0.55)",
      translateX: -12,
      rectX: -46,
      rectWidth: 44,
      textX: -24,
    },
    handle: {
      rectX: -1.8,
      rectY: -8,
      rectWidth: 3.6,
      rectHeight: 4,
      rectRx: 1,
      strokeWidth: 0.65,
      ring: false,
    },
    legend: { label: "About", color: "#06b6d4" },
  },
  advisory: {
    section: "advisory",
    hue: 24,
    color: "#f97316",
    glow: "rgba(249, 115, 22, 0.78)",
    ariaLabel: "Pull Orange cord to open Experience and Advisory",
    defaultAnchor: { x: 151, y: 138 },
    tooltip: {
      label: "ADVISORY",
      textColor: "#fdba74",
      borderColor: "rgba(249,115,22,0.55)",
      translateX: -12,
      rectX: -58,
      rectWidth: 56,
      textX: -30,
    },
    handle: {
      rectX: -1.8,
      rectY: -8,
      rectWidth: 3.6,
      rectHeight: 4,
      rectRx: 1,
      strokeWidth: 0.65,
      ring: false,
    },
    legend: { label: "Advisory", color: "#f97316" },
  },
  solutions: {
    section: "solutions",
    hue: 48,
    color: "#facc15",
    glow: "rgba(250, 204, 21, 0.78)",
    ariaLabel: "Pull Yellow cord to open Solutions and Interactive Technology Demos",
    defaultAnchor: { x: 173, y: 144 },
    tooltip: {
      label: "SOLUTIONS",
      textColor: "#fde047",
      borderColor: "rgba(250,204,21,0.55)",
      translateX: 12,
      rectX: 2,
      rectWidth: 60,
      textX: 32,
    },
    handle: {
      rectX: -1.8,
      rectY: -8,
      rectWidth: 3.6,
      rectHeight: 4,
      rectRx: 1,
      strokeWidth: 0.65,
      ring: false,
    },
    legend: { label: "Solutions", color: "#eab308" },
  },
  research: {
    section: "research",
    hue: 156,
    color: "#10b981",
    glow: "rgba(16, 185, 129, 0.78)",
    ariaLabel: "Pull Green cord to open Research, Education and YouTube",
    defaultAnchor: { x: 195, y: 150 },
    tooltip: {
      label: "RESEARCH",
      textColor: "#6ee7b7",
      borderColor: "rgba(16,185,129,0.55)",
      translateX: 12,
      rectX: 2,
      rectWidth: 56,
      textX: 30,
    },
    handle: {
      rectX: -1.8,
      rectY: -8,
      rectWidth: 3.6,
      rectHeight: 4,
      rectRx: 1,
      strokeWidth: 0.65,
      ring: false,
    },
    legend: { label: "Research", color: "#10b981" },
  },
  skills: {
    section: "skills",
    hue: 38,
    color: "#f59e0b",
    glow: "rgba(245, 158, 11, 0.8)",
    ariaLabel: "Pull Gold ring cord to open Tech Stack and Skills",
    defaultAnchor: { x: 217, y: 156 },
    tooltip: {
      label: "SKILLS",
      textColor: "#fcd34d",
      borderColor: "rgba(245,158,11,0.55)",
      translateX: 13,
      rectX: 2,
      rectWidth: 44,
      textX: 24,
    },
    handle: {
      rectX: -2,
      rectY: -9,
      rectWidth: 4,
      rectHeight: 5,
      rectRx: 1,
      strokeWidth: 0.7,
      ring: true,
    },
    legend: { label: "Skills", color: "#f59e0b", ring: true },
  },
};
