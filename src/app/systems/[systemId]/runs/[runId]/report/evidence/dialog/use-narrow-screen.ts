import { useSyncExternalStore } from "react";

const NARROW = "(max-width: 45rem)";

function subscribe(onChange: () => void): () => void {
  const media = window.matchMedia(NARROW);
  media.addEventListener("change", onChange);
  return () => media.removeEventListener("change", onChange);
}

/**
 * Tells whether the screen is narrow, where the evidence opens as a bottom sheet.
 * @returns true on narrow screens, false on the server
 */
export function useNarrowScreen(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(NARROW).matches,
    () => false,
  );
}
