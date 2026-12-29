import type { ReactNode } from "react";
import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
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
  "Manas Kumar Rath — AI & Technology Advisor | Generative & Agentic AI Consultant";
const V1_DESCRIPTION =
  "Interactive 3D desk-lamp portfolio of Manas Kumar Rath — AI & Technology Advisor and Generative AI & Agentic AI Consultant. Pull a cord to explore experience, advisory, 10 interactive IIoT, GenAI, analytics and STEM demonstrations, his Google Scholar profile and YouTube contributions.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: V1_TITLE,
  description: V1_DESCRIPTION,
  applicationName: "Manas Kumar Rath",
  authors: [{ name: "Manas Kumar Rath", url: SITE_URL }],
  creator: "Manas Kumar Rath",
  alternates: { canonical: "/" },
  icons: {
    icon: [{ url: "/favicon.svg", type: "image/svg+xml" }],
    shortcut: [{ url: "/favicon.svg", type: "image/svg+xml" }],
    apple: [{ url: "/favicon.svg", type: "image/svg+xml" }],
  },
  openGraph: {
    type: "website",
    url: "/",
    siteName: "Manas Kumar Rath",
    title: V1_TITLE,
    description: V1_DESCRIPTION,
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title: V1_TITLE,
    description: V1_DESCRIPTION,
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
      <body>{children}</body>
    </html>
  );
}
