"use client";
import { motion, useInView } from "motion/react";
import { useRef } from "react";
import { capabilities } from "@/content";
import { SplitText } from "./SplitText";
import { BigWords } from "./BigWords";

type Cap = (typeof capabilities)[number];
const ease = [0.16, 1, 0.3, 1] as const;
const enter = (d = 0) => ({ initial: { opacity: 0, y: 10 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.3, ease, delay: d } });

/** A small picture for each item, drawn in code (no stock art). Decorative: the text carries the meaning. */
function Visual({ id }: { id: Cap["id"] }) {
  if (id === "team") {
    // Two ways to work: me alone from brief to launch, or one frontend dot in a team of four disciplines.
    const steps = ["Brief", "Design", "Build", "Launch"];
    const cols = [["Design", 2, "stone"], ["Frontend", 3, "pop"], ["Backend", 2, "sage"], ["QA", 1, "ink"]] as const;
    const head = (a: string, b: string) => <p className="flex items-baseline justify-between gap-3 text-[13px]"><span className="font-semibold text-ink">{a}</span><span className="text-dim">{b}</span></p>;
    return (
      <div className="flex h-full flex-col justify-center gap-4">
        <div className="rounded-lg border border-rule bg-panel p-5">
          {head("On my own", "One point of contact")}
          <div className="relative mt-5 grid grid-cols-4">
            <span className="absolute left-[12.5%] right-[12.5%] top-[17px] h-0.5 bg-rule" />
            <motion.span className="absolute left-[12.5%] right-[12.5%] top-[17px] h-0.5 origin-left bg-pop" initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ duration: 0.6, ease, delay: 0.1 }} />
            {steps.map((s, k) => (
              <div key={s} className="relative flex flex-col items-center gap-2">
                <motion.span initial={{ opacity: 0, scale: 0.6 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.2, ease, delay: 0.1 + k * 0.15 }}
                  className={`grid h-9 w-9 place-items-center rounded-full border-2 border-panel text-[11px] font-semibold ${k ? "" : "bg-pop text-on-pop"}`}
                  style={k ? { background: "color-mix(in srgb, var(--color-pop) 28%, var(--color-panel))" } : undefined}>{k ? "" : "Me"}</motion.span>
                <span className="text-[12px] text-dim">{s}</span>
              </div>
            ))}
          </div>
        </div>
        <div className="rounded-lg border border-rule bg-panel p-5">
          {head("In a team", "Bigger scope, shared load")}
          <div className="mt-5 grid grid-cols-4 gap-2">
            {cols.map(([name, n, tone], c) => (
              <div key={name} className="flex flex-col items-center gap-2">
                <span className="flex h-9 items-center justify-center -space-x-1.5 sm:-space-x-2">
                  {Array.from({ length: n }, (_, k) => {
                    const me = c === 1 && k === 0;
                    return (
                      <motion.span key={k} initial={{ opacity: 0, scale: 0.6 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.2, ease, delay: 0.3 + (c * 3 + k) * 0.03 }}
                        className={`grid h-7 w-7 place-items-center rounded-full border-2 border-panel text-[9px] font-semibold sm:h-9 sm:w-9 sm:text-[11px] ${me ? "relative z-10 bg-pop text-on-pop" : ""}`}
                        style={me ? undefined : { background: `color-mix(in srgb, var(--color-${tone}) ${tone === "pop" ? 40 : 65}%, var(--color-panel))` }}>{me ? "Me" : ""}</motion.span>
                    );
                  })}
                </span>
                <span className="text-[12px] text-dim">{name}</span>
              </div>
            ))}
          </div>
          <svg aria-hidden="true" viewBox="0 0 320 30" preserveAspectRatio="none" className="mt-1 h-7 w-full">
            {[40, 120, 200, 280].map((x, i) => (
              <motion.path key={x} d={`M${x} 0 C ${x} 18, 160 12, 160 30`} fill="none" strokeWidth="1.5" vectorEffect="non-scaling-stroke" style={{ stroke: "var(--color-stroke)" }}
                initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.35, ease, delay: 0.5 + i * 0.04 }} />
            ))}
          </svg>
          <div className="flex justify-center"><motion.span {...enter(0.7)} className="rounded-full bg-pop px-4 py-1.5 text-[13px] font-semibold text-on-pop">One release</motion.span></div>
        </div>
      </div>
    );
  }
  if (id === "speed") {
    const r = 70, len = Math.PI * r;
    return (
      <div className="flex h-full flex-col items-center justify-center">
        <svg viewBox="0 0 180 104" className="w-full max-w-[300px]">
          <path d="M20 94 A70 70 0 0 1 160 94" fill="none" stroke="var(--color-rule)" strokeWidth="14" strokeLinecap="round" />
          <motion.path d="M20 94 A70 70 0 0 1 160 94" fill="none" stroke="var(--color-pop)" strokeWidth="14" strokeLinecap="round" strokeDasharray={len}
            initial={{ strokeDashoffset: len * 0.5 }} animate={{ strokeDashoffset: len * 0.1 }} transition={{ duration: 0.6, ease, delay: 0.1 }} />
        </svg>
        <motion.p {...enter(0.15)} className="mt-1 font-heading text-[44px] font-semibold tracking-[-0.03em]">80–90</motion.p>
        <p className="mt-1 text-sm text-dim">mobile Lighthouse, up from ~50</p>
      </div>
    );
  }
  if (id === "search") {
    // An illustrative traffic curve: flat before the work, then climbing to the résumé's +26–30%.
    const ys = [236, 230, 240, 226, 220, 198, 176, 154, 132, 116, 92];
    const pts = ys.map((y, k) => [20 + k * 36, y] as const);
    const line = pts.map(([x, y], k) => `${k ? "L" : "M"}${x} ${y}`).join(" ");
    return (
      <div className="flex h-full flex-col justify-center px-1 pb-1">
        <div className="mb-3 flex items-center gap-2 text-[13px] font-medium text-dim">
          <span className="rounded-full bg-night px-2.5 py-1">Search Console</span><span className="rounded-full bg-night px-2.5 py-1">GA4</span>
        </div>
        <svg viewBox="0 0 400 280" className="w-full">
          <defs><linearGradient id="cap-area" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="var(--color-pop)" stopOpacity=".28" /><stop offset="1" stopColor="var(--color-pop)" stopOpacity="0" /></linearGradient></defs>
          {[60, 120, 180, 240].map((y) => <line key={y} x1="0" x2="400" y1={y} y2={y} strokeDasharray="3 5" style={{ stroke: "var(--color-rule)" }} />)}
          <line x1={20 + 4 * 36} x2={20 + 4 * 36} y1="30" y2="270" strokeDasharray="4 4" style={{ stroke: "var(--color-dim)" }} strokeOpacity=".6" />
          <text x={20 + 4 * 36 + 8} y="44" style={{ fill: "var(--color-dim)", fontSize: 14 }}>SEO + speed work starts</text>
          <motion.path d={`${line} L${pts[pts.length - 1][0]} 275 L20 275 Z`} fill="url(#cap-area)" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.3, delay: 0.15 }} />
          <motion.path d={line} fill="none" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" style={{ stroke: "var(--color-pop)" }} initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.5, ease }} />
          {pts.map(([x, y], k) => <motion.circle key={k} cx={x} cy={y} r={k === pts.length - 1 ? 6 : 3.5} style={{ fill: k === pts.length - 1 ? "var(--color-pop)" : "var(--color-panel)", stroke: "var(--color-pop)" }} strokeWidth="2" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.15, delay: 0.1 + k * 0.03 }} />)}
        </svg>
        <div className="mt-3 flex justify-between border-t border-rule pt-3 text-sm text-dim"><span>Before</span><span className="font-semibold text-ink">+26–30% traffic</span></div>
      </div>
    );
  }
  return (
    <div className="grid h-full grid-cols-3 content-center gap-3">
      {Array.from({ length: 6 }, (_, k) => (
        <motion.div key={k} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.2, ease, delay: k * 0.03 }} className="rounded-md border border-rule bg-night p-2">
          <span className="block aspect-square rounded-lg" style={{ background: `color-mix(in srgb, var(--color-${["pop", "sage", "stone"][k % 3]}) ${22 + (k % 2) * 12}%, transparent)` }} />
          <span className="mt-2 block h-2 w-3/4 rounded bg-rule" />
          <span className="mt-1.5 flex items-center justify-between"><span className="h-2 w-1/3 rounded bg-dim/40" />{k === 1 && <span className="rounded-full bg-pop px-1.5 text-[12px] font-semibold text-on-pop">Add</span>}</span>
        </motion.div>
      ))}
    </div>
  );
}

