"use client";
import { useReducedMotionSafe } from "@/lib/useReducedMotionSafe";
import { animate, AnimatePresence, motion, useInView } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { LiveChecks } from "./LiveChecks";
import { receipts } from "@/content";
import { SplitText } from "./SplitText";

type Receipt = (typeof receipts)[number];
const ease = [0.16, 1, 0.3, 1] as const;

/** Counts up to the real figure once, then shows the exact wording from the résumé. */
function Counter({ from, to, display, prefix = "" }: { from: number; to: number; display: string; prefix?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "-15% 0px" });
  const reduce = useReducedMotionSafe();
  const [text, setText] = useState(display);
  useEffect(() => {
    if (!inView || reduce) return;
    const c = animate(from, to, {
      duration: 1.4, ease: [0.2, 0.8, 0.2, 1],
      onUpdate: (v) => setText(`${prefix}${Math.round(v)}`),
      onComplete: () => setText(display),
    });
    return () => c.stop();
  }, [inView, reduce, from, to, display, prefix]);
  return <span ref={ref} aria-hidden="true">{text}</span>;
}

const label = { fill: "var(--color-dim)", fontSize: 14 } as const;
const draw = (d = 0) => ({ initial: { pathLength: 0 }, whileInView: { pathLength: 1 }, viewport: { once: true, margin: "-10% 0px" }, transition: { duration: 0.8, ease, delay: d } });
const grow = (d = 0) => ({ initial: { scaleX: 0 }, whileInView: { scaleX: 1 }, viewport: { once: true, margin: "-10% 0px" }, transition: { duration: 0.8, ease, delay: d } });
const show = (d = 0) => ({ initial: { opacity: 0, scale: 0.4 }, whileInView: { opacity: 1, scale: 1 }, viewport: { once: true, margin: "-10% 0px" }, transition: { duration: 0.3, ease, delay: d } });

