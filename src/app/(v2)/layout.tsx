import type { ReactNode } from "react";
import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "../globals.css";
import { profile } from "@/data/profile";
import { HOME_TITLE, KEYWORDS, SITE_DESCRIPTION, SITE_NAME, SITE_URL } from "@/lib/site";

const bigShoulders = localFont({
  src: "../fonts/BigShouldersDisplay-latin.woff2",
  variable: "--font-big-shoulders",
  weight: "100 900",
  style: "normal",
  display: "swap",
  preload: true,
  fallback: ["Arial Narrow", "Impact", "sans-serif"],
  adjustFontFallback: false,
});

const bricolage = localFont({
  src: "../fonts/BricolageGrotesque-latin.woff2",
  variable: "--font-bricolage",
  weight: "200 800",
  style: "normal",
  display: "swap",
  preload: true,
  fallback: ["system-ui", "-apple-system", "Segoe UI", "sans-serif"],
  adjustFontFallback: false,
});

/**
 * V2 root layout. Each route (the interactive build at `/v2` and the advisory
 * brief at `/v2/advisor`) adds its own canonical URL, Open Graph and Twitter
 * overrides in its page file.
 */
export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: HOME_TITLE,
    template: `%s — ${profile.name}`,
  },
  description: SITE_DESCRIPTION,
  applicationName: SITE_NAME,
  authors: [{ name: profile.name, url: SITE_URL }],
  creator: profile.name,
  publisher: profile.name,
  keywords: KEYWORDS,
  category: "technology",
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  icons: {
    icon: [{ url: "/favicon.svg", type: "image/svg+xml" }],
    shortcut: [{ url: "/favicon.svg", type: "image/svg+xml" }],
    apple: [{ url: "/favicon.svg", type: "image/svg+xml" }],
  },
  formatDetection: { telephone: false, address: false, email: false },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#050506",
  colorScheme: "dark",
};

/** Without JavaScript the agents never run, so show the finished page instead. */
const NOSCRIPT_CSS = `
[data-b]{opacity:1!important}
.mega text{stroke-dashoffset:0!important}
html:not(.is-started):not(.is-static) .site-header{opacity:1!important;visibility:visible!important;pointer-events:auto!important}
.boot,.hud,.help-anchor,.tool-stage,.finale-canvas,.scan{display:none!important}
`;

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="en" className={`${bigShoulders.variable} ${bricolage.variable}`}>
      <body>
        <a className="skip-link" href="#main">
          Skip to content
        </a>
        {children}
        <noscript>
          <style>{NOSCRIPT_CSS}</style>
        </noscript>
      </body>
    </html>
  );
}
