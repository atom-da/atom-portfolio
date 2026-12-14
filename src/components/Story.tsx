"use client";
import { AnimatePresence, motion, useMotionValueEvent, useTransform, type MotionValue, type Variants } from "motion/react";
import { useEffect, useState } from "react";
import { beatChecks, beats } from "@/content";
import { contrastRatio } from "@/lib/contrast";
import { useTheme } from "@/lib/theme";

const N = beats.length;
const seg = (i: number) => [i / N, (i + 1) / N] as const;

/**
 * Which step is showing. Scroll picks the step; the switch itself plays on time (old out, then new
 * in), so two steps never show at once and the screen is never blank while you're still.
 * -1 before the story starts (the screen has just been handed over from the 3D monitor).
 */
function useStepIndex(p: MotionValue<number>) {
  const at = (v: number) => (v < -0.005 ? -1 : Math.min(N - 1, Math.max(0, Math.floor(v * N))));
  const [i, setI] = useState(() => at(p.get()));
  useMotionValueEvent(p, "change", (v) => { const n = at(v); setI((c) => (c === n ? c : n)); });
  return i;
}

const ease = [0.22, 1, 0.36, 1] as const;
/** A step's block: rises in, then lets its children follow one by one; leaves quickly upward. */
const stepV: Variants = {
  hidden: { opacity: 0, y: 22, filter: "blur(6px)" },
  show: { opacity: 1, y: 0, filter: "blur(0px)", transition: { duration: 0.45, ease, when: "beforeChildren", staggerChildren: 0.07 } },
  exit: { opacity: 0, y: -14, filter: "blur(4px)", transition: { duration: 0.18, ease: "easeIn" } },
};
const itemV: Variants = {
  hidden: { opacity: 0, x: -8 },
  show: { opacity: 1, x: 0, transition: { duration: 0.3, ease } },
};
const lineV: Variants = {
  hidden: { opacity: 0, clipPath: "inset(0 100% 0 0)" },
  show: { opacity: 1, clipPath: "inset(0 0% 0 0)", transition: { duration: 0.28, ease: "easeOut" } },
};

function Beat({ i, framed = false }: { i: number; framed?: boolean }) {
  const last = i === N - 1;
  return (
    <motion.div variants={stepV} initial="hidden" animate="show" exit="exit" className="absolute inset-0 flex flex-col justify-center">
      <motion.p variants={itemV} className="eyebrow">The idea, part {i + 1} of {N}</motion.p>
      <motion.h2 variants={itemV} className={`mt-4 leading-[1.05] ${framed ? "text-[58px]" : "text-[44px]"}`}>{last ? <em>{beats[i].title}</em> : beats[i].title}</motion.h2>
      <motion.p variants={itemV} className="mt-4 max-w-[36ch] text-[17px] leading-relaxed text-dim">{beats[i].text}</motion.p>
      <motion.ul variants={{ show: { transition: { staggerChildren: 0.09 } } }} className="mt-6 space-y-2.5" aria-label="What I check at this step">
        {beatChecks[i].map((t) => (
          <motion.li key={t} variants={itemV} className="flex items-center gap-3 text-[15px] md:text-base">
            <span aria-hidden="true" className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-pop text-[13px] font-bold text-on-pop">✓</span><CheckText t={t} />
          </motion.li>
        ))}
      </motion.ul>
    </motion.div>
  );
}

/** "Fast: loads quickly…" shows the word before the colon in bold, so the three words stand out. */
function CheckText({ t }: { t: string }) {
  const k = t.indexOf(": ");
  if (k < 0) return <>{t}</>;
  return <span><strong className="font-semibold text-ink">{t.slice(0, k)}</strong> <span className="text-dim">{t.slice(k + 2)}</span></span>;
}

/** The step's words: one beat at a time. */
function Beats({ step, framed = false }: { step: number; framed?: boolean }) {
  return <AnimatePresence mode="wait">{step >= 0 && <Beat key={step} i={step} framed={framed} />}</AnimatePresence>;
}

