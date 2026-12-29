export type AccentName = "yellow" | "red" | "mint" | "violet";

export type SocialKey = "github" | "linkedin" | "instagram" | "youtube" | "x";

export type IconKey = "mail" | "globe" | SocialKey;

export type ThumbnailArt = "telemetry" | "cnc" | "rag" | "mmm" | "robot";

export type ProjectCategory =
  | "Industrial IoT"
  | "GenAI & Agentic"
  | "Analytics"
  | "STEM & Robotics";

export interface Stat {
  value: string;
  label: string;
}

export interface CurrentBuild {
  name: string;
  description: string;
  status?: string;
  url?: string;
  placeholder?: boolean;
}

export interface Pillar {
  title: string;
  description: string;
}

export interface TimelineEntry {
  year: string;
  title: string;
  description: string;
  placeholder?: boolean;
}

export interface TechGroup {
  category: string;
  items: string[];
  /** Optional chip to highlight with the accent colour (defaults to the first item). */
  highlight?: string;
}

export interface SocialLinks {
  github: string;
  linkedin: string;
  instagram: string;
  youtube: string;
  x: string;
}

export interface Profile {
  name: string;
  initials: string;
  /** Big outlined word that sits behind the hero. */
  wordmark: string;
  /** Large name plate in the hero, e.g. "MANAS." */
  displayName: string;
  hello: string;
  role: string;
  intro: {
    before: string;
    highlight: string;
    after: string;
  };
  availability: string;
  /** Path inside /public, e.g. "/images/portrait.jpg". Empty string shows the monogram disc. */
  photo: string;
  photoAlt: string;
  portraitTagline: string;
  /** Kicker printed inside the monogram disc when no photo is set. */
  monogramKicker?: string;
  /** Footer pill printed inside the monogram disc when no photo is set. */
  monogramNote?: string;
  email: string;
  /** Public website / primary external link (shown in contact and footer when set). */
  website: string;
  /** Label for the website button (defaults to the host name). */
  websiteLabel?: string;
  social: SocialLinks;
  location: string;
  /** Optional override for the secondary hero button. */
  heroSecondary?: {
    label: string;
    href: string;
  };
  /** true while the stats below are placeholders (shows a small hint). */
  statsArePlaceholders: boolean;
  statistics: Stat[];
  currentlyBuilding: CurrentBuild[];
  /** Three-pillar professional vision shown in the About section. */
  vision: Pillar[];
  bio: {
    placeholder: boolean;
    paragraphs: string[];
    quote: string;
  };
  contact: {
    heading: string;
    sub: string;
    note: string;
  };
  footerTagline: string;
  accent: AccentName;
  /** Words the cursor swarm spells at the end of the build. Use "♥" for the heart glyph. */
  finale: string[];
  agents: number;
  sound: boolean;
  autostart: boolean;
}

export interface ContactLink {
  key: IconKey;
  label: string;
  href: string;
  external: boolean;
}

export interface ProjectLink {
  key: "github" | "demo" | "docs";
  label: string;
  href: string;
}

export interface Project {
  id: string;
  name: string;
  category: ProjectCategory;
  description: string;
  technologies: string[];
  /** Optional showcase status, e.g. "Simulated Telemetry" — never invented. */
  status?: string;
  /** Optional screenshot in /public/images. When empty, the animated line-art thumbnail is used. */
  image?: string;
  github?: string;
  demo?: string;
  docs?: string;
  /** Which animated line-art thumbnail to use when no image is provided. */
  art?: ThumbnailArt;
  placeholder?: boolean;
}

export type BuildKind = "box" | "text" | "mega";

export type BuildStatus =
  | "Ready"
  | "Scanning"
  | "Building"
  | "Touring"
  | "Manual"
  | "Paused"
  | "Gliding"
  | "Done"
  | "Built";

export interface HudState {
  status: BuildStatus;
  done: number;
  total: number;
  agents: number;
  started: boolean;
  paused: boolean;
  finished: boolean;
  autoOn: boolean;
  slow: boolean;
  speed: number;
  soundOn: boolean;
  clean: boolean;
}
