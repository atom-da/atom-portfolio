"use client";
import { AnimatePresence, motion, useMotionValueEvent, useScroll, useSpring, useTransform } from "motion/react";
import { useEffect, useState } from "react";

/** Each section's id and the short name the dock shows while it fills the middle of the window. */
const names: [string, string][] = [
  ["top", "Hi, I’m Dhanamoorthi"],
  ["work", "Selected work"],
  ["proof", "Results"],
  ["clients", "Brands"],
  ["skills", "Skills"],
  ["services", "What I do"],
  ["projects", "Own projects"],
  ["journey", "Experience"],
  ["notes", "Notes & FAQ"],
  ["contact", "Let’s talk"],
];

/**
 * The dock at the bottom of the window: which section you're in (with its number), how far down the
 * page you are (a bar and a percentage), and a back-to-top button whose ring fills as you scroll.
 * The section name and the bar are decoration (the nav says where you are), so only the button is
 * exposed to screen readers. The button appears once you're past the first screen.
 */
export function SectionPill() {
  const [at, setAt] = useState(0);
  const [pct, setPct] = useState(0);
  const [away, setAway] = useState(false);
  const { scrollYProgress, scrollY } = useScroll();
  const smooth = useSpring(scrollYProgress, { stiffness: 140, damping: 30, mass: 0.4 });
  const ring = useTransform(smooth, [0, 1], [113, 0]);

  useMotionValueEvent(scrollYProgress, "change", (v) => setPct(Math.round(v * 100)));
  useMotionValueEvent(scrollY, "change", (v) => setAway(v > innerHeight * 0.8));

  useEffect(() => {
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        const i = names.findIndex(([id]) => id === e.target.id);
        if (i >= 0) setAt(i);
      }
    }, { rootMargin: "-50% 0px -50% 0px" });
    names.forEach(([id]) => { const el = document.getElementById(id); if (el) io.observe(el); });
    return () => io.disconnect();
  }, []);

  const toTop = () => {
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
    document.getElementById("main")?.focus({ preventScroll: true });
  };

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-[max(1rem,env(safe-area-inset-bottom))] z-40 flex justify-center px-4">
      <motion.div layout transition={{ type: "spring", stiffness: 420, damping: 36 }}
        className="dock pointer-events-auto flex h-14 items-center gap-4 rounded-full pl-5 pr-2 text-[13px] font-medium">
        <span aria-hidden="true" className="flex items-center gap-2.5">
          <span className="font-mono text-[11px] text-white/55">{String(at + 1).padStart(2, "0")}</span>
          <span className="relative h-2 w-2 shrink-0 rounded-full bg-pop"><span className="dock-ping absolute inset-0 rounded-full bg-pop" /></span>
          <span className="relative block h-5 min-w-[7.5rem] overflow-hidden">
            <AnimatePresence initial={false} mode="popLayout">
              <motion.span key={at} initial={{ y: "100%", opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: "-100%", opacity: 0 }}
                transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }} className="absolute inset-0 whitespace-nowrap leading-5">
                {names[at][1]}
              </motion.span>
            </AnimatePresence>
          </span>
        </span>

        {/* How far down the page: a thin bar and the number. */}
        <span aria-hidden="true" className="hidden items-center gap-2.5 sm:flex">
          <span className="relative h-[3px] w-28 overflow-hidden rounded-full bg-white/15">
            <motion.span style={{ scaleX: smooth }} className="absolute inset-0 origin-left rounded-full bg-pop" />
          </span>
          <span className="w-9 text-right font-mono text-[11px] tabular-nums text-white/70">{pct}%</span>
        </span>

        <AnimatePresence initial={false}>
          {away ? (
            <motion.button key="top" type="button" onClick={toTop} aria-label="Back to top"
              initial={{ opacity: 0, scale: 0.5, width: 0 }} animate={{ opacity: 1, scale: 1, width: 40 }} exit={{ opacity: 0, scale: 0.5, width: 0 }}
              transition={{ type: "spring", stiffness: 420, damping: 32 }}
              className="dock-top group relative grid h-10 shrink-0 place-items-center rounded-full">
              <svg aria-hidden="true" viewBox="0 0 40 40" className="absolute inset-0 h-10 w-10 -rotate-90">
                <circle cx="20" cy="20" r="18" fill="none" stroke="rgb(255 255 255 / .15)" strokeWidth="2" />
                <motion.circle cx="20" cy="20" r="18" fill="none" stroke="var(--color-pop)" strokeWidth="2" strokeLinecap="round" strokeDasharray="113" style={{ strokeDashoffset: ring }} />
              </svg>
              <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" className="relative transition-transform duration-300 group-hover:-translate-y-0.5"><path d="M12 19V5M6 11l6-6 6 6" /></svg>
            </motion.button>
          ) : <span key="pad" className="w-2" />}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}
