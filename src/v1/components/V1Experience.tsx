"use client";

import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import { HUES, type HueConfig, type SectionKey } from "../data/sections";
import type { Project } from "../data/projects";
import type { LampProjection } from "../lib/lampEngine";
import { playSwitchClick } from "../lib/audio";
import { LampViewport } from "./LampViewport";
import { ProjectDemoModal } from "./ProjectDemoModal";
import { StageCard } from "./StageCard";
import { V1Header } from "./V1Header";
import { AboutPanel } from "./panels/AboutPanel";
import { AdvisoryPanel } from "./panels/AdvisoryPanel";
import { ResearchPanel } from "./panels/ResearchPanel";
import { SkillsPanel } from "./panels/SkillsPanel";
import {
  SolutionsPanel,
  type CategoryFilterValue,
  type TypeFilterValue,
} from "./panels/SolutionsPanel";
import type { PullCordHandle } from "./PullCord";

const DEFAULT_HINT = "Pull any hanging cord to illuminate";
const CUE_HINT = "Pull any hanging cord under the lampshade";
const ON_HINT = "Pull any cord to switch sections & change color";

/**
 * Client-side state hub for the V1 desk-lamp portfolio. Owns the lamp power,
 * active station, hue, stage-card maximize state, solutions filters and the
 * project demonstration modal lifecycle.
 */
