"use client";
import { useEffect, useState } from "react";
import { contrastRatio } from "@/lib/contrast";
import { useTheme } from "@/lib/theme";

/** One measured line: what was checked, the value measured, and whether it passes. */
function Pass({ ok, v, children }: { ok: boolean; v: React.ReactNode; children: React.ReactNode }) {
  return (
    <li className="grid grid-cols-[1fr_auto_auto] items-center gap-3 border-b border-rule py-2.5 text-[14.5px] last:border-0">
      <span className="text-dim">{children}</span>
      <span className="font-mono text-[13px] tabular-nums text-ink">{v}</span>
      <span className={`inline-flex h-6 items-center gap-1 rounded-full px-2 text-[12px] font-semibold ${ok ? "bg-sage/10 text-sage" : "bg-sun/20 text-ink"}`}>
        <span aria-hidden="true">{ok ? "✓" : "!"}</span>{ok ? "Pass" : "Check"}
      </span>
    </li>
  );
}

function Card({ n, title, note, children }: { n: string; title: string; note: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col rounded-[10px] border border-rule bg-panel p-6">
      <p className="label">{n}</p>
      <h3 className="mt-2 text-lg">{title}</h3>
      <ul className="mt-4 flex-1">{children}</ul>
      <p className="mt-4 text-[13px] leading-relaxed text-dim">{note}</p>
    </div>
  );
}

/** Speed: read from this visit's own page load with the browser's Performance APIs. */
function Speed() {
  const [m, setM] = useState<{ lcp: number | null; cls: number | null; ready: number | null }>({ lcp: null, cls: null, ready: null });
  useEffect(() => {
    const s = { lcp: null as number | null, cls: null as number | null, ready: null as number | null };
    const obs: PerformanceObserver[] = [];
    const watch = (type: string, cb: (e: PerformanceEntry[]) => void) => {
      try {
        if (!PerformanceObserver.supportedEntryTypes.includes(type)) return false;
        const po = new PerformanceObserver((l) => { cb(l.getEntries()); setM({ ...s }); });
        po.observe({ type, buffered: true });
        obs.push(po);
        return true;
      } catch { return false; }
    };
    watch("largest-contentful-paint", (e) => { if (e.length) s.lcp = e[e.length - 1].startTime; });
    if (watch("layout-shift", (es) => {
      for (const e of es as (PerformanceEntry & { value: number; hadRecentInput: boolean })[]) if (!e.hadRecentInput) s.cls = (s.cls ?? 0) + e.value;
    })) s.cls = s.cls ?? 0;
    const nav = performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming | undefined;
    if (nav?.domContentLoadedEventEnd) s.ready = nav.domContentLoadedEventEnd;
    const raf = requestAnimationFrame(() => setM({ ...s }));
    return () => { cancelAnimationFrame(raf); obs.forEach((o) => o.disconnect()); };
  }, []);
  const fmt = (v: number | null, f: (n: number) => string) => (v == null ? "not reported by this browser" : f(v));
  return (
    <Card n="Speed" title="How fast did this page load for you?" note="Measured on your visit, in your browser.">
      <Pass ok={m.lcp != null && m.lcp < 2500} v={fmt(m.lcp, (v) => `${(v / 1000).toFixed(2)} s`)}>Main content painted</Pass>
      <Pass ok={m.cls != null && m.cls < 0.1} v={fmt(m.cls, (v) => v.toFixed(3))}>Layout shift</Pass>
      <Pass ok={m.ready != null && m.ready < 3000} v={fmt(m.ready, (v) => `${Math.round(v)} ms`)}>Page ready</Pass>
    </Card>
  );
}

const PAIRS: [string, string, string][] = [
  ["Body text", "--color-ink", "--color-night"],
  ["Quiet text", "--color-dim", "--color-night"],
  ["Accent text", "--color-accent", "--color-night"],
  ["Button text", "--color-on-pop", "--color-pop"],
];

