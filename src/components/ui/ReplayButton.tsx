"use client";

import type { ButtonHTMLAttributes } from "react";
import { requestBuildReplay } from "@/lib/buildBus";

/**
 * Button that asks the build engine to replay the whole 18-agent animation.
 * Works in live, finished, static and reduced-motion modes.
 */
export function ReplayButton({ children, onClick, ...rest }: ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      type="button"
      onClick={(e) => {
        onClick?.(e);
        if (!e.defaultPrevented) requestBuildReplay();
      }}
      {...rest}
    >
      {children}
    </button>
  );
}
