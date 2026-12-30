"use client";

import { useState, type FormEvent } from "react";
import { SCHOLAR_PROFILE, YOUTUBE_CHANNELS } from "@/data/media";
import { SOURCE_SITE } from "@/data/expertise";

/**
 * Optional contact form configuration.
 *
 * Direct email/LinkedIn details are NOT published on the source profile, so no
 * contact address is invented here. To enable the mailto form, set
 * `NEXT_PUBLIC_CONTACT_EMAIL` in the deployment environment to the verified
 * public email address. Until then the section shows only verified public
 * channels and an honest notice — never a fake submission success message.
 */
const CONFIGURED_EMAIL = (process.env.NEXT_PUBLIC_CONTACT_EMAIL ?? "").trim();
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const HAS_CONFIGURED_EMAIL = EMAIL_PATTERN.test(CONFIGURED_EMAIL);

const CONTACT_TOPICS = [
  "AI and technology discussions",
  "Professional speaking engagements",
  "Research collaboration",
  "Educational initiatives",
  "Technology knowledge sharing",
];

const FEATURED_CHANNELS = YOUTUBE_CHANNELS.filter((c) => c.id === "rathmanas" || c.id === "cygnimax");

export function ContactSection() {
  const [name, setName] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [formError, setFormError] = useState("");

  const handleMailtoSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!HAS_CONFIGURED_EMAIL) return;
    if (!name.trim() || !subject.trim() || !message.trim()) {
      setFormError("Please complete your name, subject and message before continuing.");
      return;
    }
    setFormError("");
    const body = `${message.trim()}\n\n— ${name.trim()}`;
    const mailto = `mailto:${CONFIGURED_EMAIL}?subject=${encodeURIComponent(
      `[mkrath.com] ${subject.trim()}`,
    )}&body=${encodeURIComponent(body)}`;
    window.location.href = mailto;
  };

  return (
    <div className="space-y-3" data-contact-section>
      <div className="iiot-panel p-3.5">
        <div className="accent-label text-[10px] font-mono-tech uppercase tracking-[0.18em] mb-1.5">
          Professional Contact &amp; Networking
        </div>
        <p className="text-[11.5px] text-gray-300 leading-relaxed">
          For AI and technology discussions, speaking engagements, research collaboration, educational
          initiatives and knowledge sharing, please use the verified public channels below. Manas is
          associated full-time with <span className="text-white font-medium">Brandscapes Worldwide</span>;
          this site is a personal professional portfolio, not a separate consulting company.
        </p>
        <div className="flex flex-wrap gap-1.5 mt-2.5">
          {CONTACT_TOPICS.map((topic) => (
            <span
              key={topic}
              className="px-2 py-0.5 rounded-md bg-white/[0.04] border border-white/[0.07] text-[10.5px] text-gray-200"
            >
              {topic}
            </span>
          ))}
        </div>
      </div>

      {/* Verified public channels only */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        <a
          href={SCHOLAR_PROFILE.url}
          target="_blank"
          rel="noopener noreferrer"
          className="project-item rounded-xl p-3 block"
          data-contact-channel="scholar"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-white">Google Scholar</span>
            <span className="accent-label text-[10px]">↗</span>
          </div>
          <p className="text-[10.5px] text-gray-400 mt-1 leading-relaxed">
            Research profile — peer-reviewed publications, citations and research interests.
          </p>
        </a>

        <a
          href={SOURCE_SITE}
          target="_blank"
          rel="noopener noreferrer"
          className="project-item rounded-xl p-3 block"
          data-contact-channel="website"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-white">Official Website</span>
            <span className="accent-label text-[10px]">↗</span>
          </div>
          <p className="text-[10.5px] text-gray-400 mt-1 leading-relaxed">
            mkrath.com — portfolio, demonstrations and public professional profile.
          </p>
        </a>

        {FEATURED_CHANNELS.map((channel) => (
          <a
            key={channel.id}
            href={channel.url}
            target="_blank"
            rel="noopener noreferrer"
            className="project-item rounded-xl p-3 block"
            data-contact-channel={channel.id}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-white">
                YouTube · {channel.name}
              </span>
              <span className="accent-label text-[10px]">↗</span>
            </div>
            <p className="text-[10.5px] text-gray-400 mt-1 leading-relaxed">
              {channel.handle} — {channel.tagline}
            </p>
          </a>
        ))}
      </div>

      {/* Configurable mailto form / honest configuration notice */}
      <div className="iiot-panel p-3.5" data-contact-form-block>
        <div className="text-[10px] font-mono-tech uppercase tracking-wider text-sky-300 mb-1.5">
          Send a Message
        </div>
        {HAS_CONFIGURED_EMAIL ? (
          <form onSubmit={handleMailtoSubmit} className="space-y-2" noValidate>
            <p className="text-[11px] text-gray-400 leading-relaxed">
              This form composes a message in your own email application. Nothing is sent through this
              website, and no message is stored here.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <div>
                <label htmlFor="contact-name" className="block text-[10px] uppercase tracking-wider text-gray-400 mb-0.5">
                  Your Name
                </label>
                <input
                  id="contact-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-sky-400"
                  placeholder="Name"
                  autoComplete="name"
                />
              </div>
              <div>
                <label htmlFor="contact-subject" className="block text-[10px] uppercase tracking-wider text-gray-400 mb-0.5">
                  Subject
                </label>
                <input
                  id="contact-subject"
                  type="text"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-sky-400"
                  placeholder="Topic of discussion"
                />
              </div>
            </div>
            <div>
              <label htmlFor="contact-message" className="block text-[10px] uppercase tracking-wider text-gray-400 mb-0.5">
                Message
              </label>
              <textarea
                id="contact-message"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                rows={3}
                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-sky-400 resize-y"
                placeholder="Write your message…"
              />
            </div>
            {formError ? (
              <p className="text-[11px] text-rose-300" role="alert">
                {formError}
              </p>
            ) : null}
            <button
              type="submit"
              id="contact-mailto-btn"
              className="primary-cta py-2 px-3 rounded-lg text-[11px] cursor-pointer"
            >
              Open Email Draft
            </button>
          </form>
        ) : (
          <div className="rounded-lg bg-white/[0.025] border border-white/[0.06] p-3">
            <p className="text-[11px] text-gray-300 leading-relaxed">
              A direct contact form is not enabled on this deployment, and no email address or social
              profile is invented here. Please use one of the verified public channels above.
            </p>
            <p className="text-[10px] text-gray-500 leading-relaxed mt-1.5">
              Site owner note: a mailto-based form can be enabled by configuring a verified public
              email address in the deployment environment.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