/** The top bar of the screen: the three steps as dots, joined by a line that fills as you scroll. */
function Connector({ p }: { p: MotionValue<number> }) {
  const fill = useTransform(p, [0.05, 0.95], [0, 1]);
  return (
    <div aria-hidden="true" className="relative flex items-center gap-0">
      <div className="absolute inset-x-3 top-1/2 h-0.5 -translate-y-1/2 rounded bg-rule" />
      <motion.div style={{ scaleX: fill }} className="absolute inset-x-3 top-1/2 h-0.5 origin-left -translate-y-1/2 rounded bg-pop" />
      {["Button", "Colours", "Story"].map((l, i) => <Dot key={l} p={p} i={i} label={l} />)}
    </div>
  );
}
function Dot({ p, i, label }: { p: MotionValue<number>; i: number; label: string }) {
  const [s] = seg(i);
  const on = useTransform(p, [Math.max(0, s - 0.02), s + 0.04], [0, 1]);
  return (
    <span className="relative flex flex-1 items-center justify-center first:justify-start last:justify-end">
      <span className="relative grid h-6 place-items-center rounded-full border border-rule bg-panel px-2.5 text-[12px] font-semibold text-dim">
        <motion.span style={{ opacity: on }} className="absolute inset-0 rounded-full bg-pop" />
        <motion.span style={{ opacity: on }} className="absolute inset-0 grid place-items-center text-on-pop">{label}</motion.span>
        <span>{label}</span>
      </span>
    </span>
  );
}

type Tok = [string, "k" | "t" | "s" | "c" | "p"];
const tone: Record<Tok[1], string> = { k: "#FF9F70", t: "#7FE0B0", s: "#F7D774", c: "#A89A8E", p: "#F3ECE6" };

/** Live colour values from this theme, so step two shows the real tokens and their real contrast. */
function useLiveTokens() {
  const theme = useTheme();
  const [v, setV] = useState({ pop: "…", ink: "…", night: "…", ratio: "…" });
  useEffect(() => {
    const raf = requestAnimationFrame(() => {
      const cs = getComputedStyle(document.documentElement);
      const g = (n: string) => cs.getPropertyValue(n).trim();
      setV({ pop: g("--color-pop"), ink: g("--color-ink"), night: g("--color-night"), ratio: contrastRatio(g("--color-ink"), g("--color-night")).toFixed(1) });
    });
    return () => cancelAnimationFrame(raf);
  }, [theme]);
  return v;
}

function CodeLine({ j, toks }: { j: number; toks: Tok[] }) {
  return (
    <motion.div variants={lineV} className="flex whitespace-pre">
      <span className="mr-4 w-5 shrink-0 select-none text-right" style={{ color: "#6E625A" }}>{j + 1}</span>
      <span>{toks.map(([t, k], n) => <span key={n} style={{ color: tone[k] }}>{t}</span>)}</span>
    </motion.div>
  );
}

/** One file: its tab slides in, then the lines type in one after another. */
function CodeBlock({ file, lines }: { file: string; lines: Tok[][] }) {
  return (
    <motion.div initial="hidden" animate="show" exit="exit"
      variants={{ hidden: { opacity: 0 }, show: { opacity: 1, transition: { duration: 0.2, when: "beforeChildren" } }, exit: { opacity: 0, transition: { duration: 0.15 } } }}
      className="absolute inset-0 flex flex-col">
      <div className="flex items-center gap-2 border-b border-white/10 px-4 py-2.5 text-[12px]" style={{ color: "#A89A8E" }}>
        <span className="h-2 w-2 rounded-full" style={{ background: "#FF9F70" }} />{file}
      </div>
      <motion.div variants={{ show: { transition: { staggerChildren: 0.06 } } }} className="flex-1 space-y-1 overflow-hidden p-4 font-mono text-[12.5px] leading-[1.6]">
        {lines.map((l, j) => <CodeLine key={j} j={j} toks={l} />)}
      </motion.div>
    </motion.div>
  );
}

