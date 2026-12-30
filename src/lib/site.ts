import { profile } from "@/data/profile";

function resolveSiteUrl(): string {
  const explicit = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (explicit) return explicit.replace(/\/+$/, "");

  // Vercel exposes these automatically at build time, so canonical/OG/sitemap
  // URLs are correct with no manual environment variables.
  const vercelHost =
    process.env.VERCEL_PROJECT_PRODUCTION_URL?.trim() || process.env.VERCEL_URL?.trim();
  if (vercelHost) {
    const host = vercelHost.replace(/^https?:\/\//, "").replace(/\/+$/, "");
    return `https://${host}`;
  }

  return "http://localhost:3000";
}

/**
 * Canonical site URL, in priority order:
 * NEXT_PUBLIC_SITE_URL → Vercel production domain → Vercel deployment URL → localhost.
 */
export const SITE_URL = resolveSiteUrl();

export const SITE_NAME = `${profile.name} — AI & Technology Advisor`;

export const HOME_TITLE = `${profile.name} — AI & Technology Advisor & GenAI Consultant`;
export const HOME_OG_ALT =
  "Manas Kumar Rath — AI & Technology Advisor. Dark interactive portfolio hero with a giant outlined ADVISOR wordmark and a bright yellow accent.";
export const ADVISOR_OG_ALT =
  "Manas Kumar Rath — Advisory Brief. Warm editorial cover with the title AI & Technology Advisor, three-pillar vision and credential ledger.";

export const SITE_DESCRIPTION =
  "Portfolio of Manas Kumar Rath — AI & Technology Advisor and Generative AI & Agentic AI Consultant. Explore interactive Industrial IoT, GenAI and analytics demos, selected YouTube contributions and the advisory brief.";

export const ADVISOR_TITLE = "Advisory Brief — Manas Kumar Rath";
export const ADVISOR_DESCRIPTION =
  "Advisory brief for Manas Kumar Rath — AI & Technology Advisor and Generative AI & Agentic AI Consultant associated with Brandscapes Worldwide. Strategy, solution architecture, applied research, media and 10 interactive demos.";

export const NAV_SECTIONS = [
  { id: "about", label: "About" },
  { id: "work", label: "Work" },
  { id: "media", label: "Media" },
  { id: "stack", label: "Stack" },
  { id: "contact", label: "Contact" },
] as const;

export const ADVISOR_NAV = [
  { id: "profile", label: "Profile" },
  { id: "vision", label: "Vision" },
  { id: "advisory", label: "Advisory" },
  { id: "studio", label: "Studio" },
  { id: "research", label: "Research" },
  { id: "media", label: "Media" },
  { id: "stack", label: "Stack" },
] as const;

export const KEYWORDS = [
  "Manas Kumar Rath",
  "Manas Rath",
  "AI & Technology Advisor",
  "Generative AI consultant",
  "Agentic AI consultant",
  "AI strategy",
  "RAG",
  "LangGraph",
  "Industrial IoT",
  "SCADA telemetry",
  "Predictive maintenance",
  "Business analytics",
  "STEM education",
  "Google Scholar",
  "YouTube",
  "Odia bhajan",
  "Brandscapes Worldwide",
  "mkrath.com",
];
