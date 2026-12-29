"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import type { DemoComponentKey, Project } from "../data/projects";
import { ArchitectureDiagram } from "./demo/ArchitectureDiagram";
import { CncDashboard } from "./demo/CncDashboard";
import { CraneFleetDashboard } from "./demo/CraneFleetDashboard";
import { DocPipelineDemo } from "./demo/DocPipelineDemo";
import { EmsDashboard } from "./demo/EmsDashboard";
import { MmmDemo } from "./demo/MmmDemo";
import { RagDemo } from "./demo/RagDemo";
import { SealPotDashboard } from "./demo/SealPotDashboard";
import { StemDemo } from "./demo/StemDemo";

type DemoTab = "dashboard" | "overview" | "architecture" | "stack";

const DEMO_TABS: { id: DemoTab; label: string }[] = [
  { id: "dashboard", label: "Live Dashboard" },
  { id: "overview", label: "Overview & Use Cases" },
  { id: "architecture", label: "Architecture & Data Flow" },
  { id: "stack", label: "Technology Stack" },
];

/** Maps each project's demo component key to its interactive simulator. */
function renderDemoComponent(project: Project): ReactNode {
  switch (project.demoComponent) {
    case "sealPotDashboard":
      return <SealPotDashboard />;
    case "emsDashboard":
      return <EmsDashboard />;
    case "cncDashboard":
      return <CncDashboard />;
    case "craneFleetDashboard":
      return <CraneFleetDashboard />;
    case "ragDemo":
    case "agenticDemo":
      return <RagDemo />;
    case "docPipelineDemo":
      return <DocPipelineDemo />;
    case "mmmDemo":
      return <MmmDemo />;
    case "stemDemo":
      return <StemDemo />;
    default: {
      const exhaustive: never = project.demoComponent as never;
      void exhaustive;
      return <SealPotDashboard />;
    }
  }
}

// Compile-time guard that the registry covers every declared demo key.
const DEMO_KEYS: Record<DemoComponentKey, true> = {
  sealPotDashboard: true,
  emsDashboard: true,
  cncDashboard: true,
  craneFleetDashboard: true,
  ragDemo: true,
  agenticDemo: true,
  docPipelineDemo: true,
  mmmDemo: true,
  stemDemo: true,
};
void DEMO_KEYS;

