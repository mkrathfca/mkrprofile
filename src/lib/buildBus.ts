/**
 * Tiny event bus so navigation / CTA components can talk to the imperative
 * build engine without sharing React state or prop-drilling refs.
 */
const TAKEOVER_EVENT = "mr:build-takeover";
const REPLAY_EVENT = "mr:build-replay";
const START_EVENT = "mr:build-start";

function emit(name: string) {
  if (typeof window !== "undefined") window.dispatchEvent(new Event(name));
}

/** Called when the visitor navigates manually: the autopilot yields control. */
export function requestBuildTakeover() {
  emit(TAKEOVER_EVENT);
}

/** Restart the full 18-agent build from the top. */
export function requestBuildReplay() {
  emit(REPLAY_EVENT);
}

/** Start or resume the build (used by "Watch it build" style buttons). */
export function requestBuildStart() {
  emit(START_EVENT);
}

export function onBuildEvent(
  handlers: Partial<{ takeover: () => void; replay: () => void; start: () => void }>,
): () => void {
  if (typeof window === "undefined") return () => {};
  const pairs: Array<[string, (() => void) | undefined]> = [
    [TAKEOVER_EVENT, handlers.takeover],
    [REPLAY_EVENT, handlers.replay],
    [START_EVENT, handlers.start],
  ];
  for (const [name, fn] of pairs) if (fn) window.addEventListener(name, fn);
  return () => {
    for (const [name, fn] of pairs) if (fn) window.removeEventListener(name, fn);
  };
}
