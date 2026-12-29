import type { Metadata } from "next";
import { Hero } from "@/components/Hero";
import { About } from "@/components/About";
import { Projects } from "@/components/Projects";
import { Media } from "@/components/Media";
import { TechStack } from "@/components/TechStack";
import { Contact } from "@/components/Contact";
import { Footer } from "@/components/Footer";
import { AgentLayer } from "@/components/agent/AgentLayer";
import {
  HOME_OG_ALT,
  HOME_TITLE,
  SITE_DESCRIPTION,
  SITE_NAME,
} from "@/lib/site";

export const metadata: Metadata = {
  title: { absolute: HOME_TITLE },
  description: SITE_DESCRIPTION,
  alternates: { canonical: "/v2" },
  openGraph: {
    type: "website",
    url: "/v2",
    siteName: SITE_NAME,
    title: HOME_TITLE,
    description: SITE_DESCRIPTION,
    locale: "en_US",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: HOME_OG_ALT,
        type: "image/png",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: HOME_TITLE,
    description: SITE_DESCRIPTION,
    images: [{ url: "/og-image.png", alt: HOME_OG_ALT }],
  },
};

export default function HomePage() {
  return (
    <>
      <main id="main">
        <Hero />
        <About />
        <Projects />
        <Media />
        <TechStack />
        <Contact />
      </main>
      <Footer />
      {/* Tool layer lives outside <main> so HUD / help stay usable while
          unbuilt page layers are still inert. */}
      <AgentLayer />
    </>
  );
}
