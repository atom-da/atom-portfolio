"use client";
import { useEffect, useRef, useState } from "react";

/**
 * Decides whether a WebGL scene may run: WebGL must exist, the visitor must not prefer reduced
 * motion, and the scene must be near the viewport. `active` pauses rendering when it scrolls away.
 */
export function useSceneGate<T extends HTMLElement>(rootMargin = "200px", idle = false) {
  const ref = useRef<T>(null);
  const [state, setState] = useState({ supported: false, checked: false, near: false, active: false });

  useEffect(() => {
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let supported = false;
    try {
      const c = document.createElement("canvas");
      supported = !!(c.getContext("webgl2") || c.getContext("webgl"));
    } catch { supported = false; }
    const ok = supported && !reduce;
    const el = ref.current;
    if (!el || !ok) { setState((s) => ({ ...s, supported: ok, checked: true })); return; }
    let io: IntersectionObserver | undefined;
    let cancelled = false;
    let inView = false; // kept apart from `active`, so coming back to the tab can resume the scene
    const start = () => {
      if (cancelled) return;
      io = new IntersectionObserver(([e]) => {
      inView = e.isIntersecting;
        setState((s) => ({ supported: true, checked: true, near: s.near || inView, active: inView && !document.hidden }));
      }, { rootMargin });
      io.observe(el);
    };
    // The hero waits until the page has loaded and the browser is idle, so text and buttons are ready first.
    let idleId: number | undefined;
    const later = () => { idleId = typeof requestIdleCallback === "function" ? requestIdleCallback(start, { timeout: 2500 }) : setTimeout(start, 1200) as unknown as number; };
    if (!idle) start(); else if (document.readyState === "complete") later(); else window.addEventListener("load", later, { once: true });
    const onVis = () => setState((s) => ({ ...s, active: inView && !document.hidden }));
    document.addEventListener("visibilitychange", onVis);
    return () => {
      cancelled = true;
      io?.disconnect();
      window.removeEventListener("load", later);
      if (idleId !== undefined) { if (typeof cancelIdleCallback === "function") cancelIdleCallback(idleId); else clearTimeout(idleId); }
      document.removeEventListener("visibilitychange", onVis);
    };
  }, [rootMargin, idle]);

  return [ref, state] as const;
}
