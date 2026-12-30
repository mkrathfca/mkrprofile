import { requestBuildTakeover } from "./buildBus";

export function prefersReducedMotion(): boolean {
  return (
    typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

/**
 * Smoothly scroll to an in-page anchor. Manual navigation always yields the
 * autopilot first, so clicking a nav link during the tour drops you into
 * manual mode instead of fighting the agents for the scroll position.
 */
export function scrollToHash(hash: string): boolean {
  if (typeof window === "undefined" || !hash.startsWith("#")) return false;
  const id = hash.slice(1);
  requestBuildTakeover();

  if (id === "top" || id === "") {
    window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? "auto" : "smooth" });
    if (window.location.hash) {
      window.history.replaceState(null, "", window.location.pathname + window.location.search);
    }
    return true;
  }

  const el = document.getElementById(id);
  if (!el) return false;

  // Account for the fixed V2 navigation bar so target headings stay visible.
  const header = document.querySelector<HTMLElement>(".site-header");
  const headerOffset = header ? header.getBoundingClientRect().height : 0;
  const top = el.getBoundingClientRect().top + window.scrollY - headerOffset;
  window.scrollTo({ top: Math.max(0, top), behavior: prefersReducedMotion() ? "auto" : "smooth" });
  window.history.replaceState(null, "", `#${id}`);
  return true;
}
