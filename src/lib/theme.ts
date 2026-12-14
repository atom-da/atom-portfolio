"use client";
import { useSyncExternalStore } from "react";

/**
 * Two themes, chosen by the visitor's device (no picker): Ember (orange on warm black) when the
 * device is in dark mode, Sunrise (white and orange) otherwise. It follows the setting live.
 */
export const THEMES = [
  { id: "ember", name: "Ember", note: "Orange on warm black" },
  { id: "sunrise", name: "Sunrise", note: "White and orange" },
] as const;
export type Theme = (typeof THEMES)[number]["id"];
const QUERY = "(prefers-color-scheme: dark)";

/** Runs in <head> before paint so the page never flashes the wrong theme, then follows device changes. */
export const themeScript = `(function(){var d=document.documentElement;function set(m){d.dataset.theme=m.matches?"ember":"sunrise";}try{localStorage.removeItem("theme");var m=matchMedia("${QUERY}");set(m);m.addEventListener("change",function(){set(m);});}catch(e){d.dataset.theme="sunrise";}})();`;

function read(): Theme {
  return document.documentElement.dataset.theme === "ember" ? "ember" : "sunrise";
}

function subscribe(cb: () => void) {
  const mo = new MutationObserver(cb);
  mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  return () => mo.disconnect();
}

export function useTheme(): Theme {
  return useSyncExternalStore(subscribe, read, () => "sunrise");
}

export const isDark = (t: Theme) => t === "ember";

/** Reads a theme colour (a CSS custom property) as seen from an element, e.g. inside a dark band. */
export function cssColor(el: Element | null, name: string, fallback: string) {
  if (!el) return fallback;
  const v = getComputedStyle(el).getPropertyValue(name).trim();
  return v || fallback;
}