/** The code behind each step: a button, the colour tokens (live), and the page. */
function CodePanel({ step }: { step: number }) {
  const t = useLiveTokens();
  const blocks: { file: string; lines: Tok[][] }[] = [
    { file: "BookButton.tsx", lines: [
      [["<", "p"], ["button", "k"]],
      [["  type", "t"], ["=", "p"], ['"button"', "s"]],
      [["  onClick", "t"], ["={", "p"], ["book", "p"], ["}", "p"]],
      [["  className", "t"], ["=", "p"], ['"min-h-11 focus:ring"', "s"]],
      [[">", "p"]],
      [["  Book now", "p"]],
      [["</", "p"], ["button", "k"], [">", "p"]],
      [["// 44px target · visible focus · says what it does", "c"]],
    ] },
    { file: "theme.css", lines: [
      [["@theme", "k"], [" {", "p"]],
      [["  --color-night", "t"], [": ", "p"], [t.night, "s"], [";", "p"]],
      [["  --color-ink", "t"], [": ", "p"], [t.ink, "s"], [";", "p"]],
      [["  --color-pop", "t"], [": ", "p"], [t.pop, "s"], [";", "p"]],
      [["}", "p"]],
      [["", "p"]],
      [[`/* ink on night: ${t.ratio}:1 ✓ (needs 4.5) */`, "c"]],
      [["/* read live from this page's theme */", "c"]],
    ] },
    { file: "app/page.tsx", lines: [
      [["// fast: cached, light on a phone", "c"]],
      [["export const ", "k"], ["revalidate", "t"], [" = ", "p"], ["3600", "s"], [";", "p"]],
      [["", "p"]],
      [["// found: titles search can read", "c"]],
      [["export const ", "k"], ["metadata", "t"], [" = ", "p"], ["seo", "t"], ["(page);", "p"]],
      [["", "p"]],
      [["// trusted: one build, 23 regions", "c"]],
      [["export default function ", "k"], ["Page", "t"], ["() {", "p"]],
      [["  return ", "k"], ["<", "p"], ["Story", "t"], [" fast found trusted", "s"], [" />", "p"]],
      [["}", "p"]],
    ] },
  ];
  return (
    <div aria-hidden="true" className="relative h-[400px] overflow-hidden rounded-[10px] border border-rule shadow-[0_30px_60px_-30px_rgba(0,0,0,.35)]" style={{ background: "var(--color-device)" }}>
      {/* An empty editor until the first step, so it never sits blank mid-story */}
      <AnimatePresence mode="wait">{step >= 0 && <CodeBlock key={blocks[step].file} file={blocks[step].file} lines={blocks[step].lines} />}</AnimatePresence>
    </div>
  );
}

