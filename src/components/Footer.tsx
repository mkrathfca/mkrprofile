import Link from "next/link";
import { ArrowUp, ArrowUpRight } from "lucide-react";
import { profile } from "@/data/profile";
import { sectionCopy } from "@/data/content";
import { getSocialLinks, getWebsiteLink } from "@/lib/links";
import { ContactIcon } from "./icons/ContactIcon";
import { ScrollLink } from "./ui/ScrollLink";

/** Site footer: logo, copyright, tagline, real links and back-to-top. */
export function Footer() {
  const year = new Date().getFullYear();
  const socials = getSocialLinks();
  const website = getWebsiteLink();

  return (
    <footer className="site-footer">
      <div className="footer-in">
        <div className="footer-brand">
          <span className="logo" aria-hidden="true">
            {profile.initials}
          </span>
          <div className="footer-id">
            <strong>{profile.name}</strong>
            <span>
              © {year} {profile.name}. All rights reserved.
            </span>
          </div>
        </div>

        <p className="footer-tag">{profile.footerTagline}</p>

        <div className="footer-side">
          {socials.length > 0 ? (
            <ul className="footer-social" aria-label="Social profiles">
              {socials.map((link) => (
                <li key={link.key}>
                  <a
                    href={link.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={link.label}
                    title={link.label}
                  >
                    <ContactIcon icon={link.key} />
                  </a>
                </li>
              ))}
            </ul>
          ) : null}
          <nav className="footer-links" aria-label="Portfolio versions and links">
            <Link href="/v2/advisor">V2 advisory brief</Link>
            <Link href="/">Switch to V1</Link>
            {website ? (
              <a href={website.href} target="_blank" rel="noopener noreferrer">
                {website.label}
                <ArrowUpRight aria-hidden="true" />
              </a>
            ) : null}
          </nav>
          <ScrollLink className="footer-top" href="#top">
            {sectionCopy.footer.backToTop}
            <ArrowUp aria-hidden="true" />
          </ScrollLink>
        </div>
      </div>
    </footer>
  );
}
