"use client";

import { useEffect, useRef } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Keyboard, X } from "lucide-react";
import { KEYBOARD_SHORTCUTS, type ShortcutInfo } from "./agentConfig";

const EXTRA_SHORTCUTS: ShortcutInfo[] = [
  {
    keys: ["?"],
    label: "Shortcut sheet",
    description: "Open or close this panel",
  },
  {
    keys: ["Auto"],
    label: "Auto tour",
    description: "HUD button — auto-scroll during the build and glide when done",
  },
  {
    keys: ["Esc"],
    label: "Close",
    description: "Dismiss this panel",
  },
];

const ALL_SHORTCUTS: ShortcutInfo[] = [...KEYBOARD_SHORTCUTS, ...EXTRA_SHORTCUTS];

export interface ShortcutHelpProps {
  open: boolean;
  onClose: () => void;
}

export function ShortcutHelp({ open, onClose }: ShortcutHelpProps) {
  const reduce = useReducedMotion();
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const t = window.setTimeout(() => closeRef.current?.focus({ preventScroll: true }), 40);
    return () => window.clearTimeout(t);
  }, [open]);

  return (
    <div className="help-anchor" data-hud>
      <AnimatePresence>
        {open ? (
          <motion.div
            key="shortcut-help"
            id="shortcut-help"
            className="help-pop"
            role="dialog"
            aria-modal="false"
            aria-labelledby="shortcut-help-title"
            initial={{ opacity: 0, y: reduce ? 0 : 12, scale: reduce ? 1 : 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: reduce ? 0 : 8, scale: reduce ? 1 : 0.98 }}
            transition={{ duration: reduce ? 0 : 0.2, ease: [0.2, 0.8, 0.2, 1] }}
          >
            <div className="help-head">
              <h2 id="shortcut-help-title">
                <Keyboard aria-hidden="true" />
                Shortcuts &amp; controls
              </h2>
              <button
                ref={closeRef}
                type="button"
                className="help-close"
                onClick={onClose}
                aria-label="Close shortcuts"
              >
                <X aria-hidden="true" />
              </button>
            </div>

            <ul className="keys">
              {ALL_SHORTCUTS.map((item) => (
                <li key={item.label}>
                  <span className="kk">
                    {item.keys.map((k) => (
                      <kbd key={k}>{k}</kbd>
                    ))}
                  </span>
                  <span className="kt">
                    <b>{item.label}</b>
                    <em>{item.description}</em>
                  </span>
                </li>
              ))}
            </ul>

            <p className="help-note">
              Space never scrolls the page while it controls the build, and shortcuts stay quiet
              while you are typing in a field. On touch screens, use the buttons in the bar below.
            </p>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