/** The picture: a button gets clicked, colours arrive, then everything settles into a real page. */
function Preview({ p }: { p: MotionValue<number> }) {
  const cx = useTransform(p, [0.04, 0.18], [120, 0]);
  const cy = useTransform(p, [0.04, 0.18], [110, 18]);
  const cur = useTransform(p, [0.02, 0.06, 0.3, 0.34], [0, 1, 1, 0]);
  const ring = useTransform(p, [0.18, 0.26], [0.6, 1.8]);
  const ringO = useTransform(p, [0.18, 0.2, 0.26], [0, 0.6, 0]);
  const swatch = useTransform(p, [0.36, 0.48], [0, 1]);
  const swO = useTransform(p, [0.36, 0.42, 0.7, 0.76], [0, 1, 1, 0]);
  const page = useTransform(p, [0.68, 0.82], [0, 1]);
  const pageScale = useTransform(page, [0, 1], [0.92, 1]);
  const btnY = useTransform(p, [0.68, 0.82], [0, 26]);
  // Pressed by the cursor in step one, then settles to its real size in the page.
  const scale = useTransform(p, [0.18, 0.2, 0.23, 0.68, 0.82], [1.5, 1.38, 1.5, 1.5, 1]);
  const chips = [
    { k: "Fast", t: "Lighthouse ~50 → 80–90", pos: "-left-3 top-[18%] md:-left-8", d: 0.78 },
    { k: "Found", t: "+26–30% traffic", pos: "-right-3 top-[40%] md:-right-8", d: 0.83 },
    { k: "Trusted", t: "23 regions, one build", pos: "-left-2 bottom-[14%] md:-left-6", d: 0.88 },
  ];
  const ghost = useTransform(page, [0, 1], [1, 0]);
  // The ghost's label steps aside while step two's swatches sit over it.
  const ghostLabel = useTransform(p, [0.34, 0.38, 0.7, 0.74], [1, 0, 0, 1]);
  return (
    <div aria-hidden="true" className="relative mx-auto aspect-[1/0.92] w-full max-w-[300px] md:max-w-[520px]">
      {/* The page-to-be, sketched in dashes until step three fills it in */}
      <motion.div style={{ opacity: ghost }} className="absolute inset-0 rounded-[10px] border-2 border-dashed border-rule">
        <span className="absolute left-4 top-4 h-2 w-16 rounded bg-rule" />
        <span className="absolute right-4 top-4 flex gap-2">{[0, 1, 2].map((k) => <span key={k} className="h-2 w-8 rounded bg-rule" />)}</span>
        <span className="absolute inset-x-4 bottom-4 grid grid-cols-3 gap-2">{[0, 1, 2].map((k) => <span key={k} className="aspect-[4/3.6] rounded-md border-2 border-dashed border-rule" />)}</span>
        <motion.span style={{ opacity: ghostLabel }} className="absolute left-1/2 top-[24%] -translate-x-1/2 whitespace-nowrap text-[12px] font-medium text-dim">Your page goes here</motion.span>
      </motion.div>
      <motion.div style={{ opacity: page, scale: pageScale }} className="absolute inset-0 overflow-hidden rounded-[10px] border border-rule bg-night shadow-[0_30px_60px_-30px_rgba(0,0,0,.3)]">
        <div className="flex items-center justify-between border-b border-rule px-4 py-3">
          <span className="flex items-center gap-1.5"><span className="h-3 w-3 rounded-full bg-pop" /><span className="h-2 w-10 rounded bg-ink/80" /></span>
          <span className="flex gap-2">{[0, 1, 2].map((k) => <span key={k} className="h-1.5 w-7 rounded bg-dim/40" />)}</span>
        </div>
        <div className="flex flex-col items-center px-6 pt-6 text-center">
          <span className="h-2 w-16 rounded bg-accent/70" />
          <span className="mt-3 h-5 w-[80%] rounded bg-ink/85" />
          <span className="mt-2 h-5 w-[55%] rounded bg-ink/85" />
          <span className="mt-3 h-2 w-[65%] rounded bg-dim/35" />
        </div>
        <div className="absolute inset-x-4 bottom-4 grid grid-cols-3 gap-2">
          {["accent", "sage", "stone"].map((c) => (
            <span key={c} className="rounded-md border border-rule bg-deep p-2">
              <span className="block aspect-[4/3] rounded-lg" style={{ background: `color-mix(in srgb, var(--color-${c}) 30%, transparent)` }} />
              <span className="mt-1.5 block h-1.5 w-3/4 rounded bg-dim/40" />
            </span>
          ))}
        </div>
      </motion.div>

      {/* The swatches and type of step two */}
      <motion.div style={{ opacity: swO, scale: swatch }} className="absolute inset-x-0 top-[12%] flex justify-center gap-2.5">
        {["var(--color-pop)", "var(--color-accent)", "var(--color-sage)", "var(--color-ink)"].map((c) => <span key={c} className="h-11 w-11 rounded-md shadow-sm md:h-14 md:w-14" style={{ background: c }} />)}
        <span className="grid h-11 w-11 place-items-center rounded-md border border-rule bg-panel text-lg font-semibold md:h-14 md:w-14 md:text-xl">Aa</span>
      </motion.div>

      <div className="absolute inset-0 flex items-center justify-center">
        <motion.span style={{ y: btnY, scale }} className="relative rounded-full bg-pop px-6 py-3 text-[15px] font-semibold text-on-pop shadow-[0_10px_24px_-10px_rgba(0,0,0,.35)]">
          Book now
          <motion.span style={{ scale: ring, opacity: ringO }} className="absolute inset-0 rounded-full border-2 border-pop" />
        </motion.span>
      </div>

      {/* The cursor of step one */}
      <motion.svg style={{ x: cx, y: cy, opacity: cur }} width="26" height="26" viewBox="0 0 24 24" className="absolute left-1/2 top-1/2 drop-shadow">
        <path d="M4 3l7 17 2.5-7L21 10.5z" fill="var(--color-ink)" stroke="var(--color-night)" strokeWidth="1.5" strokeLinejoin="round" />
      </motion.svg>

      {/* The results of step three, joined to the page by a dot */}
      {chips.map((c) => <Chip key={c.t} p={p} {...c} />)}
      {/* Says where the figures come from, so they read as results, not decoration */}
      <Source p={p} />
    </div>
  );
}
function Source({ p }: { p: MotionValue<number> }) {
  const on = useTransform(p, [0.92, 0.96], [0, 1]);
  return <motion.span style={{ opacity: on }} className="absolute -bottom-7 left-1/2 -translate-x-1/2 whitespace-nowrap text-[11px] text-dim md:text-[12px]">Real results from my client projects</motion.span>;
}
function Chip({ p, k, t, pos, d }: { p: MotionValue<number>; k: string; t: string; pos: string; d: number }) {
  const on = useTransform(p, [d, d + 0.04], [0, 1]);
  const y = useTransform(on, [0, 1], [8, 0]);
  return (
    <motion.span style={{ opacity: on, y }} className={`absolute ${pos} inline-flex items-center gap-2 rounded-full border border-rule bg-panel px-3 py-1.5 text-[12px] font-semibold shadow-[0_8px_20px_-10px_rgba(0,0,0,.3)] md:text-[13px]`}>
      <span className="h-2 w-2 rounded-full bg-sage" /><span className="text-accent">{k}</span><span className="font-medium text-ink">{t}</span>
    </motion.span>
  );
}