/** What each number means, drawn to scale. Decorative: the sentence beside it says the same in words. */
function Chart({ id }: { id: Receipt["id"] }) {
  const svg = "block h-auto w-full overflow-visible";
  if (id === "lighthouse") {
    // A 0–100 score line: where it was (about 50), where it is now (80–90).
    const x = (v: number) => 12 + (376 * v) / 100;
    return (
      <svg viewBox="0 0 400 84" className={svg}>
        <line x1={x(0)} x2={x(100)} y1="44" y2="44" strokeWidth="10" strokeLinecap="round" style={{ stroke: "var(--color-rule)" }} />
        <motion.path d={`M${x(50)} 44 L${x(80)} 44`} fill="none" strokeWidth="2" strokeDasharray="4 5" style={{ stroke: "var(--color-dim)" }} {...draw(0.2)} />
        <motion.line x1={x(80)} x2={x(90)} y1="44" y2="44" strokeWidth="10" strokeLinecap="round" style={{ stroke: "var(--color-pop)", transformOrigin: `${x(80)}px 44px` }} {...grow(0.7)} />
        <motion.circle cx={x(50)} cy="44" r="7" style={{ fill: "var(--color-stone)" }} {...show(0.1)} />
        <text x={x(50)} y="22" textAnchor="middle" style={label}>before, ~50</text>
        <text x={x(85)} y="22" textAnchor="middle" style={{ ...label, fill: "var(--color-accent)", fontWeight: 600 }}>now, 80–90</text>
        {[0, 50, 100].map((v) => <text key={v} x={x(v)} y="78" textAnchor="middle" style={{ ...label, fontSize: 12 }}>{v}</text>)}
      </svg>
    );
  }
  if (id === "regions") {
    // One codebase (the hub) feeding 23 regions.
    // The 23 regions sit in two staggered columns, so every line from the hub stays visible as a fan.
    const pts = Array.from({ length: 23 }, (_, i) => [i % 2 ? 372 : 340, 4 + (i * 76) / 22] as const);
    return (
      <svg viewBox="0 0 400 84" className={svg}>
        {pts.map(([px, py], i) => <motion.path key={i} d={`M80 42 C 200 42, 220 ${py}, ${px} ${py}`} fill="none" strokeWidth="1" style={{ stroke: "var(--color-pop)" }} strokeOpacity=".45" {...draw(0.05 + i * 0.02)} />)}
        {pts.map(([px, py], i) => <motion.circle key={i} cx={px} cy={py} r="3.2" style={{ fill: "var(--color-pop)" }} {...show(0.4 + i * 0.02)} />)}
        <rect x="8" y="28" width="72" height="28" rx="14" style={{ fill: "var(--color-ink)" }} />
        <text x="44" y="46.5" textAnchor="middle" style={{ fill: "var(--color-night)", fontSize: 12, fontWeight: 600 }}>1 build</text>
      </svg>
    );
  }
  if (id === "traffic") {
    // Traffic before the work as 100%, after it as 126–130%.
    const w = (v: number) => (262 * v) / 100;
    return (
      <svg viewBox="0 0 400 84" className={svg}>
        <text x="0" y="27" style={label}>Before</text>
        <motion.rect x="64" y="14" width={w(100)} height="18" rx="9" style={{ fill: "var(--color-stone)", transformOrigin: "64px 0" }} fillOpacity=".55" {...grow(0.1)} />
        <text x="0" y="65" style={{ ...label, fill: "var(--color-ink)", fontWeight: 600 }}>After</text>
        <motion.rect x="64" y="52" width={w(130)} height="18" rx="9" style={{ fill: "var(--color-pop)", transformOrigin: "64px 0" }} fillOpacity=".35" {...grow(0.35)} />
        <motion.rect x="64" y="52" width={w(126)} height="18" rx="9" style={{ fill: "var(--color-pop)", transformOrigin: "64px 0" }} {...grow(0.35)} />
      </svg>
    );
  }
  // 20+ storefronts: twenty small shop tiles, each with an awning, and a "+" for the rest.
  return (
    <svg viewBox="0 0 400 84" className={svg}>
      {Array.from({ length: 20 }, (_, k) => {
        const x = 20 + (k % 10) * 35, y = k < 10 ? 6 : 46;
        return (
          <motion.g key={k} style={{ transformOrigin: `${x + 13}px ${y + 16}px` }} {...show(0.05 + k * 0.03)}>
            <rect x={x} y={y} width="26" height="32" rx="5" style={{ fill: "var(--color-pop)" }} fillOpacity=".22" />
            <rect x={x} y={y} width="26" height="9" rx="4" style={{ fill: "var(--color-pop)" }} />
            <rect x={x + 9} y={y + 19} width="8" height="13" rx="1.5" style={{ fill: "var(--color-pop)" }} fillOpacity=".7" />
          </motion.g>
        );
      })}
      <motion.text x="378" y="70" style={{ ...label, fill: "var(--color-accent)", fontSize: 22, fontWeight: 600 }} {...show(0.7)}>+</motion.text>
    </svg>
  );
}

/** The plain-words version of each number: from what, to what. */
const plain: Record<Receipt["id"], [string, string]> = {
  lighthouse: ["~50", "80–90"],
  regions: ["23 sites", "1 codebase"],
  traffic: ["100%", "126–130%"],
  stores: ["0", "20+"],
};

/**
 * The numbers, as a scoreboard on a dark band (data-band re-points the colour tokens in every theme).
 * On the right, the four results as tabs; on the left, the chosen one, big: the number counting up,
 * what it was before and after in plain words, a small chart drawn to scale, and one sentence.
 * Point at a result or tab through them to switch. Every figure comes from the résumé.
 */
