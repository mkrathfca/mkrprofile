import type { Profile } from "@/types";
import { SOURCE_SITE, visionPillars } from "@/data/expertise";
import { SCHOLAR_PROFILE } from "@/data/media";

/**
 * V2 (interactive build at `/v2`) — all personal content for the hero, about,
 * contact and finale lives here. Details are taken from Manas Kumar Rath's
 * public portfolio at https://www.mkrath.com/.
 *
 * Direct email and social profiles are not published on the source site, so
 * those fields stay empty and every empty link is skipped automatically.
 */
export const profile: Profile = {
  name: "Manas Kumar Rath",
  initials: "MKR",

  // ── Hero ────────────────────────────────────────────────────────────────
  wordmark: "ADVISOR",
  displayName: "MANAS.",
  hello: "Hello, I'm",
  role: "AI & Technology Advisor · GenAI & Agentic AI Consultant",
  intro: {
    before: "I design practical, scalable ",
    highlight: "AI and analytical architectures",
    after:
      " across enterprise AI, industrial telemetry, computer vision and STEM education.",
  },
  availability: "Ph.D. · 20+ years in R&D",

  // No portrait was published on the source site, so the designed "MKR"
  // monogram disc is used. Set photo: "/images/portrait.jpg" to use a photo.
  photo: "",
  photoAlt: "Portrait of Manas Kumar Rath",
  portraitTagline: "AI Advisor · Researcher · Educator",
  monogramKicker: "AI & Technology Advisor",
  monogramNote: "Ph.D. · 20+ Years R&D",

  // ── Contact ─────────────────────────────────────────────────────────────
  // Only real values are turned into links — empty fields are skipped.
  email: "",
  website: SOURCE_SITE,
  websiteLabel: "Visit mkrath.com",
  social: {
    github: "",
    linkedin: "",
    instagram: "",
    youtube: "",
    x: "",
  },
  location: "",

  // Secondary hero button: open the V2 advisory brief.
  heroSecondary: { label: "V2 advisory brief", href: "/v2/advisor" },

  // ── Stats (verified facts from mkrath.com) ──────────────────────────────
  statsArePlaceholders: false,
  statistics: [
    { value: "Ph.D.", label: "Computer Science" },
    { value: "3", label: "Master's degrees" },
    { value: "20+", label: "Years in higher education & R&D" },
    { value: "10", label: "Interactive demos" },
  ],

  // ── On the bench right now — current focus areas ────────────────────────
  currentlyBuilding: [
    {
      name: "Technology Demonstration Studio",
      description:
        "Ten interactive demos spanning Industrial IoT telemetry, Generative AI, analytics, computer vision and STEM robotics.",
      status: "10 demos",
      url: SOURCE_SITE,
    },
    {
      name: "Enterprise AI Advisory",
      description:
        "AI strategy roadmaps, Generative AI solution architecture, agentic workflows and RAG knowledge systems at Brandscapes Worldwide.",
      status: "Current role",
    },
    {
      name: "Research Profile on Google Scholar",
      description: SCHOLAR_PROFILE.description,
      status: "Research",
      url: SCHOLAR_PROFILE.url,
    },
  ],

  // ── Vision pillars (shown in About) ─────────────────────────────────────
  vision: visionPillars,

  // ── About ───────────────────────────────────────────────────────────────
  bio: {
    placeholder: false,
    paragraphs: [
      "I'm Manas Kumar Rath — an AI & Technology Advisor and Generative AI & Agentic AI Consultant associated full-time with Brandscapes Worldwide. My background runs across Computer Science, Electronics, Software Engineering and Industrial IoT, and I use it to design practical, scalable AI and analytical architectures.",
      "Alongside that advisory work, I have spent more than 20 years in higher education, teaching, research mentoring and interdisciplinary technology education — spanning AI/ML, deep learning, computer vision, embedded systems and Intelligent Transportation Systems.",
      "Today my work brings those threads together: AI strategy roadmaps, agentic workflows, RAG and document intelligence, industrial telemetry, advanced analytics and hands-on STEM education — from feasibility PoCs to scalable architectures.",
    ],
    quote:
      "Focused on understanding the underlying problem before recommending technology—evaluating emerging AI platforms, designing appropriate solution architectures, and ensuring practical, scalable implementation.",
  },

  // ── Contact copy ────────────────────────────────────────────────────────
  contact: {
    heading: "Let's build what's next.",
    sub: "Have an AI, analytics or industrial technology challenge in mind? Connect through the live site to talk advisory, solution architecture, feasibility PoCs or technical mentoring.",
    note: "This page was assembled live by 18 cursors. Press R to watch it again, A for a slow glide.",
  },
  footerTagline: "Bridging AI research, industrial telemetry & enterprise innovation.",

  // ── Signature animation ─────────────────────────────────────────────────
  accent: "yellow", // yellow | red | mint | violet
  finale: ["MANAS", "♥", "LET'S BUILD"],
  agents: 18,
  sound: true,
  autostart: false,
};
