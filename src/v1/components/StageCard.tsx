"use client";

import type { ReactNode, RefObject } from "react";
import { SECTION_CONFIG, type SectionKey } from "../data/sections";

interface StageCardProps {
  cardRef: RefObject<HTMLElement | null>;
  isOn: boolean;
  isExpanded: boolean;
  activeSection: SectionKey;
  onCardClick: () => void;
  onToggleExpand: () => void;
  onTurnOff: () => void;
  children: ReactNode;
}

/**
 * The illuminated glassmorphic stage card. It remains a single persistent
 * element inside `.stage-slot`; expanding only toggles `.is-expanded` on the V1
 * root (the card is fixed + centered via CSS, and the slot keeps its height).
 */
export function StageCard({
  cardRef,
  isOn,
  isExpanded,
  activeSection,
  onCardClick,
  onToggleExpand,
  onTurnOff,
  children,
}: StageCardProps) {
  const kicker = isOn ? SECTION_CONFIG[activeSection].kicker : SECTION_CONFIG.about.kicker;

  return (
    <section
      id="stage-card"
      ref={cardRef}
      className="stage-card w-full max-w-[490px] rounded-2xl p-5 sm:p-7 custom-scroll"
      aria-label="Portfolio Stage"
      onClick={onCardClick}
    >
      {/* Top Micro-Label, Slow-Motion Show Full Button & Off Pill */}
      <div className="flex items-center justify-between gap-2 mb-2.5">
        <span
          id="stage-kicker"
          className="accent-label text-[10px] font-semibold tracking-[0.22em] uppercase"
        >
          {kicker}
        </span>
        <div className="flex items-center gap-1.5">
          {/* Unlit Badge (visible when lamp is off) */}
          {!isOn ? (
            <span
              id="unlit-badge"
              className="inline-flex items-center gap-1.5 text-[10px] text-gray-500 bg-white/[0.02] border border-white/[0.05] px-2.5 py-0.5 rounded-full"
            >
              <span className="w-1.5 h-1.5 rounded-full bg-gray-600"></span>
              <span>Unlit • Pull any cord</span>
            </span>
          ) : null}

          {/* Slow-Motion Show Full / Minimize Button */}
          <button
            type="button"
            id="expand-stage-btn"
            className="inline-flex items-center gap-1 text-[10px] font-medium text-gray-300 hover:text-white bg-white/[0.04] hover:bg-white/[0.1] border border-white/[0.08] px-2.5 py-0.5 rounded-full transition cursor-pointer"
            title="Expand or minimize in slow motion"
            onClick={(e) => {
              e.stopPropagation();
              onToggleExpand();
            }}
          >
            <svg
              id="expand-icon"
              className="w-3 h-3"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth="2"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M3.75 3.75v4.5m0-4.5h4.5m-4.5 0L9 9M3.75 20.25v-4.5m0 4.5h4.5m-4.5 0L9 15M20.25 3.75h-4.5m4.5 0v4.5m0-4.5L15 9m5.25 11.25h-4.5m4.5 0v-4.5m0 4.5L15 15"
              />
            </svg>
            <span id="expand-label">{isExpanded ? "Minimize" : "Show Full"}</span>
          </button>

          {/* Lamp Off Button (visible when lamp is on) */}
          {isOn ? (
            <button
              type="button"
              id="lamp-off-btn"
              className="text-[10px] text-gray-400 hover:text-white bg-white/[0.03] hover:bg-white/[0.08] border border-white/[0.06] px-2 py-0.5 rounded-full transition cursor-pointer"
              title="Turn off lamp"
              onClick={(e) => {
                e.stopPropagation();
                onTurnOff();
              }}
            >
              Off
            </button>
          ) : null}
        </div>
      </div>

      <div className="stage-card-body">{children}</div>
    </section>
  );
}
