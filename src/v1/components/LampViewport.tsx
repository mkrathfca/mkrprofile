"use client";

import { useEffect, useRef, type CSSProperties, type RefObject } from "react";
import { CORD_META, SECTION_ORDER, type HueConfig, type SectionKey } from "../data/sections";
import {
  createLampEngine,
  type LampEngine,
  type LampProjection,
} from "../lib/lampEngine";
import { PullCord, type PullCordHandle } from "./PullCord";

interface LampViewportProps {
  isOn: boolean;
  hue: HueConfig;
  activeSection: SectionKey;
  hint: string;
  cordHandlesRef: RefObject<Record<SectionKey, PullCordHandle | null>>;
  shadeGroupRef: RefObject<SVGGElement | null>;
  onActivateSection: (section: SectionKey) => void;
  onLegendSelect: (section: SectionKey) => void;
  onTurnOff: () => void;
  onProject: (projection: LampProjection) => void;
}

/**
 * Left column of the V1 stage: the Three.js desk lamp, the SVG overlay that
 * hosts the five screen-projected pull cords, the quick-select legend pills and
 * the 360° rotation / lights-off controls.
 */
export function LampViewport({
  isOn,
  hue,
  activeSection,
  hint,
  cordHandlesRef,
  shadeGroupRef,
  onActivateSection,
  onLegendSelect,
  onTurnOff,
  onProject,
}: LampViewportProps) {
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const readoutRef = useRef<HTMLSpanElement>(null);
  const engineRef = useRef<LampEngine | null>(null);

  // Latest reactive values, read by the imperative engine without recreating it.
  const isOnRef = useRef(isOn);
  const hueRef = useRef(hue);
  const onProjectRef = useRef(onProject);

  useEffect(() => {
    isOnRef.current = isOn;
    hueRef.current = hue;
    onProjectRef.current = onProject;
  });

  // Push lamp power and hue changes into the imperative Three.js engine.
  // (The engine reads the refs above only when it is first created.)
  useEffect(() => {
    const engine = engineRef.current;
    if (!engine) return;
    engine.setLit(isOn);
    engine.setHueColor(hue.hue, hue.sat, hue.light);
  }, [isOn, hue]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const stage = stageRef.current;
    const readout = readoutRef.current;
    if (!canvas || !stage || !readout) return;

    let cancelled = false;
    const timer = window.setTimeout(() => {
      if (cancelled) return;
      const engine = createLampEngine({
        canvas,
        stage,
        readout,
        onProject: (projection) => onProjectRef.current(projection),
      });
      engineRef.current = engine;
      engine.setLit(isOnRef.current);
      const activeHue = hueRef.current;
      engine.setHueColor(activeHue.hue, activeHue.sat, activeHue.light);
    }, 8);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
      if (engineRef.current) {
        engineRef.current.dispose();
        engineRef.current = null;
      }
    };
  }, []);

  const handleResetView = () => {
    engineRef.current?.resetView();
  };

  return (
    <div className="lamp-3d-viewport relative flex flex-col items-center justify-center w-[290px] sm:w-[335px] lg:w-[360px] shrink-0 select-none">
      {/* Ambient Light Spill Connecting 3D Lamp to Right Stage Card */}
      <div className="light-beam-spill" aria-hidden="true"></div>

      {/* Interactive 360° 3D Stage */}
      <div
        id="lamp-3d-stage"
        ref={stageRef}
        className="lamp-3d-stage"
        title="Drag anywhere to rotate lamp 360° horizontally & vertically • Double-click to reset"
      >
        {/* Real-Time Three.js WebGL 3D Canvas */}
        <canvas
          id="lamp-webgl-canvas"
          ref={canvasRef}
          aria-label="Interactive 360-Degree 3D Desk Lamp"
        ></canvas>

        {/* Real-Time 3D-to-2D Projected Interactive Pull Cords Overlay */}
        <svg
          id="lamp-cords-overlay"
          className="lamp-cords-overlay"
          viewBox="0 0 340 430"
          aria-label="Interactive Pull Cords"
        >
          <g id="shade-cords-group" ref={shadeGroupRef}>
            {SECTION_ORDER.map((key) => (
              <PullCord
                key={key}
                section={key}
                active={isOn && activeSection === key}
                onPull={onActivateSection}
                ref={(instance) => {
                  cordHandlesRef.current[key] = instance;
                }}
              />
            ))}
          </g>
        </svg>
      </div>

      {/* Color-Coded Quick-Select Legend Pills Below Lamp Base */}
      <div className="flex flex-wrap items-center justify-center gap-1.5 -mt-1 mb-1.5 z-20">
        {SECTION_ORDER.map((key) => {
          const meta = CORD_META[key];
          const isActive = isOn && activeSection === key;
          return (
            <button
              key={key}
              type="button"
              className={`legend-pill inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-medium cursor-pointer${
                isActive ? " active" : ""
              }`}
              data-section={key}
              style={{ "--pill-hue": meta.hue } as CSSProperties}
              onClick={() => onLegendSelect(key)}
            >
              {meta.legend.ring ? (
                <span className="w-2 h-2 rounded-full border border-amber-400 bg-black"></span>
              ) : (
                <span
                  className="w-2 h-2 rounded-full"
                  style={{ background: meta.legend.color }}
                ></span>
              )}
              <span>{meta.legend.label}</span>
            </button>
          );
        })}
      </div>

      {/* Hint Label Below Base */}
      <p
        id="cord-hint"
        className="cord-hint text-[11.5px] sm:text-xs font-semibold tracking-wide text-center"
      >
        {hint}
      </p>

      {/* 360° 3D Rotation Indicator & Quick-Reset Pill + Lights Off Toggle */}
      <div className="flex flex-wrap items-center justify-center gap-2 mt-2 z-20">
        <button
          type="button"
          id="reset-3d-btn"
          className="lamp-3d-badge cursor-pointer"
          title="Drag the desk lamp to rotate 360° horizontally & vertically • Click or double-click lamp to reset"
          onClick={handleResetView}
        >
          <svg
            className="w-3 h-3 opacity-80"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth="1.8"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M21 7.5l-9-5.25L3 7.5m18 0l-9 5.25m9-5.25v9l-9 5.25M3 7.5l9 5.25M3 7.5v9l9 5.25m0-9v9"
            />
          </svg>
          <span id="lamp-3d-readout" ref={readoutRef}>
            360° 3D • Drag lamp
          </span>
        </button>

        <button
          type="button"
          id="base-lights-off-btn"
          className={`px-3 py-1 rounded-full text-[10px] tracking-[0.16em] uppercase text-gray-400 hover:text-white bg-white/[0.03] hover:bg-white/[0.08] border border-white/[0.08] transition cursor-pointer${
            isOn ? "" : " opacity-0 pointer-events-none"
          }`}
          aria-label="Turn off desk lamp"
          aria-hidden={!isOn}
          tabIndex={isOn ? 0 : -1}
          onClick={onTurnOff}
        >
          Lights Off
        </button>
      </div>
    </div>
  );
}
