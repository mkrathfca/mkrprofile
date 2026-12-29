/**
 * Section copy for the V2 interactive build. Edit freely — components
 * read every heading and note from here.
 */
export const sectionCopy = {
  about: {
    heading: "How I got here",
    visionHeading: "Three-pillar professional vision",
  },
  bench: {
    heading: "On the bench right now",
  },
  stats: {
    placeholderNote: "Placeholder numbers — add real figures in src/data/profile.ts",
  },
  work: {
    heading: "Selected work",
    subReal:
      "Six demonstrations picked from a ten-project studio spanning Industrial IoT telemetry, Generative AI & agentic workflows, analytics, computer vision and STEM robotics.",
    subPlaceholder:
      "Real work will live here — the six cards below are clearly marked placeholders until projects are added.",
  },
  media: {
    heading: "On YouTube",
    subReal:
      "Selected videos and Shorts from four channels — IoT and AI coding builds, STEM tutorials, village culture and Odia bhajans.",
  },
  stack: {
    heading: "What I build with",
    subReal:
      "Foundation models, agentic orchestration, computer vision, full-stack and cloud data platforms — end-to-end from research to cloud.",
    subSample: "A sample toolkit to show the layout — swap in your real tools to make it yours.",
    sampleNote: "Sample toolkit",
  },
  contact: {
    placeholderNote:
      "Contact links are not configured yet. Add your email and social URLs in src/data/profile.ts to show real buttons here.",
    noDirectNote:
      "Direct email and social profiles are not published yet — mkrath.com is the place to connect.",
    replayLabel: "Replay the build",
  },
  footer: {
    backToTop: "Back to top",
  },
} as const;

export const CONTACT_PLACEHOLDER_NOTE = sectionCopy.contact.placeholderNote;
