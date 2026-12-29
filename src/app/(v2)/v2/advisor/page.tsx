import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowDown, ArrowRight, ArrowUp, ArrowUpRight, CircleCheck } from "lucide-react";
import { AdvisorHeader } from "@/components/advisor/AdvisorHeader";
import { StudioGallery } from "@/components/advisor/StudioGallery";
import { SCHOLAR_PROFILE, YOUTUBE_CHANNELS, mediaItemLabel } from "@/data/media";
import {
  ADVISOR_NAV,
  ADVISOR_DESCRIPTION,
  ADVISOR_OG_ALT,
  ADVISOR_TITLE,
  SITE_NAME,
  SITE_URL,
} from "@/lib/site";
import {
  ADVISOR_NAME,
  ADVISOR_ORG,
  ADVISOR_ROLE,
  ADVISOR_SPECIALISM,
  POSITIONING,
  SOURCE_HOST,
  SOURCE_SITE,
  advisoryApproach,
  advisoryCapabilities,
  credentials,
  experience,
  focusAreas,
  leadershipNote,
  qualifications,
  researchInterests,
  researchStreams,
  stackGroups,
  stackSummary,
  stemDemos,
  visionPillars,
} from "@/data/expertise";
import { timeline } from "@/data/timeline";

const PAGE_TITLE = `${ADVISOR_TITLE} | AI & Technology Advisor`;

