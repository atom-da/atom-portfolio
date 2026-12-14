"use client";
import { useMemo } from "react";
import { useTheme } from "./theme";

/**
 * Reads colour tokens (CSS custom properties) as seen from an element, so a WebGL scene uses the
 * same colours as the page around it, including inside a dark band. Re-reads when the theme changes.
 */
export function useTokenColors<K extends string>(el: Element | null, names: Record<K, string>, fallback: string): Record<K, string> {
  const theme = useTheme();
  return useMemo(() => {
    const cs = el ? getComputedStyle(el) : null;
    const out = {} as Record<K, string>;
    for (const k in names) out[k] = cs?.getPropertyValue(names[k]).trim() || fallback;
    void theme; // the computed values change with the theme
    return out;
  }, [el, names, fallback, theme]);
}
