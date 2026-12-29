"use client";

import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef,
  type CSSProperties,
  type KeyboardEvent,
  type PointerEvent,
} from "react";
import { CORD_META, SECTION_CONFIG, type SectionKey } from "../data/sections";

export interface PullCordHandle {
  /** Fling the cord downward with spring physics. */
  pull: (distance?: number) => void;
  /** Move the cord's anchor point (projected from the 3D lampshade rim). */
  setAnchor: (x: number, y: number) => void;
}

interface PullCordProps {
  section: SectionKey;
  active: boolean;
  onPull: (section: SectionKey) => void;
}

interface CordPhysics {
  anchorX: number;
  anchorY: number;
  stretch: number;
  velocity: number;
  dragging: boolean;
  dragStartY: number;
  pointerMoved: boolean;
  frame: number | null;
}

const MAX_DRAG = 46;
const MIN_STRETCH = -10;
const THRESHOLD = 14;
const DEFAULT_PULL = 34;

/**
 * Screen-projected hanging pull cord. The SVG geometry is driven imperatively
 * by a spring simulation (no React re-render per animation frame); only the
 * pointer / keyboard handlers are bound through JSX.
 */
export const PullCord = forwardRef<PullCordHandle, PullCordProps>(function PullCord(
  { section, active, onPull },
  ref,
) {
  const meta = CORD_META[section];
  const cfg = SECTION_CONFIG[section];
  const lineRef = useRef<SVGLineElement>(null);
  const handleRef = useRef<SVGGElement>(null);
  const hitRef = useRef<SVGRectElement>(null);

  const physicsRef = useRef<CordPhysics>({
    anchorX: meta.defaultAnchor.x,
    anchorY: meta.defaultAnchor.y,
    stretch: 0,
    velocity: 0,
    dragging: false,
    dragStartY: 0,
    pointerMoved: false,
    frame: null,
  });

  // Cancel any pending spring frame on unmount.
  useEffect(() => {
    const physics = physicsRef.current;
    return () => {
      if (physics.frame !== null) {
        cancelAnimationFrame(physics.frame);
        physics.frame = null;
      }
    };
  }, []);

  const renderGeometry = (stretch: number) => {
    const physics = physicsRef.current;
    const line = lineRef.current;
    const handle = handleRef.current;
    const hit = hitRef.current;
    if (!line || !handle) return;

    const clamped = Math.max(MIN_STRETCH, Math.min(MAX_DRAG + 12, stretch));
    const endY = physics.anchorY + cfg.cordLength + clamped;

    line.setAttribute("x1", physics.anchorX.toFixed(2));
    line.setAttribute("y1", physics.anchorY.toFixed(2));
    line.setAttribute("x2", physics.anchorX.toFixed(2));
    line.setAttribute("y2", endY.toFixed(2));
    handle.setAttribute(
      "transform",
      `translate(${physics.anchorX.toFixed(2)}, ${(endY + cfg.handleOffsetY).toFixed(2)})`,
    );
    if (hit) {
      hit.setAttribute("x", (physics.anchorX - 14).toFixed(2));
      hit.setAttribute("y", (physics.anchorY - 6).toFixed(2));
      hit.setAttribute("height", (cfg.cordLength + clamped + 26).toFixed(2));
    }
  };

  const animateSpring = () => {
    const physics = physicsRef.current;
    if (physics.dragging) return;
    const stiffness = 0.25;
    const damping = 0.74;
    const force = -stiffness * physics.stretch;

    physics.velocity = (physics.velocity + force) * damping;
    physics.stretch += physics.velocity;
    renderGeometry(physics.stretch);

    if (Math.abs(physics.stretch) > 0.12 || Math.abs(physics.velocity) > 0.12) {
      physics.frame = requestAnimationFrame(animateSpring);
    } else {
      physics.stretch = 0;
      physics.velocity = 0;
      renderGeometry(0);
      physics.frame = null;
    }
  };

  const pull = (distance: number = DEFAULT_PULL) => {
    const physics = physicsRef.current;
    if (physics.frame !== null) cancelAnimationFrame(physics.frame);
    physics.stretch = distance;
    physics.velocity = 2.2;
    renderGeometry(physics.stretch);
    physics.frame = requestAnimationFrame(animateSpring);
  };

  const setAnchor = (x: number, y: number) => {
    const physics = physicsRef.current;
    physics.anchorX = x;
    physics.anchorY = y;
    renderGeometry(physics.stretch);
  };

  useImperativeHandle(ref, () => ({ pull, setAnchor }));

  const handlePointerDown = (e: PointerEvent<SVGGElement>) => {
    e.stopPropagation();
    const physics = physicsRef.current;
    physics.dragging = true;
    physics.pointerMoved = false;
    physics.dragStartY = e.clientY;
    if (physics.frame !== null) {
      cancelAnimationFrame(physics.frame);
      physics.frame = null;
    }
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Pointer capture may be unavailable for synthetic events.
    }
  };

  const handlePointerMove = (e: PointerEvent<SVGGElement>) => {
    const physics = physicsRef.current;
    if (!physics.dragging) return;
    e.stopPropagation();
    const dy = e.clientY - physics.dragStartY;
    if (Math.abs(dy) > 4) physics.pointerMoved = true;
    physics.stretch = dy > 0 ? Math.min(MAX_DRAG, dy * 0.78) : Math.max(-6, dy * 0.3);
    renderGeometry(physics.stretch);
  };

  const handlePointerUp = (e: PointerEvent<SVGGElement>) => {
    const physics = physicsRef.current;
    if (!physics.dragging) return;
    e.stopPropagation();
    physics.dragging = false;
    try {
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
    } catch {
      // Ignore capture release errors.
    }

    if (!physics.pointerMoved) {
      pull(DEFAULT_PULL);
      onPull(section);
    } else if (physics.stretch >= THRESHOLD) {
      pull(Math.max(DEFAULT_PULL, physics.stretch));
      onPull(section);
    } else {
      physics.frame = requestAnimationFrame(animateSpring);
    }
  };

  const handlePointerCancel = (e: PointerEvent<SVGGElement>) => {
    e.stopPropagation();
    const physics = physicsRef.current;
    physics.dragging = false;
    physics.frame = requestAnimationFrame(animateSpring);
  };

  const handleKeyDown = (e: KeyboardEvent<SVGGElement>) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      pull(DEFAULT_PULL);
      onPull(section);
    }
  };

  const { handle, tooltip } = meta;
  const hitWidth = handle.ring ? 30 : 28;
  const hitOffsetX = handle.ring ? -15 : -14;

  return (
    <g
      id={`cord-${section}`}
      className={`pull-cord-interactive${active ? " active" : ""}`}
      style={
        {
          "--cord-hue": meta.hue,
          "--cord-color": meta.color,
          "--cord-glow": meta.glow,
        } as CSSProperties
      }
      role="button"
      tabIndex={0}
      aria-label={meta.ariaLabel}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerCancel}
      onKeyDown={handleKeyDown}
    >
      <rect
        id={`cord-hit-${section}`}
        ref={hitRef}
        x={meta.defaultAnchor.x + hitOffsetX}
        y={meta.defaultAnchor.y - 6}
        width={hitWidth}
        height={cfg.cordLength + 26}
        fill="transparent"
      />
      <line
        id={`cord-line-${section}`}
        ref={lineRef}
        className="shade-cord-string"
        x1={meta.defaultAnchor.x}
        y1={meta.defaultAnchor.y}
        x2={meta.defaultAnchor.x}
        y2={meta.defaultAnchor.y + cfg.cordLength}
        strokeWidth={2}
        strokeLinecap="round"
      />
      <g
        id={`cord-handle-${section}`}
        ref={handleRef}
        transform={`translate(${meta.defaultAnchor.x}, ${
          meta.defaultAnchor.y + cfg.cordLength + cfg.handleOffsetY
        })`}
      >
        <rect
          x={handle.rectX}
          y={handle.rectY}
          width={handle.rectWidth}
          height={handle.rectHeight}
          rx={handle.rectRx}
          fill="#2a2f36"
          stroke={meta.color}
          strokeWidth={handle.strokeWidth}
        />
        {handle.ring ? (
          <>
            <circle
              className="shade-cord-bead"
              cx={0}
              cy={0}
              r={6.8}
              style={{ fill: "#0c0e10", stroke: meta.color, strokeWidth: 2 }}
            />
            <circle cx={0} cy={0} r={2.3} fill={meta.color} opacity={0.95} />
          </>
        ) : (
          <circle className="shade-cord-bead" cx={0} cy={0} r={6.5} />
        )}
        <g className="cord-tooltip" transform={`translate(${tooltip.translateX}, 0)`}>
          <rect
            x={tooltip.rectX}
            y={-8}
            width={tooltip.rectWidth}
            height={16}
            rx={8}
            fill="rgba(12,14,18,0.94)"
            stroke={tooltip.borderColor}
            strokeWidth={0.8}
          />
          <text
            x={tooltip.textX}
            y={3}
            textAnchor="middle"
            fill={tooltip.textColor}
            fontSize={8.5}
            fontWeight={500}
            letterSpacing="0.06em"
          >
            {tooltip.label}
          </text>
        </g>
      </g>
    </g>
  );
});