export const metadata: Metadata = {
  title: { absolute: PAGE_TITLE },
  description: ADVISOR_DESCRIPTION,
  alternates: { canonical: "/v2/advisor" },
  openGraph: {
    type: "website",
    url: "/v2/advisor",
    siteName: SITE_NAME,
    title: PAGE_TITLE,
    description: ADVISOR_DESCRIPTION,
    locale: "en_US",
    images: [
      {
        url: "/og-advisor.png",
        width: 1200,
        height: 630,
        alt: ADVISOR_OG_ALT,
        type: "image/png",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: PAGE_TITLE,
    description: ADVISOR_DESCRIPTION,
    images: [{ url: "/og-advisor.png", alt: ADVISOR_OG_ALT }],
  },
};

/** Numbered editorial section header: 01 · Label ——————————— */
function SectionHead({
  num,
  label,
  dark = false,
}: {
  num: string;
  label: string;
  dark?: boolean;
}) {
  return (
    <div className={dark ? "adv-sec-head is-dark" : "adv-sec-head"}>
      <span className="adv-sec-num" aria-hidden="true">
        {num}
      </span>
      <span className="adv-sec-label">{label}</span>
      <span className="adv-sec-rule" aria-hidden="true" />
    </div>
  );
}

export default function AdvisorPage() {
  const year = new Date().getFullYear();
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: ADVISOR_NAME,
    jobTitle: `${ADVISOR_ROLE} & ${ADVISOR_SPECIALISM}`,
    worksFor: { "@type": "Organization", name: ADVISOR_ORG },
    url: `${SITE_URL}/v2/advisor`,
    sameAs: [
      SOURCE_SITE,
      SCHOLAR_PROFILE.url,
      ...YOUTUBE_CHANNELS.map((channel) => channel.url),
      "https://sangeet-psi.vercel.app/",
    ],
    knowsAbout: [
      "Generative AI",
      "Agentic AI",
      "Retrieval-Augmented Generation",
      "Industrial IoT",
      "SCADA Telemetry",
      "Computer Vision",
      "Intelligent Transportation Systems",
      "Advanced Analytics",
      "STEM Education",
    ],
  };

  return (
    <div className="adv-root" id="top">
      <script
        type="application/ld+json"
        // Structured data mirrors the visible brief only.
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <AdvisorHeader />

      <main id="main" className="adv-main">
        {/* ─────────────────────────────────────────────── Cover / Hero ── */}
        <section className="adv-hero" aria-labelledby="adv-title">
          <div className="adv-hero-grid" aria-hidden="true" />
          <div className="adv-wrap adv-hero-in">
            <div className="adv-hero-copy">
              <p className="adv-eyebrow">
                <span>Advisory brief</span>
                <i aria-hidden="true" />
                <span>Manas Kumar Rath</span>
              </p>
              <h1 id="adv-title">
                Bridging <em>AI research</em>, industrial telemetry &amp; enterprise innovation.
              </h1>
              <p className="adv-role">
                {ADVISOR_ROLE} <span aria-hidden="true">·</span> {ADVISOR_SPECIALISM}
              </p>
              <p className="adv-lead">
                Associated full-time with <strong>{ADVISOR_ORG}</strong>. With a multidisciplinary
                background across Computer Science, Electronics, Software Engineering, and
                Industrial IoT, Manas designs practical, scalable AI and analytical architectures.
              </p>
              <div className="adv-hero-cta">
                <a className="adv-btn adv-btn-dark" href="#studio">
                  Explore the demonstration studio
                  <ArrowDown aria-hidden="true" />
                </a>
                <Link className="adv-btn adv-btn-line" href="/v2">
                  Explore V2 · Interactive build
                  <ArrowUpRight aria-hidden="true" />
                </Link>
                <Link className="adv-btn adv-btn-line" href="/">
                  Switch to V1 · 3D lamp
                  <ArrowUpRight aria-hidden="true" />
                </Link>
              </div>
            </div>

            <aside className="adv-ledger" aria-label="Profile at a glance">
              <div className="adv-ledger-head">
                <span>Profile ledger</span>
                <span className="adv-ledger-tag">Full-time · {ADVISOR_ORG}</span>
              </div>
              <ul className="adv-ledger-list">
                {credentials.map((item) => (
                  <li key={item.label}>
                    <b>{item.value}</b>
                    <span>
                      <strong>{item.label}</strong>
                      <small>{item.detail}</small>
                    </span>
                  </li>
                ))}
              </ul>
              <p className="adv-ledger-foot">
                <span className="adv-dot" aria-hidden="true" />
                {ADVISOR_NAME} — {ADVISOR_ROLE} &amp; {ADVISOR_SPECIALISM}
              </p>
            </aside>
          </div>

          <div className="adv-ticker">
            <div className="adv-ticker-track">
              <ul>
                {focusAreas.map((area) => (
                  <li key={area}>{area}</li>
                ))}
              </ul>
              <ul aria-hidden="true">
                {focusAreas.map((area) => (
                  <li key={area}>{area}</li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* ──────────────────────────────────────── 01 · Profile ── */}
        <section className="adv-sec" id="profile" aria-labelledby="profile-title">
          <div className="adv-wrap">
            <SectionHead num="01" label="Profile" />
            <div className="adv-profile">
              <div className="adv-profile-copy">
                <h2 id="profile-title">
                  Research depth, engineering rigor and <em>enterprise AI practice</em>.
                </h2>
                <p className="adv-p">{leadershipNote}</p>
                <p className="adv-p">
                  The work sits where AI strategy meets hands-on delivery: evaluating emerging AI
                  platforms, designing appropriate solution architectures, and making sure the
                  implementation is practical and scalable.
                </p>

                <h3 className="adv-sub">Academic qualifications</h3>
                <ul className="adv-quals">
                  {qualifications.map((item) => (
                    <li key={item.title}>
                      <CircleCheck aria-hidden="true" />
                      <strong>{item.title}</strong>
                      <span>{item.meta}</span>
                    </li>
                  ))}
                </ul>

                <h3 className="adv-sub">Core technology &amp; innovation pillars</h3>
                <ul className="adv-chips">
                  {focusAreas.map((area) => (
                    <li key={area}>{area}</li>
                  ))}
                </ul>
              </div>

              <aside className="adv-approach" aria-label="Advisory approach">
                <span className="adv-approach-label">Advisory approach</span>
                <blockquote>
                  <p>{advisoryApproach}</p>
                </blockquote>
                <footer>From feasibility PoCs to scalable architectures</footer>
              </aside>
            </div>
          </div>
        </section>

        {/* ──────────────────────────────────────── 02 · Vision ── */}
        <section className="adv-sec adv-sec-alt" id="vision" aria-labelledby="vision-title">
          <div className="adv-wrap">
            <SectionHead num="02" label="Professional Vision" />
            <div className="adv-sec-intro">
              <h2 id="vision-title">
                A three-pillar professional vision
              </h2>
              <p>
                Intelligent business transformation, technology-driven innovation and knowledge
                empowerment — the three lenses behind every engagement.
              </p>
            </div>
            <ol className="adv-pillars">
              {visionPillars.map((pillar, index) => (
                <li key={pillar.title} className={index === 0 ? "is-feature" : undefined}>
                  <span className="adv-pillar-num" aria-hidden="true">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <h3>{pillar.title}</h3>
                  <p>{pillar.description}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* ──────────────────────────────────────── 03 · Advisory ── */}
        <section className="adv-sec" id="advisory" aria-labelledby="advisory-title">
          <div className="adv-wrap">
            <SectionHead num="03" label="Experience & Advisory" />
            <div className="adv-sec-intro">
              <h2 id="advisory-title">
                AI strategy, solution architecture &amp; a multidisciplinary engineering base
              </h2>
              <p>
                Current advisory practice at {ADVISOR_ORG}, two decades of academic and research
                experience, and a software engineering foundation underneath both.
              </p>
            </div>

            <div className="adv-advisory">
              <ol className="adv-exp">
                {experience.map((entry) => (
                  <li key={entry.role}>
                    <div className="adv-exp-head">
                      <span className="adv-badge">{entry.badge}</span>
                      <span className="adv-exp-org">{entry.org}</span>
                    </div>
                    <h3>{entry.role}</h3>
                    <p>{entry.description}</p>
                  </li>
                ))}
              </ol>

              <aside className="adv-cap-card" aria-label="Core advisory and capability areas">
                <h3>Core advisory &amp; capability areas</h3>
                <ul>
                  {advisoryCapabilities.map((capability) => (
                    <li key={capability}>{capability}</li>
                  ))}
                </ul>
                <p className="adv-cap-foot">
                  From feasibility PoCs to scalable architectures
                  <ArrowRight aria-hidden="true" />
                </p>
              </aside>
            </div>

            <div className="adv-journey">
              <h3 className="adv-sub">Selected milestones</h3>
              <ol className="adv-time">
                {timeline.map((entry, index) => (
                  <li key={`${entry.year}-${index}`}>
                    <b>{entry.year}</b>
                    <strong>{entry.title}</strong>
                    <span>{entry.description}</span>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </section>

        {/* ──────────────────────────────────────── 04 · Studio ── */}
        <section className="adv-sec adv-sec-alt" id="studio" aria-labelledby="studio-title">
          <div className="adv-wrap">
            <SectionHead num="04" label="Technology Demonstration Studio" />
            <div className="adv-sec-intro adv-sec-intro-row">
              <div>
                <h2 id="studio-title">Ten interactive demonstrations</h2>
                <p>
                  Explore interactive IIoT telemetry dashboards, Generative AI &amp; agentic
                  workflows, analytics and STEM labs — every demo runs live at {SOURCE_HOST}.
                </p>
              </div>
              <a
                className="adv-btn adv-btn-line"
                href={SOURCE_SITE}
                target="_blank"
                rel="noopener noreferrer"
              >
                Open the live studio
                <ArrowUpRight aria-hidden="true" />
              </a>
            </div>

            <StudioGallery />

            <p className="adv-studio-foot">
              <span aria-hidden="true">◆</span>
              All ten demonstrations are interactive simulations hosted in the Technology
              Demonstration Studio at{" "}
              <a href={SOURCE_SITE} target="_blank" rel="noopener noreferrer">
                {SOURCE_HOST}
                <ArrowUpRight aria-hidden="true" />
              </a>
              . Each project card above uses the demo&apos;s own title, summary, technology tags,
              use cases and data-flow summary.
            </p>
          </div>
        </section>

        {/* ──────────────────────────────────────── 05 · Research ── */}
        <section className="adv-research" id="research" aria-labelledby="research-title">
          <div className="adv-wrap">
            <SectionHead num="05" label="Research & Education" dark />
            <div className="adv-sec-intro">
              <h2 id="research-title">
                Applied AI research, a Google Scholar record &amp; STEM outreach
              </h2>
              <p>
                Publications, citations and h-index on Google Scholar, paired with hands-on AI
                training and robotics education.
              </p>
            </div>

            <ol className="adv-research-grid">
              {researchStreams.map((stream, index) => (
                <li key={stream.title}>
                  <div className="adv-research-top">
                    <span className="adv-research-num" aria-hidden="true">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <span className="adv-research-tag">{stream.tag}</span>
                  </div>
                  <h3>{stream.title}</h3>
                  <p>{stream.description}</p>
                  {stream.tech ? (
                    <ul className="adv-research-tech" aria-label="Named techniques">
                      {stream.tech.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  ) : null}
                  {stream.url ? (
                    <a
                      className="adv-research-link"
                      href={stream.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      data-scholar-link
                    >
                      {stream.linkLabel ?? "Open research profile"}
                      <ArrowUpRight aria-hidden="true" />
                    </a>
                  ) : null}
                </li>
              ))}
            </ol>

            <div className="adv-research-lists">
              <div>
                <h3>Research interests</h3>
                <ul>
                  {researchInterests.map((interest) => (
                    <li key={interest}>{interest}</li>
                  ))}
                </ul>
              </div>
              <div>
                <h3>STEM &amp; robotics demonstrations</h3>
                <ul>
                  {stemDemos.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </section>

        {/* ──────────────────────────────────────── 06 · Media ── */}
        <section className="adv-sec adv-sec-alt" id="media" aria-labelledby="media-title">
          <div className="adv-wrap">
            <SectionHead num="06" label="On YouTube" />
            <div className="adv-sec-intro">
              <h2 id="media-title">On YouTube</h2>
              <p>
                Selected videos and Shorts from four channels — IoT and AI coding builds, STEM
                tutorials, village culture and Odia bhajans.
              </p>
            </div>

            <div className="adv-media-grid">
              {YOUTUBE_CHANNELS.map((channel) => (
                <article className="adv-media-card" key={channel.id} data-media-channel={channel.id}>
                  <header className="adv-media-head">
                    <Image
                      src={channel.avatar}
                      alt=""
                      width={56}
                      height={56}
                      className="adv-media-avatar"
                    />
                    <div className="adv-media-id">
                      <h3>
                        <a
                          href={channel.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          data-media-channel-link={channel.id}
                        >
                          {channel.name}
                        </a>
                      </h3>
                      <span>{channel.handle}</span>
                    </div>
                  </header>
                  <p className="adv-media-tag">{channel.tagline}</p>
                  <p className="adv-media-desc">{channel.description}</p>
                  <ul className="adv-media-thumbs">
                    {channel.items.map((item) => (
                      <li key={item.id}>
                        <a
                          className="adv-media-thumb"
                          href={item.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={mediaItemLabel(item)}
                          title={item.title}
                          data-media-item={item.id}
                        >
                          <span className="adv-media-frame">
                            <Image
                              src={item.thumb}
                              alt=""
                              width={640}
                              height={360}
                              sizes="(max-width: 720px) 50vw, 190px"
                            />
                            <span className="adv-media-badge">
                              {item.kind === "short" ? "Short" : item.duration ?? "Video"}
                            </span>
                          </span>
                          <span className="adv-media-title">{item.title}</span>
                        </a>
                      </li>
                    ))}
                  </ul>
                  <footer className="adv-media-links">
                    <a href={channel.url} target="_blank" rel="noopener noreferrer">
                      Visit channel <ArrowUpRight aria-hidden="true" />
                    </a>
                    {channel.extraLink ? (
                      <a
                        href={channel.extraLink.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        data-media-extra={channel.id}
                      >
                        {channel.extraLink.label} <ArrowUpRight aria-hidden="true" />
                      </a>
                    ) : null}
                  </footer>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* ──────────────────────────────────────── 07 · Stack ── */}
        <section className="adv-sec" id="stack" aria-labelledby="stack-title">
          <div className="adv-wrap">
            <SectionHead num="07" label="Tech Stack & Ecosystem" />
            <div className="adv-sec-intro">
              <h2 id="stack-title">What I build with</h2>
              <p>{stackSummary}</p>
            </div>

            <div className="adv-stack">
              {stackGroups.map((group, index) => (
                <section className="adv-stack-group" key={group.label} aria-labelledby={`stack-${index}`}>
                  <header>
                    <span aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>
                    <h3 id={`stack-${index}`}>{group.label}</h3>
                  </header>
                  <ul>
                    {group.items.map((item) => (
                      <li key={item} className={item === group.highlight ? "is-hot" : undefined}>
                        {item}
                      </li>
                    ))}
                  </ul>
                </section>
              ))}
            </div>
            <p className="adv-stack-foot">
              End-to-end architecture from research to cloud
              <ArrowRight aria-hidden="true" />
            </p>
          </div>
        </section>

        {/* ──────────────────────────────────────── Contact CTA ── */}
        <section className="adv-cta" id="contact" aria-labelledby="contact-title">
          <div className="adv-wrap adv-cta-in">
            <div className="adv-cta-copy">
              <SectionHead num="08" label="Connect" dark />
              <h2 id="contact-title">
                Let&apos;s talk AI, analytics &amp; <em>innovation</em>.
              </h2>
              <p>
                Have an AI strategy, agentic workflow, RAG, industrial IoT or analytics challenge in
                mind? Connect through the live site to discuss advisory, solution architecture,
                feasibility PoCs or technical mentoring.
              </p>
              <div className="adv-cta-actions">
                <a
                  className="adv-btn adv-btn-rust"
                  href={SOURCE_SITE}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Visit {SOURCE_HOST}
                  <ArrowUpRight aria-hidden="true" />
                </a>
                <Link className="adv-btn adv-btn-ghost" href="/v2">
                  Explore V2 · Interactive build
                  <ArrowUpRight aria-hidden="true" />
                </Link>
                <Link className="adv-btn adv-btn-ghost" href="/">
                  Switch to V1 · 3D lamp
                  <ArrowUpRight aria-hidden="true" />
                </Link>
              </div>
              <p className="adv-cta-note">
                Direct email and social profiles are not published yet — {SOURCE_HOST} is the place
                to connect.
              </p>
            </div>

            <aside className="adv-cta-card" aria-label="Engagement focus">
              <span className="adv-cta-card-label">Engagement focus</span>
              <ul>
                {advisoryCapabilities.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </aside>
          </div>
        </section>
      </main>

      <footer className="adv-footer">
        <div className="adv-wrap adv-footer-in">
          <div className="adv-footer-brand">
            <span className="adv-mono" aria-hidden="true">
              MKR
            </span>
            <div>
              <strong>{ADVISOR_NAME}</strong>
              <span>
                © {year} {ADVISOR_NAME}. All rights reserved.
              </span>
            </div>
          </div>

          <nav className="adv-footer-nav" aria-label="Advisor sections">
            <span className="adv-footer-title">Advisor brief</span>
            <ul>
              {ADVISOR_NAV.map((item) => (
                <li key={item.id}>
                  <a href={`#${item.id}`}>{item.label}</a>
                </li>
              ))}
            </ul>
          </nav>

          <nav className="adv-footer-nav" aria-label="Portfolio versions">
            <span className="adv-footer-title">Versions</span>
            <ul>
              <li>
                <Link href="/v2">V2 · Interactive build</Link>
              </li>
              <li>
                <Link href="/v2/advisor" aria-current="page">
                  V2 · Advisory brief
                </Link>
              </li>
              <li>
                <Link href="/">Switch to V1 · 3D lamp</Link>
              </li>
              <li>
                <a href={SOURCE_SITE} target="_blank" rel="noopener noreferrer">
                  mkrath.com <ArrowUpRight aria-hidden="true" />
                </a>
              </li>
            </ul>
          </nav>

          <div className="adv-footer-end">
            <p>{POSITIONING}</p>
            <a className="adv-top" href="#top">
              Back to top
              <ArrowUp aria-hidden="true" />
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
