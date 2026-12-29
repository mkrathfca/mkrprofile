"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Menu, X } from "lucide-react";
import { ADVISOR_NAV } from "@/lib/site";
import { useActiveSection } from "@/hooks/useActiveSection";
import { cn } from "@/lib/utils";

const NAV_IDS = ADVISOR_NAV.map((item) => item.id);

/**
 * V2 advisory brief header: editorial bar at the top of the document that
 * scrolls away with the page, with scroll-spy, a compact mobile menu, a
 * sibling link to the V2 interactive build and a cross-link to V1 (the 3D
 * desk-lamp portfolio).
 */
export function AdvisorHeader() {
  const [open, setOpen] = useState(false);
  const active = useActiveSection(NAV_IDS);
  const buttonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        buttonRef.current?.focus({ preventScroll: true });
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const close = () => setOpen(false);

  return (
    <header className={cn("adv-header", open && "is-open")}>
      <div className="adv-wrap adv-header-in">
        <a className="adv-brand" href="#top" aria-label="Manas Kumar Rath — back to top" onClick={close}>
          <span className="adv-mono" aria-hidden="true">
            MKR
          </span>
          <span className="adv-brand-txt">
            <strong>Manas Kumar Rath</strong>
            <small>AI &amp; Technology Advisor</small>
          </span>
        </a>

        <nav className="adv-nav" aria-label="Advisor sections">
          {ADVISOR_NAV.map((item) => (
            <a
              key={item.id}
              href={`#${item.id}`}
              aria-current={active === item.id ? "location" : undefined}
              onClick={close}
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="adv-head-actions">
          <Link className="adv-version adv-version-v2" href="/v2">
            <span>V2</span>
            Interactive build
            <ArrowUpRight aria-hidden="true" />
          </Link>
          <Link className="adv-version" href="/">
            <span>Switch to</span>
            V1 · 3D lamp
            <ArrowUpRight aria-hidden="true" />
          </Link>
          <button
            ref={buttonRef}
            type="button"
            className="adv-menu-btn"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            aria-controls="adv-mobile-nav"
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
          </button>
        </div>
      </div>

      {open ? (
        <div className="adv-mobile" id="adv-mobile-nav">
          <nav aria-label="Advisor sections (mobile)">
            {ADVISOR_NAV.map((item, index) => (
              <a
                key={item.id}
                href={`#${item.id}`}
                aria-current={active === item.id ? "location" : undefined}
                onClick={close}
              >
                {item.label}
                <span aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>
              </a>
            ))}
          </nav>
          <Link
            className="adv-version adv-version-v2 adv-version-mobile"
            href="/v2"
            onClick={close}
          >
            <span>V2</span>
            Interactive build
            <ArrowUpRight aria-hidden="true" />
          </Link>
          <Link className="adv-version adv-version-mobile" href="/" onClick={close}>
            <span>Switch to</span>
            V1 · 3D lamp
            <ArrowUpRight aria-hidden="true" />
          </Link>
        </div>
      ) : null}
    </header>
  );
}
