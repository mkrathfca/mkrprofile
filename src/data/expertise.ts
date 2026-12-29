import type { Pillar } from "@/types";
import { SCHOLAR_PROFILE } from "@/data/media";

/**
 * Verified professional content for Manas Kumar Rath, sourced from the public
 * portfolio at https://www.mkrath.com/. Shared by both portfolio versions:
 *  - V1 (3D desk-lamp portfolio at `/`)
 *  - V2 (interactive build at `/v2`, advisory brief at `/v2/advisor`)
 *
 * Nothing in this file is invented. Direct email / social URLs were not
 * published on the source site, so they are intentionally left out.
 */

export const SOURCE_SITE = "https://www.mkrath.com/";
export const SOURCE_HOST = "mkrath.com";

export const ADVISOR_NAME = "Manas Kumar Rath";
export const ADVISOR_ROLE = "AI & Technology Advisor";
export const ADVISOR_SPECIALISM = "Generative AI & Agentic AI Consultant";
export const ADVISOR_ORG = "Brandscapes Worldwide";

/** Exact positioning statement from the source site. */
export const POSITIONING = "Bridging AI research, industrial telemetry & enterprise innovation.";

/** Exact biography paragraph from the source site. */
export const BIO =
  "Manas Kumar Rath is an AI & Technology Advisor and Generative AI & Agentic AI Consultant associated full-time with Brandscapes Worldwide. With a multidisciplinary background across Computer Science, Electronics, Software Engineering, and Industrial IoT, he designs practical, scalable AI and analytical architectures.";

export interface Credential {
  value: string;
  label: string;
  detail: string;
}

export const credentials: Credential[] = [
  { value: "Ph.D.", label: "Computer Science", detail: "AI & research" },
  { value: "3", label: "Master's degrees", detail: "MCA · M.Tech · M.Sc Electronics" },
  { value: "20+", label: "Years", detail: "Higher education & R&D" },
  { value: "10", label: "Interactive demos", detail: "IIoT · GenAI · Analytics · STEM" },
];

export const qualifications = [
  { title: "Ph.D. in Computer Science", meta: "AI & Research" },
  { title: "MCA & M.Tech.", meta: "Computer Science" },
  { title: "M.Sc.", meta: "Electronics" },
];

export const visionPillars: Pillar[] = [
  {
    title: "Intelligent Business Transformation",
    description:
      "Applying Generative AI, Agentic AI, advanced analytics, and intelligent automation to improve business processes and decision-making.",
  },
  {
    title: "Technology-Driven Innovation",
    description:
      "Combining software engineering, AI, computer vision, and industrial intelligence to create scalable solutions for complex real-world problems.",
  },
  {
    title: "Knowledge & Technology Empowerment",
    description:
      "Promoting research, practical learning, STEM education, and AI literacy across academic and technical communities.",
  },
];

export const leadershipNote =
  "More than 20 years in higher education, teaching, research, academic mentoring, and interdisciplinary technology education—bridging foundational theory, engineering rigor, and practical implementation.";

export const focusAreas = [
  "Generative & Agentic AI",
  "Industrial IoT & Telemetry",
  "RAG & Document Intelligence",
  "Computer Vision & ITS",
  "Advanced Analytics",
  "STEM & AI Education",
];

export interface ExperienceEntry {
  role: string;
  org: string;
  badge: string;
  description: string;
}

export const experience: ExperienceEntry[] = [
  {
    role: "AI & Technology Advisor / Consultant",
    org: "Brandscapes Worldwide · Full-Time Association",
    badge: "Current Role",
    description:
      "Contributing to AI, analytics, and technology initiatives: AI strategy roadmaps, Generative AI solution architecture, Agentic workflow design, RAG knowledge systems, PoC development, and technical mentoring.",
  },
  {
    role: "Higher Education, Research & Mentoring",
    org: "20+ Years of Academic & Research Experience",
    badge: "Academia",
    description:
      "Teaching, research guidance, and interdisciplinary technology education spanning Computer Science, AI/ML, Deep Learning, Computer Vision, Electronics, Embedded Systems, and Intelligent Transportation Systems.",
  },
  {
    role: "Software Engineering & Systems Foundation",
    org: "Application Architecture & Infrastructure Engineering",
    badge: "Engineering",
    description:
      "Strong foundation in object-oriented programming, Python, Java, C++, system-level engineering, REST APIs, database integration, and enterprise application architecture.",
  },
];

