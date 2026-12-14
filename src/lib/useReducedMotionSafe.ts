"use client";
import { useSyncExternalStore } from "react";

const query = "(prefers-reduced-motion: reduce)";
const subscribe = (cb: () => void) => {
  const m = matchMedia(query);
  m.addEventListener("change", cb);
  return () => m.removeEventListener("change", cb);
};

/** Reduced-motion preference that matches the server render during hydration (server: false). */
export function useReducedMotionSafe() {
  return useSyncExternalStore(subscribe, () => matchMedia(query).matches, () => false);
}
