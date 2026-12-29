"use client";

import { useEffect, useRef } from "react";

export interface ShortcutHandlers {
  /** Space / play button: start, pause, resume or replay when finished. */
  toggle: () => void;
  /** R: rebuild the page from scratch. */
  replay: () => void;
  /** A: toggle slow animation mode. */
  slow: () => void;
  /** 1 / 2 / 3: explicit playback speed. */
  setSpeed: (speed: number) => void;
  toggleSound: () => void;
  cycleAccent: () => void;
  toggleClean: () => void;
  toggleHelp: () => void;
  closeHelp: () => void;
  isHelpOpen: () => boolean;
  /** Called for scroll keys so manual keyboard scrolling stops the autopilot. */
  takeOver: () => void;
}

const EDITABLE_SELECTOR = "input, textarea, select, [contenteditable=''], [contenteditable='true']";
const INTERACTIVE_SELECTOR =
  "a[href], button, input, select, textarea, summary, [role='button'], [role='menuitem'], [role='link']";
const SCROLL_KEYS = new Set(["ArrowDown", "ArrowUp", "PageDown", "PageUp", "Home", "End"]);

function isEditable(target: EventTarget | null): boolean {
  return target instanceof Element && target.closest(EDITABLE_SELECTOR) !== null;
}

function isInteractive(target: EventTarget | null): boolean {
  return target instanceof Element && target.closest(INTERACTIVE_SELECTOR) !== null;
}

/**
 * Global keyboard shortcuts for the 18-agent build:
 *   Space — play / pause        R — replay          A — slow glide
 *   1 2 3 — 1x / 2x / 0.5x      M — sound           C — accent colour
 *   H — focus (clean) mode      ? — shortcut help   Esc — close help
 *
 * Shortcuts never fire while typing in a field, and Space never scrolls the
 * page when it is controlling the animation. Focused buttons and links keep
 * their native Space activation, so every HUD control works from the keyboard.
 */
export function useKeyboardShortcuts(handlers: ShortcutHandlers) {
  const ref = useRef(handlers);

  useEffect(() => {
    ref.current = handlers;
  });

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const h = ref.current;

      if (e.key === "Escape") {
        if (h.isHelpOpen()) {
          e.preventDefault();
          h.closeHelp();
        }
        return;
      }

      // Never hijack typing.
      if (isEditable(e.target)) return;

      // While the shortcut sheet is open, only "?" toggles it.
      if (h.isHelpOpen()) {
        if (e.key === "?") {
          e.preventDefault();
          if (!e.repeat) h.toggleHelp();
        }
        return;
      }

      const key = e.key;

      if (key === " " || e.code === "Space") {
        // Leave Space alone when a button/link has focus: native activation
        // already runs the matching HUD action, so it must not double-fire.
        if (isInteractive(e.target)) return;
        e.preventDefault();
        if (!e.repeat) h.toggle();
        return;
      }

      if (e.repeat) return;

      if (SCROLL_KEYS.has(key)) {
        h.takeOver();
        return;
      }

      switch (key.length === 1 ? key.toLowerCase() : key) {
        case "r":
          e.preventDefault();
          h.replay();
          break;
        case "a":
          e.preventDefault();
          h.slow();
          break;
        case "1":
          h.setSpeed(1);
          break;
        case "2":
          h.setSpeed(2);
          break;
        case "3":
          h.setSpeed(0.5);
          break;
        case "m":
          h.toggleSound();
          break;
        case "c":
          h.cycleAccent();
          break;
        case "h":
          h.toggleClean();
          break;
        case "?":
          e.preventDefault();
          h.toggleHelp();
          break;
        default:
          break;
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);
}