/** The picture area. Its animation plays the first time the row scrolls into view. */
function Frame({ id }: { id: Cap["id"] }) {
  const ref = useRef<HTMLDivElement>(null);
  const seen = useInView(ref, { once: true, margin: "0px 0px -15% 0px" });
  return (
    <div ref={ref} aria-hidden="true" className="pattern-grid relative grid min-h-[300px] overflow-hidden rounded-[10px] border border-rule bg-deep p-5 md:p-7">
      {seen ? <Visual id={id} /> : null}
    </div>
  );
}

/**
 * Four things I do, as full-width rows: what it is, a picture of it, then the detail and the parts
 * of the job as tags. One row per kind of work, divided by thin lines, read top to bottom.
 */
export function Capabilities() {
  return (
    <section id="services" aria-labelledby="cap-h" data-bp="<Capabilities />" className="section border-t border-rule">
      <BigWords
        a={{ word: "Fast", stat: "~50 → 80–90", note: "Mobile Lighthouse score after moving legacy React apps to Next.js." }}
        b={{ word: "Found", stat: "+26–30%", note: "More client traffic after the SEO, structured data and performance work." }}
      />
      <div className="wrap">
        <div className="grid items-end gap-6 md:grid-cols-[1.3fr_1fr]">
          <div>
            <p className="label">What I do</p>
            <SplitText id="cap-h" text="What clients and teams hire me for" className="h-section mt-4 max-w-[16ch]" />
          </div>
          <p className="lede md:justify-self-end">Four kinds of work I&rsquo;ve done for years. The results are in the numbers section further down.</p>
        </div>

        <ol className="mt-14 border-t border-rule lg:mt-20">
          {capabilities.map((c, i) => (
            <li key={c.id} id={`cap-${c.id}`}
              className="rise grid gap-7 border-b border-rule py-10 md:py-12 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1fr)_minmax(0,1.05fr)] lg:gap-12">
              <div>
                <p className="label tabular-nums">{String(i + 1).padStart(2, "0")}</p>
                <h3 className="mt-3 font-display text-[40px] font-semibold leading-[0.98] tracking-[-0.04em] md:text-[52px]">{c.tab}</h3>
              </div>
              <Frame id={c.id} />
              <div className="flex flex-col">
                <p className="text-[19px] font-semibold leading-snug tracking-[-0.01em]">{c.title}</p>
                <p className="mt-3 leading-relaxed text-dim">{c.text}</p>
                <ul aria-label="Includes" className="mt-6 flex flex-wrap gap-2">
                  {c.points.map((pt) => <li key={pt} className="chip rounded-full border border-rule bg-panel px-3.5 py-1.5 text-[13px] font-medium">{pt}</li>)}
                </ul>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