export const advisoryCapabilities = [
  "AI & GenAI Strategy",
  "Agentic Workflows",
  "RAG & Knowledge AI",
  "Advanced Analytics",
  "Industrial IoT & SCADA",
  "Computer Vision R&D",
  "Feasibility & PoC Design",
  "Technical Mentoring",
];

export const advisoryApproach =
  "Focused on understanding the underlying problem before recommending technology—evaluating emerging AI platforms, designing appropriate solution architectures, and ensuring practical, scalable implementation.";

export interface ResearchStream {
  title: string;
  tag: string;
  description: string;
  /** Technologies named on the source site, when applicable. */
  tech?: string[];
  /** External profile link, when the stream points to a public research record. */
  url?: string;
  linkLabel?: string;
}

export const researchStreams: ResearchStream[] = [
  {
    title: SCHOLAR_PROFILE.label,
    tag: "Research Profile",
    description: SCHOLAR_PROFILE.description,
    url: SCHOLAR_PROFILE.url,
    linkLabel: "View Google Scholar profile",
  },
  {
    title: "Deep Learning & Applied AI Research",
    tag: "Applied AI",
    description:
      "Applied research across deep learning, NLP abstractive summarisation, recommendation systems, music generation and reinforcement learning — bridging theory and real-world systems.",
    tech: [
      "Deep Learning",
      "NLP",
      "Recommendation",
      "Music Generation",
      "Reinforcement Learning",
    ],
  },
  {
    title: "AI Training Workshops, STEM Robotics & Computational Thinking",
    tag: "Education",
    description:
      "Resource person for Hands-on Training on AI for Interdisciplinary Research (7–11 April 2026) and creator of hands-on robotics & IoT learning activities (PictoBlox, Scratch, Python, sensor-based projects).",
    tech: ["PictoBlox", "Scratch", "Python"],
  },
];

export const researchInterests = [
  "Industrial IoT & telemetry",
  "Deep learning & neural networks",
  "NLP & abstractive summarisation",
  "Recommendation & music generation",
  "Reinforcement learning & applied AI",
];

export const stemDemos = [
  "Light-following robots & sensor-guided platforms",
  "Automatic morning & laser security alarm systems",
  "Touch-based alert systems & embedded electronics",
  "Computational thinking via Scratch, PictoBlox & Python",
];

export interface StackGroup {
  label: string;
  items: string[];
  /** One chip per group highlighted with the accent colour in the V2 build. */
  highlight: string;
}

/** Complete technical matrix from the source site's Tech Stack & Ecosystem panel. */
export const stackGroups: StackGroup[] = [
  {
    label: "LLMs, Agentic & Local AI",
    items: [
      "OpenAI",
      "Google Gemini",
      "Mistral",
      "Azure AI Foundry",
      "Google Vertex AI",
      "LangChain",
      "LangGraph",
      "Tool Calling",
      "Structured Outputs",
      "OLLAMA",
      "LM Studio",
    ],
    highlight: "LangGraph",
  },
  {
    label: "Vector DBs & Document Intelligence",
    items: [
      "FAISS",
      "Qdrant",
      "ChromaDB",
      "Weaviate",
      "Supabase",
      "PgVector",
      "Mistral OCR",
      "LlamaParse",
      "SentenceTransformers",
    ],
    highlight: "FAISS",
  },
  {
    label: "Full-Stack, Cloud & Data Platforms",
    items: [
      "ReactJS",
      "React with Vite",
      "Python",
      "Django",
      "Streamlit",
      "Java",
      "C++",
      "SQLite",
      "Cloudflare D1",
      "Microsoft Azure",
      "GCP",
      "Docker",
      "Microsoft Fabric",
      "Databricks",
      "Snowflake",
      "Amazon Redshift",
    ],
    highlight: "Python",
  },
  {
    label: "Computer Vision, IIoT & STEM",
    items: [
      "PyTorch",
      "TensorFlow",
      "Hugging Face",
      "DeepLabV3+",
      "MiDaS",
      "SCADA Telemetry",
      "Sensor Integration",
      "Scratch",
      "PictoBlox",
      "Robotics",
    ],
    highlight: "PyTorch",
  },
];

export const stackSummary =
  "Foundation models, agentic orchestration, computer vision, full-stack & cloud data platforms.";
