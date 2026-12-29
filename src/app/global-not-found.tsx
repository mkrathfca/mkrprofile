import type { Metadata, Viewport } from "next";
import Link from "next/link";

/**
 * Global 404 for unmatched URLs. The app uses two root layouts (V1 at `/` and
 * V2 under `/v2`), so this file owns the full HTML document and stays
 * dependency-free: only a small inline stylesheet and plain links, no fonts,
 * no client JavaScript.
 */
export const metadata: Metadata = {
  title: "404 — Page not found | Manas Kumar Rath",
  description: "The page you are looking for does not exist.",
  icons: {
    icon: [{ url: "/favicon.svg", type: "image/svg+xml" }],
    shortcut: [{ url: "/favicon.svg", type: "image/svg+xml" }],
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#08090a",
  colorScheme: "dark",
};

const CSS = `
  :root { color-scheme: dark; }
  * { box-sizing: border-box; }
  html, body { margin: 0; padding: 0; }
  body {
    min-height: 100vh;
    min-height: 100svh;
    display: grid;
    place-items: center;
    padding: 2rem 1.25rem;
    background:
      radial-gradient(900px 520px at 50% -10%, rgba(255, 196, 107, 0.16), transparent 70%),
      #08090a;
    color: #ece7db;
    font-family: Georgia, "Times New Roman", serif;
    line-height: 1.5;
  }
  .nf {
    width: 100%;
    max-width: 560px;
    text-align: center;
  }
  .nf-kicker {
    margin: 0 0 1rem;
    font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
    font-size: 11px;
    letter-spacing: 0.24em;
    text-transform: uppercase;
    color: #ffc46b;
  }
  .nf-code {
    margin: 0;
    font-size: clamp(84px, 24vw, 148px);
    font-weight: 300;
    line-height: 0.9;
    letter-spacing: -0.04em;
    color: #f5f0e4;
  }
  .nf h1 {
    margin: 1.1rem 0 0.5rem;
    font-size: clamp(24px, 5vw, 34px);
    font-weight: 500;
    letter-spacing: -0.015em;
  }
  .nf p {
    margin: 0 auto;
    max-width: 42ch;
    font-family: system-ui, -apple-system, "Segoe UI", sans-serif;
    font-size: 15px;
    color: #a09b90;
  }
  .nf-links {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: 0.75rem;
    margin-top: 1.9rem;
    font-family: system-ui, -apple-system, "Segoe UI", sans-serif;
  }
  .nf-links a {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-height: 44px;
    padding: 0.7rem 1.2rem;
    border: 1px solid rgba(236, 231, 219, 0.22);
    border-radius: 999px;
    color: #ece7db;
    font-size: 14px;
    font-weight: 600;
    text-decoration: none;
    transition: border-color 0.2s ease, background 0.2s ease, color 0.2s ease;
  }
  .nf-links a:hover,
  .nf-links a:focus-visible {
    border-color: #ffc46b;
    color: #ffc46b;
    background: rgba(255, 196, 107, 0.08);
  }
  .nf-links a:focus-visible {
    outline: 2px solid #ffc46b;
    outline-offset: 3px;
  }
  .nf-links a.nf-primary {
    border-color: #ffc46b;
    background: #ffc46b;
    color: #15120c;
  }
  .nf-links a.nf-primary:hover,
  .nf-links a.nf-primary:focus-visible {
    background: #ffd28f;
    border-color: #ffd28f;
    color: #15120c;
  }
  @media (prefers-reduced-motion: reduce) {
    .nf-links a { transition: none; }
  }
`;

export default function GlobalNotFound() {
  return (
    <html lang="en">
      <body>
        <style>{CSS}</style>
        <main className="nf">
          <p className="nf-kicker">Manas Kumar Rath · Portfolio</p>
          <p className="nf-code" aria-hidden="true">
            404
          </p>
          <h1>This page is in the dark.</h1>
          <p>
            The address you followed doesn&apos;t match any page. Pull a cord on the 3D
            desk-lamp portfolio or jump into the V2 interactive build instead.
          </p>
          <nav className="nf-links" aria-label="Portfolio versions">
            <Link className="nf-primary" href="/" prefetch={false}>
              Open V1 · 3D lamp
            </Link>
            <Link href="/v2" prefetch={false}>
              V2 · Interactive build
            </Link>
            <Link href="/v2/advisor" prefetch={false}>
              V2 · Advisory brief
            </Link>
          </nav>
        </main>
      </body>
    </html>
  );
}