/** The bottom of the screen: which step this is, a scroll hint, and what the page is built with. */
function StatusBar({ p, step }: { p: MotionValue<number>; step: number }) {
  const hint = useTransform(p, [0.8, 0.9], [1, 0]);
  return (
    <div aria-hidden="true" className="border-t border-rule bg-deep">
      <div className="flex h-11 items-center justify-between gap-4 px-5 text-[13px] text-dim md:px-8">
        <span className="relative h-5 w-28 overflow-hidden">
          <AnimatePresence mode="popLayout" initial={false}>
            {step >= 0 && (
              <motion.span key={step} initial={{ y: 14, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -14, opacity: 0 }} transition={{ duration: 0.25, ease }}
                className="absolute inset-0 font-semibold text-ink">Step {step + 1} of {N}</motion.span>
            )}
          </AnimatePresence>
        </span>
        <motion.span style={{ opacity: hint }} className="flex items-center gap-2">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" className="scroll-nudge"><path d="M12 5v14M6 13l6 6 6-6" /></svg>
          Keep scrolling
        </motion.span>
        <span className="hidden sm:block">Next.js · Tailwind · motion · WebGL</span>
      </div>
    </div>
  );
}
/** The top bar of the screen: window dots, the address, and the three steps joined by a line. */
function TopBar({ p }: { p: MotionValue<number> }) {
  return (
    <div className="border-b border-rule bg-deep">
      <div className="flex h-11 items-center gap-4 px-5 md:px-8">
        <span aria-hidden="true" className="hidden rounded-full bg-panel px-4 py-1 text-[13px] text-dim md:block">dhanamoorthi.com/your-brand</span>
        <div className="ml-auto w-full max-w-[340px]"><Connector p={p} /></div>
      </div>
    </div>
  );
}

/**
 * What plays on the desk's monitor (see Opening.tsx). `framed`: designed at BASE_W × BASE_W·9/16 and
 * scaled onto the monitor's screen. Otherwise (phones) it fills the view and stacks.
 */
export function StoryScreen({ p, framed }: { p: MotionValue<number>; framed: boolean }) {
  const step = useStepIndex(p);
  if (framed) {
    return (
      <div className="flex h-full w-full flex-col bg-panel">
        <TopBar p={p} />
        <div className="pattern-dots grid flex-1 grid-cols-[1fr_1.08fr_0.92fr] items-center gap-8 px-10">
          <div className="relative h-[470px]"><Beats step={step} framed /></div>
          <CodePanel step={step} />
          <Preview p={p} />
        </div>
        <StatusBar p={p} step={step} />
      </div>
    );
  }
  return (
    <div className="flex h-full w-full flex-col bg-panel">
      <TopBar p={p} />
      <div className="pattern-dots grid flex-1 content-center items-center gap-6 px-5 py-4">
        <div className="relative h-[330px]"><Beats step={step} /></div>
        <Preview p={p} />
      </div>
      <StatusBar p={p} step={step} />
    </div>
  );
}

/** Reduced motion: the three steps side by side, nothing moving. */
export function StoryStatic() {
  return (
    <section id="story" aria-label="Why it's more than buttons and colours" data-bp="<Story />" className="section border-t border-rule">
      <div className="wrap grid gap-14 md:grid-cols-3">
        {beats.map((b, i) => (
          <div key={b.n}>
            <p className="eyebrow">Part {Number(b.n)} of {N}</p><h2 className="mt-4 text-5xl">{b.title}</h2><p className="mt-4 leading-relaxed text-dim">{b.text}</p>
            <ul className="mt-5 space-y-2 text-[15px]">{beatChecks[i].map((t) => <li key={t}>✓ <CheckText t={t} /></li>)}</ul>
          </div>
        ))}
      </div>
    </section>
  );
}