/** Accessibility: contrast of the real colour tokens, re-measured when the theme changes. */
function Contrast() {
  const theme = useTheme();
  const [r, setR] = useState<number[] | null>(null);
  useEffect(() => {
    // Measured on the next frame, once the theme's colours have been applied.
    const raf = requestAnimationFrame(() => {
      const cs = getComputedStyle(document.documentElement);
      setR(PAIRS.map(([, fg, bg]) => contrastRatio(cs.getPropertyValue(fg), cs.getPropertyValue(bg))));
    });
    return () => cancelAnimationFrame(raf);
  }, [theme]);
  return (
    <Card n="Readability" title="Can everyone read it?" note={`Contrast of this page's ${theme === "ember" ? "dark" : "light"} theme, worked out in your browser (each needs 4.5:1). Switch your device between light and dark mode and it measures again.`}>
      {PAIRS.map(([label], i) => <Pass key={label} ok={!!r && r[i] >= 4.5} v={r ? `${r[i].toFixed(1)}:1` : "…"}>{label}</Pass>)}
    </Card>
  );
}

/** Structure: one h1, no skipped heading levels, and the landmarks screen readers navigate by. */
function Structure() {
  const [s, setS] = useState<{ h1: number; skips: number; headings: number; landmarks: number; alt: number } | null>(null);
  useEffect(() => {
    const raf = requestAnimationFrame(() => {
    const hs = Array.from(document.querySelectorAll<HTMLElement>("main h1, main h2, main h3, main h4")).map((h) => Number(h.tagName[1]));
    const skips = hs.filter((l, i) => i > 0 && l > hs[i - 1] + 1).length;
    const landmarks = document.querySelectorAll("header, nav, main, footer, [role=dialog]").length;
    const noAlt = document.querySelectorAll("img:not([alt])").length;
    setS({ h1: hs.filter((l) => l === 1).length, skips, headings: hs.length, landmarks, alt: noAlt });
    });
    return () => cancelAnimationFrame(raf);
  }, []);
  return (
    <Card n="Structure" title="Is it built properly underneath?" note="Search engines and screen readers read the structure, not the styling. Turn on Blueprint to see it.">
      <Pass ok={s?.h1 === 1} v={s ? s.h1 : "…"}>One main heading</Pass>
      <Pass ok={s?.skips === 0} v={s ? s.headings : "…"}>Heading levels in order</Pass>
      <Pass ok={!!s && s.landmarks >= 4} v={s ? s.landmarks : "…"}>Landmarks for screen readers</Pass>
      <Pass ok={s?.alt === 0} v={s ? s.alt : "…"}>Images without a description</Pass>
    </Card>
  );
}

/** Outlines every section and labels it with the component that draws it. */
function BlueprintSwitch() {
  const [on, setOn] = useState(false);
  useEffect(() => {
    const el = document.documentElement;
    if (on) el.setAttribute("data-blueprint", ""); else el.removeAttribute("data-blueprint");
    return () => el.removeAttribute("data-blueprint");
  }, [on]);
  return (
    <button type="button" role="switch" aria-checked={on} onClick={() => setOn((v) => !v)} className="inline-flex min-h-11 items-center gap-3 rounded-full border border-rule bg-panel px-4 text-sm font-medium transition-colors hover:border-stone">
      <span aria-hidden="true" className={`relative h-5 w-9 rounded-full transition-colors duration-150 ${on ? "bg-stone" : "bg-rule"}`}>
        <span className={`absolute top-0.5 h-4 w-4 rounded-full bg-panel shadow-[0_1px_2px_rgba(14,31,26,.07)] transition-transform duration-150 ease-out ${on ? "translate-x-[18px]" : "translate-x-0.5"}`} />
      </span>
      Blueprint view
    </button>
  );
}

export function LiveChecks() {
  return (
    <div data-bp="<LiveChecks />">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <div>
          <h3 className="max-w-[22ch] font-heading text-[32px] font-semibold leading-[1.1] tracking-[-0.03em] md:text-[40px]">This page checks itself</h3>
          <p className="mt-3 max-w-[52ch] text-[15px] leading-relaxed text-dim">For engineers: speed, contrast and structure, measured in your browser while you read.</p>
        </div>
        <BlueprintSwitch />
      </div>
      <div className="mt-10 grid gap-5 md:grid-cols-3">
        <Speed />
        <Contrast />
        <Structure />
      </div>
    </div>
  );
}