export function Proof() {
  const [on, setOn] = useState(0);
  const r = receipts[on];
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const key = (e: React.KeyboardEvent, i: number) => {
    const n = receipts.length;
    const to = e.key === "ArrowDown" || e.key === "ArrowRight" ? (i + 1) % n : e.key === "ArrowUp" || e.key === "ArrowLeft" ? (i - 1 + n) % n : e.key === "Home" ? 0 : e.key === "End" ? n - 1 : -1;
    if (to < 0) return;
    e.preventDefault(); setOn(to); tabs.current[to]?.focus();
  };
  return (
    <section id="proof" aria-labelledby="proof-h" data-bp="<Proof />" data-band className="relative overflow-hidden bg-night py-24 text-ink md:py-32">
      <div aria-hidden="true" className="pattern-dots pattern-fade pointer-events-none absolute inset-0" />
      <div className="wrap relative">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <SplitText id="proof-h" text="Results in numbers" className="h-section max-w-[12ch]" />
          <p className="lede">Four results from client work. Pick one to see what changed.</p>
        </div>

        <div className="mt-14 grid gap-6 lg:mt-16 lg:grid-cols-[1.25fr_1fr] lg:gap-10">
          {/* The chosen result, big. */}
          <div id="proof-panel" role="tabpanel" aria-labelledby={`proof-tab-${r.id}`} className="order-2 overflow-hidden rounded-[22px] border border-rule bg-panel lg:order-1">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div key={r.id} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.35, ease }} className="p-6 sm:p-9">
                <p className="font-mono text-[12px] text-dim">{String(on + 1).padStart(2, "0")} / {String(receipts.length).padStart(2, "0")} · {r.title}</p>
                <p className="mt-4 font-display text-[clamp(84px,12vw,148px)] font-semibold leading-[0.85] tracking-[-0.06em] text-accent">
                  <span className="sr-only">{r.display}</span>
                  <Counter from={r.from} to={r.to} display={r.display} prefix={"prefix" in r ? r.prefix : ""} />
                </p>
                <div className="mt-7 grid grid-cols-[1fr_auto_1fr] items-center gap-3 rounded-2xl border border-rule bg-deep p-4 text-center">
                  <p><span className="block text-[12px] text-dim">Before</span><span className="mt-1 block font-display text-[26px] font-semibold tracking-[-0.03em] text-dim">{plain[r.id][0]}</span></p>
                  <svg aria-hidden="true" width="40" height="14" viewBox="0 0 40 14" fill="none" stroke="var(--color-pop)" strokeWidth="2" strokeLinecap="round"><path d="M1 7h36M31 1l6 6-6 6" /></svg>
                  <p><span className="block text-[12px] text-dim">After</span><span className="mt-1 block font-display text-[26px] font-semibold tracking-[-0.03em]">{plain[r.id][1]}</span></p>
                </div>
                <div aria-hidden="true" className="mt-5 px-1"><Chart id={r.id} /></div>
                <p className="mt-5 max-w-[52ch] text-[15px] leading-relaxed text-dim">{r.text}</p>
              </motion.div>
            </AnimatePresence>
          </div>

          {/* The four results, as tabs. */}
          <div role="tablist" aria-label="Results" aria-orientation="vertical" className="order-1 flex flex-col border-t border-rule lg:order-2">
            {receipts.map((x, i) => {
              const sel = i === on;
              return (
                <button key={x.id} ref={(el) => { tabs.current[i] = el; }} id={`proof-tab-${x.id}`} type="button" role="tab" aria-selected={sel} aria-controls="proof-panel" tabIndex={sel ? 0 : -1}
                  onClick={() => setOn(i)} onPointerEnter={(e) => { if (e.pointerType === "mouse") setOn(i); }} onKeyDown={(e) => key(e, i)}
                  className={`group relative flex items-center gap-5 border-b border-rule py-5 pl-5 pr-3 text-left transition-colors duration-200 md:py-6 ${sel ? "bg-panel" : "hover:bg-panel/60"}`}>
                  <span aria-hidden="true" className={`absolute inset-y-0 left-0 w-[3px] origin-top bg-pop transition-transform duration-300 ${sel ? "scale-y-100" : "scale-y-0"}`} />
                  <span className="font-mono text-[12px] text-dim">{String(i + 1).padStart(2, "0")}</span>
                  <span className="min-w-0 flex-1">
                    <span className={`block text-[18px] font-semibold tracking-[-0.01em] transition-colors ${sel ? "text-ink" : "text-dim group-hover:text-ink"}`}>{x.title}</span>
                  </span>
                  <span className={`font-display text-[28px] font-semibold tracking-[-0.04em] transition-colors md:text-[34px] ${sel ? "text-accent" : "text-dim"}`}>{x.display}</span>
                </button>
              );
            })}
            <p className="mt-5 text-[13px] leading-relaxed text-dim">From the Fields Group sites at MOBO Media and the storefronts themed at Bugtreat.</p>
          </div>
        </div>
      </div>
    </section>
  );
}

/** For engineers: the page measures itself, in its own light section after the numbers. */
export function Checks() {
  return (
    <section id="checks" aria-label="This page checks itself" className="section border-b border-rule">
      <div className="wrap"><LiveChecks /></div>
    </section>
  );
}
