"use client";

import { useEffect, useRef, useState } from "react";

interface MegaWordProps {
  /** The word rendered as the giant outlined backdrop, e.g. "DEVELOPER". */
  text: string;
}

const FALLBACK_FONT_SIZE = 300;
const FALLBACK_WIDTH = 1500;
const FALLBACK_ASCENT = 221;

/**
 * The oversized outlined word behind the hero. It measures its own glyph box
 * on a canvas once the display font has loaded and fits the SVG viewBox edge
 * to edge, exactly like the reference's wordmark — just self-contained in React.
 */
export function MegaWord({ text }: MegaWordProps) {
  const svgRef = useRef<SVGSVGElement>(null);
  const textRef = useRef<SVGTextElement>(null);
  const [box, setBox] = useState<{ w: number; h: number } | null>(null);

  useEffect(() => {
    let cancelled = false;

    const measure = () => {
      const tx = textRef.current;
      if (!tx) return;
      const family = getComputedStyle(tx).fontFamily || "sans-serif";
      const ctx = document.createElement("canvas").getContext("2d");
      if (!ctx) return;
      ctx.font = `900 ${FALLBACK_FONT_SIZE}px ${family}`;
      const metrics = ctx.measureText(text);
      const w = metrics.width || FALLBACK_WIDTH;
      const h = metrics.actualBoundingBoxAscent || FALLBACK_ASCENT;
      if (cancelled) return;
      setBox((prev) => (prev && Math.abs(prev.w - w) < 1 && Math.abs(prev.h - h) < 1 ? prev : { w, h }));
    };

    const run = async () => {
      try {
        await document.fonts.ready;
      } catch {
        /* ignore */
      }
      measure();
    };

    void run();
    // Belt and braces: re-measure if a late font swap changed the metrics.
    const timer = window.setTimeout(measure, 700);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [text]);

  const w = box?.w ?? FALLBACK_WIDTH;
  const h = box?.h ?? FALLBACK_ASCENT;

  return (
    <svg
      ref={svgRef}
      className="mega"
      data-b="mega"
      viewBox={`-3 -3 ${w + 6} ${h + 6}`}
      preserveAspectRatio="none"
      role="img"
      aria-label={text}
    >
      <text ref={textRef} x={0} y={h}>
        {text}
      </text>
    </svg>
  );
}
