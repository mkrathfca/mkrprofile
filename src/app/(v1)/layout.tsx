import type { ReactNode } from "react";
import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { SOURCE_SITE } from "@/data/expertise";
import { SCHOLAR_PROFILE, YOUTUBE_CHANNELS } from "@/data/media";
import { SITE_URL } from "@/lib/site";
import "./v1.css";

const v1Serif = localFont({
  src: [
    {
      path: "../fonts/CormorantGaramond-latin.woff2",
      weight: "300 700",
      style: "normal",
    },
    {
      path: "../fonts/CormorantGaramond-Italic-latin.woff2",
      weight: "300 700",
      style: "italic",
    },
  ],
  variable: "--font-v1-serif",
  display: "swap",
  preload: true,
  fallback: ["Georgia", "serif"],
  adjustFontFallback: false,
});

const v1Sans = localFont({
  src: "../fonts/Inter-latin.woff2",
  variable: "--font-v1-inter",
  weight: "100 900",
  style: "normal",
  display: "swap",
  preload: true,
  fallback: ["system-ui", "-apple-system", "Segoe UI", "sans-serif"],
  adjustFontFallback: false,
});

const v1Mono = localFont({
  src: "../fonts/JetBrainsMono-latin.woff2",
  variable: "--font-v1-mono",
  weight: "100 800",
  style: "normal",
  display: "swap",
  preload: true,
  fallback: ["ui-monospace", "SFMono-Regular", "Menlo", "monospace"],
  adjustFontFallback: false,
});

const V1_TITLE =
  "Manas Rath — AI & Technology Advisor | Generative AI, Agentic AI, Industrial IoT & Digital Innovation";
const V1_DESCRIPTION =
  "Think. Architect. Build. Demonstrate. Bridging Artificial Intelligence, Industrial Intelligence, Research and Technology Innovation to Build Practical, Intelligent Solutions. Explore 22 interactive demonstrations across Industrial IoT, Generative & Agentic AI, business analytics, robotics and embedded systems — plus the Knowledge Hub, Google Scholar profile and YouTube contributions of Manas Kumar Rath.";
const V1_OG_ALT =
  "Manas Kumar Rath — AI & Technology Advisor portfolio card with the Think. Architect. Build. Demonstrate. tagline across Generative AI, Agentic AI, Industrial IoT and digital innovation.";
const V1_KEYWORDS = [
  "Manas Rath",
  "Manas Kumar Rath",
  "AI & Technology Advisor",
  "Generative AI",
  "Agentic AI",
  "Industrial IoT",
  "Smart Manufacturing",
  "RAG",
  "Business Analytics",
  "Embedded Systems",
  "Robotics",
  "STEM Education",
  "Digital Innovation",
  "Brandscapes Worldwide",
  "mkrath.com",
];

const V1_JSON_LD = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      url: `${SITE_URL}/`,
      name: "Manas Rath — AI & Technology Advisor",
      description: V1_DESCRIPTION,
      inLanguage: "en",
      publisher: { "@id": `${SITE_URL}/#person` },
    },
    {
      "@type": "ProfilePage",
      "@id": `${SITE_URL}/#profilepage`,
      url: `${SITE_URL}/`,
      name: V1_TITLE,
      isPartOf: { "@id": `${SITE_URL}/#website` },
      mainEntity: { "@id": `${SITE_URL}/#person` },
    },
    {
      "@type": "Person",
      "@id": `${SITE_URL}/#person`,
      name: "Manas Kumar Rath",
      alternateName: "Manas Rath",
      url: `${SITE_URL}/`,
      jobTitle:
        "AI & Technology Advisor — Generative AI, Agentic AI & Industrial IoT Consultant",
      description:
        "AI & Technology Advisor and Generative AI & Agentic AI Consultant associated full-time with Brandscapes Worldwide, with a multidisciplinary background across Computer Science, Electronics, Software Engineering and Industrial IoT. Designs practical, scalable AI, analytics and industrial IoT architectures.",
      worksFor: {
        "@type": "Organization",
        name: "Brandscapes Worldwide",
      },
      sameAs: [
        SOURCE_SITE,
        SCHOLAR_PROFILE.url,
        ...YOUTUBE_CHANNELS.map((channel) => channel.url),
      ],
      knowsAbout: [
        "Generative AI",
        "Agentic AI",
        "Retrieval-Augmented Generation",
        "Industrial IoT",
        "Smart Manufacturing",
        "Business Analytics and Optimisation",
        "Embedded Systems",
        "Robotics",
        "STEM Education",
      ],
      hasCredential: [
        {
          "@type": "EducationalOccupationalCredential",
          credentialCategory: "degree",
          name: "Ph.D. in Computer Science",
        },
        {
          "@type": "EducationalOccupationalCredential",
          credentialCategory: "degree",
          name: "Master of Computer Applications (MCA)",
        },
        {
          "@type": "EducationalOccupationalCredential",
          credentialCategory: "degree",
          name: "M.Tech. in Computer Science",
        },
        {
          "@type": "EducationalOccupationalCredential",
          credentialCategory: "degree",
          name: "M.Sc. in Electronics",
        },
      ],
    },
  ],
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: V1_TITLE,
  description: V1_DESCRIPTION,
  applicationName: "Manas Kumar Rath — AI & Technology Advisor",
  authors: [{ name: "Manas Kumar Rath", url: SITE_URL }],
  creator: "Manas Kumar Rath",
  publisher: "Manas Kumar Rath",
  keywords: V1_KEYWORDS,
  category: "technology",
  alternates: { canonical: "/" },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  icons: {
    icon: [{ url: "/favicon.svg", type: "image/svg+xml" }],
    shortcut: [{ url: "/favicon.svg", type: "image/svg+xml" }],
    apple: [{ url: "/favicon.svg", type: "image/svg+xml" }],
  },
  openGraph: {
    type: "website",
    url: "/",
    siteName: "Manas Kumar Rath — AI & Technology Advisor",
    title: V1_TITLE,
    description: V1_DESCRIPTION,
    locale: "en_US",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: V1_OG_ALT,
        type: "image/png",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: V1_TITLE,
    description: V1_DESCRIPTION,
    images: [
      {
        url: "/og-image.png",
        alt: V1_OG_ALT,
      },
    ],
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#08090a",
  colorScheme: "dark",
};

export default function V1RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html
      lang="en"
      className={`${v1Serif.variable} ${v1Sans.variable} ${v1Mono.variable}`}
    >
      <body>
        <script
          type="application/ld+json"
          // Structured data mirrors the visible portfolio profile only.
          dangerouslySetInnerHTML={{ __html: JSON.stringify(V1_JSON_LD) }}
        />
        {children}
      </body>
    </html>
  );
}
