import Link from "next/link";
import { ArrowUpRight, RotateCcw } from "lucide-react";
import { profile } from "@/data/profile";
import { sectionCopy } from "@/data/content";
import { getContactLinks, hasDirectContact } from "@/lib/links";
import { ContactIcon } from "./icons/ContactIcon";
import { ReplayButton } from "./ui/ReplayButton";
import { ScrollLink } from "./ui/ScrollLink";

/**
 * Final CTA. Real contact links (email, website, socials) render as buttons;
 * anything left empty in profile.ts is skipped. When no direct channel exists
 * (no email / social profile) a small note says so instead of faking links.
 * The finale particle ring targets `.contact .cta .btn.pri`.
 */
export function Contact() {
  const links = getContactLinks();
  const [primary, ...rest] = links;
  const direct = hasDirectContact();

  return (
    <section className="sec contact" id="contact" aria-labelledby="contact-title">
      <div className="swarm-stage" data-swarm-stage aria-hidden="true" />

      <div className="contact-inner" data-block data-finale>
        <h2 className="h" id="contact-title" data-b="text">
          {profile.contact.heading}
        </h2>
        <p className="sub" data-b="text">
          {profile.contact.sub}
        </p>

        <div className="cta">
          {primary ? (
            <ScrollLink className="btn pri" href={primary.href} data-b="box">
              <ContactIcon icon={primary.key} />
              {primary.label}
            </ScrollLink>
          ) : (
            <ReplayButton className="btn pri" data-b="box">
              <RotateCcw aria-hidden="true" />
              {sectionCopy.contact.replayLabel}
            </ReplayButton>
          )}
          {rest.map((link) => (
            <ScrollLink key={link.key} className="btn" href={link.href} data-b="box">
              <ContactIcon icon={link.key} />
              {link.label}
            </ScrollLink>
          ))}
          <Link className="btn" href="/v2/advisor" data-b="box">
            V2 advisory brief
            <ArrowUpRight aria-hidden="true" />
          </Link>
          <Link className="btn" href="/" data-b="box">
            Switch to V1
            <ArrowUpRight aria-hidden="true" />
          </Link>
        </div>

        {!direct ? (
          <p className="ph-note contact-note" data-b="text">
            {sectionCopy.contact.noDirectNote}
          </p>
        ) : null}

        <p className="foot" data-b="text">
          {profile.contact.note}
        </p>
      </div>
    </section>
  );
}
