"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight, Menu, RotateCcw, X } from "lucide-react";
import { NAV_SECTIONS } from "@/lib/site";
import { profile } from "@/data/profile";
import { getSocialLinks } from "@/lib/links";
import { useActiveSection } from "@/hooks/useActiveSection";
import { requestBuildReplay, requestBuildTakeover } from "@/lib/buildBus";
import { cn } from "@/lib/utils";
import { ContactIcon } from "./icons/ContactIcon";
import { ScrollLink } from "./ui/ScrollLink";

const NAV_IDS = NAV_SECTIONS.map((section) => section.id);
const SOCIALS = getSocialLinks();

/**
 * Top navigation that stays pinned to the top of the viewport while scrolling,
 * mirroring the reference's minimal top bar: transparent over the hero, gaining
 * a blurred background once the page scrolls or the mobile menu is open. On
 * small screens the links move into an animated full-height menu.
 */
export function Navbar() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const active = useActiveSection(NAV_IDS);
  const reduce = useReducedMotion();

  // Give the pinned bar a readable backdrop once content scrolls beneath it.
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Mobile menu: lock page scroll, close on Escape / resize, move focus in.
  useEffect(() => {
    if (!open) return;
    const root = document.documentElement;
    root.classList.add("menu-open");

    const t = window.setTimeout(() => {
      menuRef.current?.querySelector<HTMLElement>("a, button")?.focus({ preventScroll: true });
    }, 60);

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        setOpen(false);
        buttonRef.current?.focus({ preventScroll: true });
      }
    };
    const onResize = () => {
      if (window.innerWidth > 700) setOpen(false);
    };

    window.addEventListener("keydown", onKey);
    window.addEventListener("resize", onResize);
    return () => {
      window.clearTimeout(t);
      root.classList.remove("menu-open");
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("resize", onResize);
    };
  }, [open]);

  const toggleMenu = () => {
    if (!open) {
      // Stop the autopilot so the page holds still behind the menu.
      requestBuildTakeover();
    }
    setOpen((v) => !v);
  };

  const closeMenu = () => setOpen(false);

  const handleReplay = () => {
    setOpen(false);
    requestBuildReplay();
  };

  return (
    <>
      <header className={cn("site-header", open && "is-open", scrolled && "is-scrolled")}>
        <div className="nav">
          <ScrollLink
            className="brand"
            href="#top"
            data-b="box"
            aria-label={`${profile.name} — back to top`}
            onClick={closeMenu}
          >
            <span className="logo" aria-hidden="true">
              {profile.initials}
            </span>
            <span className="brand-name">{profile.name}</span>
          </ScrollLink>

          <nav aria-label="Primary" className="nav-links">
            {NAV_SECTIONS.map((section) => {
              const isActive = active === section.id;
              return (
                <ScrollLink
                  key={section.id}
                  href={`#${section.id}`}
                  data-b="text"
                  // The active state is exposed through aria-current only: the
                  // build engine owns these links' class list (it adds `.on`),
                  // so React must never rewrite className here.
                  aria-current={isActive ? "location" : undefined}
                  onClick={closeMenu}
                >
                  {section.label}
                </ScrollLink>
              );
            })}
          </nav>

          <Link href="/v2/advisor" className="ver-link" data-b="box" onClick={closeMenu}>
            Advisory brief
            <ArrowUpRight aria-hidden="true" />
          </Link>

          <Link href="/" className="ver-link" data-b="box" onClick={closeMenu}>
            Switch to V1
            <ArrowUpRight aria-hidden="true" />
          </Link>

          <span className="avail nav-avail" data-b="box">
            <i aria-hidden="true" />
            {profile.availability}
          </span>

          <button
            ref={buttonRef}
            type="button"
            className="menu-btn"
            data-b="box"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            aria-controls="mobile-menu"
            onClick={toggleMenu}
          >
            {open ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
          </button>
        </div>
      </header>

      <AnimatePresence>
        {open ? (
          <motion.div
            key="mobile-menu"
            id="mobile-menu"
            ref={menuRef}
            className="mobile-menu"
            initial={{ opacity: 0, y: reduce ? 0 : -14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: reduce ? 0 : -10 }}
            transition={{ duration: reduce ? 0 : 0.24, ease: [0.2, 0.8, 0.2, 1] }}
          >
            <nav aria-label="Mobile">
              {NAV_SECTIONS.map((section, index) => {
                const isActive = active === section.id;
                return (
                  <ScrollLink
                    key={section.id}
                    href={`#${section.id}`}
                    className={cn("m-link", isActive && "active")}
                    aria-current={isActive ? "location" : undefined}
                    onClick={closeMenu}
                  >
                    {section.label}
                    <span aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>
                  </ScrollLink>
                );
              })}
            </nav>

            <Link href="/v2/advisor" className="mm-version" onClick={closeMenu}>
              <span>
                <small>V2 · Editorial</small>
                Advisory brief
              </span>
              <ArrowUpRight aria-hidden="true" />
            </Link>

            <Link href="/" className="mm-version" onClick={closeMenu}>
              <span>
                <small>Switch to</small>
                V1 · 3D lamp
              </span>
              <ArrowUpRight aria-hidden="true" />
            </Link>

            <div className="mm-foot">
              <span className="avail">
                <i aria-hidden="true" />
                {profile.availability}
              </span>

              {SOCIALS.length > 0 ? (
                <div className="mm-social">
                  {SOCIALS.map((link) => (
                    <a
                      key={link.key}
                      href={link.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={link.label}
                    >
                      <ContactIcon icon={link.key} />
                    </a>
                  ))}
                </div>
              ) : null}

              <button type="button" className="btn pri mm-replay" onClick={handleReplay}>
                <RotateCcw aria-hidden="true" />
                Replay the build
              </button>

              <p className="mm-hint">
                Press <kbd>?</kbd> for shortcuts. <kbd>A</kbd> toggles slow mode.
              </p>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </>
  );
}