export function V1Experience() {
  const [isOn, setIsOn] = useState(false);
  const [activeSection, setActiveSection] = useState<SectionKey>("about");
  const [hue, setHue] = useState<HueConfig>(HUES[0]);
  const hueIndexRef = useRef(-1);

  const [isExpanded, setIsExpanded] = useState(false);
  const [slotMinHeight, setSlotMinHeight] = useState<number | null>(null);

  const [hint, setHint] = useState(DEFAULT_HINT);
  const [searchQuery, setSearchQuery] = useState("");
  const [category, setCategory] = useState<CategoryFilterValue>("ALL");
  const [technology, setTechnology] = useState("ALL");
  const [projectType, setProjectType] = useState<TypeFilterValue>("ALL");
  const [featuredOnly, setFeaturedOnly] = useState(false);

  const [demoProject, setDemoProject] = useState<Project | null>(null);
  const [demoOpen, setDemoOpen] = useState(false);
  const lastFocusedTriggerRef = useRef<HTMLElement | null>(null);
  const closeDemoTimerRef = useRef<number | null>(null);

  const cardRef = useRef<HTMLElement>(null);
  const slotRef = useRef<HTMLDivElement>(null);
  const shadeGroupRef = useRef<SVGGElement>(null);
  const cordHandlesRef = useRef<Record<SectionKey, PullCordHandle | null>>({
    about: null,
    advisory: null,
    solutions: null,
    research: null,
    skills: null,
  });

  /* ---------------------------------------------------------------------- */
  /* Lamp / stage behaviours                                                */
  /* ---------------------------------------------------------------------- */

  const activateSection = (sectionKey: SectionKey, sound = isOn) => {
    const isSwitchingSection = !isOn || activeSection !== sectionKey;
    if (isExpanded && isSwitchingSection) {
      setIsExpanded(false);
      setSlotMinHeight(null);
    }
    setActiveSection(sectionKey);
    setIsOn(true);

    // Pick a random hue that differs from the previous one.
    let nextIndex = Math.floor(Math.random() * HUES.length);
    while (nextIndex === hueIndexRef.current) {
      nextIndex = Math.floor(Math.random() * HUES.length);
    }
    hueIndexRef.current = nextIndex;
    setHue(HUES[nextIndex]);

    setHint(ON_HINT);
    // The switch click belongs to a physical cord pull (or a section change
    // while already lit). Programmatic jump links and legend pills must stay
    // silent while the lamp is idle/off.
    if (sound) playSwitchClick(true);
  };

  const turnOffLamp = () => {
    if (!isOn) return;
    if (isExpanded) {
      setIsExpanded(false);
      setSlotMinHeight(null);
    }
    setIsOn(false);
    setActiveSection("about");
    playSwitchClick(false);
    setHint(DEFAULT_HINT);
  };

  /** Legend pills and in-panel jump buttons: yank the matching cord, then switch. */
  const requestSection = (section: SectionKey) => {
    cordHandlesRef.current[section]?.pull(34);
    activateSection(section);
  };

  const handleCardClick = () => {
    if (isOn) return;
    const group = shadeGroupRef.current;
    if (group) {
      group.classList.remove("cords-cue");
      void group.getBoundingClientRect();
      group.classList.add("cords-cue");
    }
    setHint(CUE_HINT);
  };

  const handleToggleExpand = () => {
    if (!isOn) return;
    if (!isExpanded) {
      const height = cardRef.current?.offsetHeight ?? 0;
      setSlotMinHeight(height);
      setIsExpanded(true);
    } else {
      setIsExpanded(false);
      setSlotMinHeight(null);
    }
  };

  const collapseExpanded = () => {
    if (!isExpanded) return;
    setIsExpanded(false);
    setSlotMinHeight(null);
  };

  /* ---------------------------------------------------------------------- */
  /* Project demonstration modal lifecycle                                  */
  /* ---------------------------------------------------------------------- */

  const handleOpenDemo = (project: Project, trigger: HTMLElement | null) => {
    lastFocusedTriggerRef.current = trigger;
    if (closeDemoTimerRef.current !== null) {
      window.clearTimeout(closeDemoTimerRef.current);
      closeDemoTimerRef.current = null;
    }
    setDemoProject(project);
    setDemoOpen(true);
  };

  const handleCloseDemo = useCallback(() => {
    setDemoOpen(false);
    // Keep the project rendered briefly so the dialog shell can fade out.
    if (closeDemoTimerRef.current !== null) {
      window.clearTimeout(closeDemoTimerRef.current);
    }
    closeDemoTimerRef.current = window.setTimeout(() => {
      setDemoProject(null);
      closeDemoTimerRef.current = null;
    }, 320);

    const trigger = lastFocusedTriggerRef.current;
    lastFocusedTriggerRef.current = null;
    if (trigger && typeof trigger.focus === "function") {
      trigger.focus();
    }
  }, []);

  // Lock page scroll while the demonstration modal is open.
  useEffect(() => {
    if (!demoOpen) return;
    document.body.classList.add("demo-modal-open");
    return () => document.body.classList.remove("demo-modal-open");
  }, [demoOpen]);

  // Clear a pending modal unmount timer if the experience unmounts.
  useEffect(() => {
    return () => {
      if (closeDemoTimerRef.current !== null) {
        window.clearTimeout(closeDemoTimerRef.current);
        closeDemoTimerRef.current = null;
      }
    };
  }, []);

  // Escape closes the demo modal first, then the maximized stage card.
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      if (demoOpen) {
        handleCloseDemo();
        return;
      }
      if (isExpanded) {
        setIsExpanded(false);
        setSlotMinHeight(null);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [demoOpen, isExpanded, handleCloseDemo]);

  const handleProject = useCallback((projection: LampProjection) => {
    cordHandlesRef.current[projection.key]?.setAnchor(projection.x, projection.y);
  }, []);

  const handleResetFilters = () => {
    setSearchQuery("");
    setCategory("ALL");
    setTechnology("ALL");
    setProjectType("ALL");
    setFeaturedOnly(false);
  };

  /* ---------------------------------------------------------------------- */
  /* Render                                                                 */
  /* ---------------------------------------------------------------------- */

  const rootStyle = {
    "--hue": hue.hue,
    "--sat": hue.sat,
    "--light": hue.light,
  } as CSSProperties;

  const slotStyle = slotMinHeight !== null ? { minHeight: `${slotMinHeight}px` } : undefined;

  let panel;
  if (!isOn) {
    panel = <AboutPanel key="about-unlit" onJump={requestSection} />;
  } else if (activeSection === "about") {
    panel = <AboutPanel key="about-lit" onJump={requestSection} />;
  } else if (activeSection === "advisory") {
    panel = <AdvisoryPanel key="advisory" onJump={requestSection} />;
  } else if (activeSection === "solutions") {
    panel = (
      <SolutionsPanel
        key="solutions"
        searchQuery={searchQuery}
        category={category}
        technology={technology}
        projectType={projectType}
        featuredOnly={featuredOnly}
        onSearchChange={setSearchQuery}
        onCategoryChange={setCategory}
        onTechnologyChange={setTechnology}
        onProjectTypeChange={setProjectType}
        onFeaturedChange={setFeaturedOnly}
        onResetFilters={handleResetFilters}
        onOpenDemo={handleOpenDemo}
      />
    );
  } else if (activeSection === "research") {
    panel = <ResearchPanel key="research" onJump={requestSection} />;
  } else {
    panel = <SkillsPanel key="skills" onJump={requestSection} />;
  }

  return (
    <div
      className={`v1-root flex flex-col items-center justify-between min-h-screen px-4 py-5 sm:py-8 selection:bg-white/20${
        isOn ? " is-on" : ""
      }${isExpanded ? " is-expanded" : ""}`}
      style={rootStyle}
    >
      {/* Ambient colored radial wash (replaces body::before) */}
      <div className="v1-ambient" aria-hidden="true"></div>

      {/* Theater Backdrop for Slow-Motion Stage Card Maximize */}
      <div
        id="stage-backdrop"
        className="stage-backdrop"
        aria-hidden="true"
        onClick={collapseExpanded}
      ></div>

      <V1Header />

      {/* Main Stage: True 360° 3D Desk Lamp (Left) + Illuminated Glassmorphic Stage (Right) */}
      <main className="relative w-full max-w-[1040px] flex-1 flex flex-col lg:flex-row items-center justify-center gap-6 lg:gap-10 my-auto py-4">
        <LampViewport
          isOn={isOn}
          hue={hue}
          activeSection={activeSection}
          hint={hint}
          cordHandlesRef={cordHandlesRef}
          shadeGroupRef={shadeGroupRef}
          onActivateSection={(section) => activateSection(section, true)}
          onLegendSelect={requestSection}
          onTurnOff={turnOffLamp}
          onProject={handleProject}
        />

        {/* Right Column Slot: Holds Stage Card in Normal Flow & Preserves Geometry When Maximized */}
        <div id="stage-slot" ref={slotRef} className="stage-slot" style={slotStyle}>
          <StageCard
            cardRef={cardRef}
            isOn={isOn}
            isExpanded={isExpanded}
            activeSection={activeSection}
            onCardClick={handleCardClick}
            onToggleExpand={handleToggleExpand}
            onTurnOff={turnOffLamp}
          >
            {panel}
          </StageCard>
        </div>
      </main>

      {/* Subtle Footer */}
      <footer className="relative z-10 text-center py-1">
        <p className="text-[10px] tracking-[0.2em] uppercase text-gray-600">
          © 2026 Manas Kumar Rath • Personal AI &amp; Industrial Technology Innovation Studio
        </p>
      </footer>

      <ProjectDemoModal project={demoProject} open={demoOpen} onClose={handleCloseDemo} />
    </div>
  );
}
