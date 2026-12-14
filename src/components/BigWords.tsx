"use client";
import { motion, useScroll, useTransform, type MotionValue } from "motion/react";
import { useRef, useState } from "react";
import { useReducedMotionSafe } from "@/lib/useReducedMotionSafe";

type Item = { word: string; stat: string; note: string };

const big = "relative block w-max whitespace-nowrap font-display text-[clamp(76px,15vw,230px)] font-semibold leading-[0.86] tracking-[-0.065em]";

/**
 * One row of the panel: the giant word as an outline that fills in as you scroll (or at once when you
 * point at it), with its proof beside it.
 */
function Row({ item, progress, x, reduce, solid, align }: { item: Item; progress: MotionValue<number>; x: MotionValue<string>; reduce: boolean; solid: string; align: "start" | "end" }) {
  const [hot, setHot] = useState(false);
  const clip = useTransform(progress, (v) => `inset(-5% ${100 - v}% -5% 0)`);
  const edge = useTransform(progress, (v) => `${v}%`);
  const edgeOn = useTransform(progress, [0, 2, 98, 100], [0, 1, 1, 0]);
  return (
    <div onPointerEnter={() => setHot(true)} onPointerLeave={() => setHot(false)}
      className={`relative flex flex-col gap-4 md:flex-row md:items-end md:gap-10 ${align === "end" ? "md:flex-row-reverse md:text-right" : ""}`}>
      <motion.span style={reduce ? undefined : { x }} className={big}>
        <span className="big-outline">{item.word}.</span>
        <motion.span style={reduce || hot ? { clipPath: "inset(-5% 0% -5% 0)" } : { clipPath: clip }}
          className={`absolute inset-0 ${hot ? "transition-[clip-path] duration-500" : ""} ${solid}`}>
          {item.word}<span className="text-pop">.</span>
        </motion.span>
        {!reduce && !hot && <motion.span style={{ left: edge, opacity: edgeOn }} className="absolute inset-y-[10%] w-[3px] -translate-x-1/2 rounded-full bg-pop shadow-[0_0_24px_var(--color-pop)]" />}
      </motion.span>
      <p className={`max-w-[17rem] pb-3 transition-transform duration-500 ${hot ? "-translate-y-1" : ""}`}>
        <span className={`block font-display text-[30px] font-semibold leading-none tracking-[-0.04em] transition-colors duration-300 ${hot ? "text-accent" : ""}`}>{item.stat}</span>
        <span className="mt-2 block text-[14px] leading-snug text-dim">{item.note}</span>
      </p>
    </div>
  );
}

/**
 * Two giant words in a panel, sliding past each other as you scroll and filling in from their outline
 * (krugly's big "Ux Ui" moment), each with the number that backs it up. Point at a word to fill it.
 * The words are decorative; the numbers and notes beside them are real text.
 */
export function BigWords({ a, b }: { a: Item; b: Item }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotionSafe();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const x1 = useTransform(scrollYProgress, [0, 1], ["4%", "-6%"]);
  const x2 = useTransform(scrollYProgress, [0, 1], ["-4%", "6%"]);
  const p1 = useTransform(scrollYProgress, [0.15, 0.5], [0, 100]);
  const p2 = useTransform(scrollYProgress, [0.25, 0.6], [0, 100]);
  return (
    <div className="wrap mb-16 md:mb-24">
      <div ref={ref} className="relative overflow-hidden rounded-[24px] border border-rule bg-panel px-5 py-8 md:rounded-[36px] md:px-12 md:py-12">
        <div aria-hidden="true" className="pattern-grid pattern-fade pointer-events-none absolute inset-0 opacity-60" />
        <div className="relative flex flex-wrap items-center justify-between gap-3 border-b border-rule pb-5">
          <p className="flex items-center gap-2 text-[13px] font-semibold"><span aria-hidden="true" className="h-2 w-2 rounded-full bg-pop" />What every site I build has to be</p>
          <p className="font-mono text-[12px] text-dim">Point at a word</p>
        </div>
        <div className="relative mt-8 grid gap-6 md:mt-10 md:gap-4">
          <Row item={a} progress={p1} x={x1} reduce={reduce} solid="text-ink" align="start" />
          <Row item={b} progress={p2} x={x2} reduce={reduce} solid="text-ink" align="end" />
        </div>
      </div>
    </div>
  );
}