function DemoOverviewTab({ project }: { project: Project }) {
  return (
    <div className="max-w-4xl mx-auto space-y-4">
      <div className="iiot-panel p-5">
        <div className="text-[10px] font-mono-tech uppercase tracking-wider text-sky-400 mb-1">
          Solution Overview
        </div>
        <h3 className="text-lg font-semibold text-white">{project.title}</h3>
        <p className="text-xs sm:text-sm text-slate-300 leading-relaxed mt-2">{project.summary}</p>
        <div className="mt-4 pt-3 border-t border-slate-800">
          <div className="text-[10px] font-mono-tech uppercase tracking-wider text-slate-400 mb-1">
            End-to-End Data Flow
          </div>
          <div className="text-xs font-mono-tech text-emerald-300 bg-slate-950/90 border border-slate-800 rounded-lg p-3">
            {project.dataFlowSummary}
          </div>
        </div>
      </div>

      <div className="iiot-panel p-5">
        <div className="text-[10px] font-mono-tech uppercase tracking-wider text-amber-300 mb-2.5">
          Key Capabilities &amp; Operational Use Cases
        </div>
        <ul className="space-y-2 text-xs sm:text-sm text-slate-200">
          {project.useCases.map((useCase) => (
            <li key={useCase} className="flex items-start gap-2.5">
              <span className="text-sky-400 mt-0.5">◆</span>
              <span>{useCase}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

function DemoStackTab({ project }: { project: Project }) {
  return (
    <div className="max-w-3xl mx-auto iiot-panel p-5 space-y-4">
      <div>
        <div className="text-[10px] font-mono-tech uppercase tracking-wider text-sky-400">
          Technology Stack &amp; Tooling
        </div>
        <h3 className="text-base sm:text-lg font-semibold text-white mt-0.5">{project.title}</h3>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
        {project.technologies.map((tech) => (
          <div
            key={tech}
            className="rounded-lg bg-slate-900 border border-slate-800 p-3 flex items-center gap-2"
          >
            <span className="w-2 h-2 rounded-full bg-sky-400"></span>
            <span className="text-xs font-mono-tech text-slate-100">{tech}</span>
          </div>
        ))}
      </div>
      <div className="pt-3 border-t border-slate-800 text-xs text-slate-400 leading-relaxed">
        Designed for modular edge-to-cloud integration, self-contained simulation fidelity, and clear
        operator observability.
      </div>
    </div>
  );
}

function DemoModalPanel({ project, onClose }: { project: Project; onClose: () => void }) {
  const [activeTab, setActiveTab] = useState<DemoTab>("dashboard");
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  // Move focus into the dialog when it opens.
  useEffect(() => {
    closeButtonRef.current?.focus();
  }, []);

  return (
    <>
      {/* Modal Top Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 sm:px-6 py-3.5 bg-[#0a0e15] border-b border-slate-800/90 shrink-0">
        <div className="flex items-center gap-3 min-w-0">
          <div
            id="demo-modal-icon"
            className="w-9 h-9 rounded-lg bg-sky-500/15 border border-sky-400/30 flex items-center justify-center text-sky-400 shrink-0"
          >
            <svg
              className="w-5 h-5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth="1.8"
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M3.75 3v11.25A2.25 2.25 0 006 16.5h2.25M3.75 3h-1.5m1.5 0h16.5m0 0h1.5m-1.5 0v11.25A2.25 2.25 0 0118 16.5h-2.25m-7.5 0h7.5m-7.5 0l-1 3m8.5-3l1 3m0 0l.5 1.5m-.5-1.5h-9.5m0 0l-.5 1.5"
              />
            </svg>
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h2
                id="demo-modal-title"
                className="text-base sm:text-lg font-semibold text-white truncate"
              >
                {project.title}
              </h2>
              <span
                id="demo-modal-category"
                className="text-[10px] font-medium uppercase tracking-wider px-2 py-0.5 rounded bg-sky-500/15 text-sky-300 border border-sky-400/25"
              >
                {project.categoryLabel}
              </span>
              <span
                id="demo-modal-status"
                className="text-[10px] font-medium px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-300 border border-emerald-400/25"
              >
                {project.status}
              </span>
            </div>
            <p className="text-[10px] sm:text-[11px] font-mono-tech text-amber-300/90 tracking-wide mt-0.5">
              DEMO MODE — SIMULATED TELEMETRY — NOT CONNECTED TO LIVE EQUIPMENT
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            id="demo-back-gallery-btn"
            onClick={onClose}
            className="px-3 py-1.5 rounded-lg text-xs font-medium text-slate-300 hover:text-white bg-slate-800/80 hover:bg-slate-700/80 border border-slate-700 transition cursor-pointer"
          >
            ← Back to Showcase
          </button>
          <button
            ref={closeButtonRef}
            type="button"
            id="demo-close-btn"
            onClick={onClose}
            className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-400 hover:text-white bg-slate-800/80 hover:bg-rose-500/20 border border-slate-700 hover:border-rose-400/40 transition cursor-pointer"
            aria-label="Close demonstration modal"
          >
            <svg
              className="w-4 h-4"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth="2"
              aria-hidden="true"
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
      </div>

      {/* Modal Navigation Tabs */}
      <div
        className="flex items-center gap-1 px-4 sm:px-6 bg-[#0d121b] border-b border-slate-800/90 overflow-x-auto shrink-0"
        role="tablist"
        aria-label="Demonstration views"
      >
        {DEMO_TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={activeTab === tab.id}
            data-demo-tab={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`iiot-tab-btn px-3.5 py-2.5 text-xs font-medium whitespace-nowrap cursor-pointer${
              activeTab === tab.id ? " active" : ""
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Modal Scrollable Workspace */}
      <div
        id="demo-modal-body"
        className="flex-1 overflow-y-auto p-4 sm:p-6 custom-scroll bg-[#090d14]"
      >
        {activeTab === "dashboard" ? renderDemoComponent(project) : null}
        {activeTab === "overview" ? <DemoOverviewTab project={project} /> : null}
        {activeTab === "architecture" ? (
          <ArchitectureDiagram architectureId={project.architectureId} />
        ) : null}
        {activeTab === "stack" ? <DemoStackTab project={project} /> : null}
      </div>
    </>
  );
}

interface ProjectDemoModalProps {
  project: Project | null;
  open: boolean;
  onClose: () => void;
}

/**
 * Full-screen project demonstration modal (z-index 70). The backdrop stays
 * mounted so its opacity transition can play on open/close; the shell and its
 * simulators only exist while `open` is true, which guarantees every demo's
 * timers/engines are cleaned up the moment the modal closes.
 */
export function ProjectDemoModal({ project, open, onClose }: ProjectDemoModalProps) {
  const isVisible = open && project !== null;

  return (
    <div
      id="demo-modal-backdrop"
      className={`demo-modal-backdrop${isVisible ? " open" : ""}`}
      role="dialog"
      aria-modal="true"
      aria-labelledby="demo-modal-title"
      aria-hidden={!isVisible}
      onClick={(e) => {
        if (e.target === e.currentTarget && isVisible) onClose();
      }}
    >
      {isVisible && project ? (
        <div className="demo-modal-shell">
          <DemoModalPanel key={project.id} project={project} onClose={onClose} />
        </div>
      ) : null}
    </div>
  );
}
