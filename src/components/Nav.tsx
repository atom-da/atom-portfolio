"use client";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { person } from "@/content";
import { Magnetic } from "./Magnetic";
import { Roll } from "./Roll";
import { ArrowMark } from "./ArrowMark";

const sections = [
  { id: "work", label: "Work" },
  { id: "proof", label: "Results" },
  { id: "skills", label: "Skills" },
  { id: "journey", label: "Experience" },
  { id: "notes", label: "Notes" },
];

/** `base` is "" on the home page and "/" elsewhere, so the same links work from a case study. */
export function Nav({ base = "" }: { base?: string }) {
  const [open, setOpen] = useState(false);
  const btn = useRef<HTMLButtonElement>(null);
  const links = sections.map((s) => ({ href: `${base}#${s.id}`, label: s.label }));

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") { setOpen(false); btn.current?.focus(); } };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-rule/70 bg-night">
      <nav aria-label="Main" className="wrap flex h-16 items-center justify-between gap-6">
        <a href={base || "#top"} className="inline-flex min-h-11 items-center" aria-label={`atom.ark, ${person.name}, home`}>
          <span className="font-heading text-[26px] font-semibold leading-[1.1] tracking-[-0.05em]">atom<span className="text-mark">.</span>ark</span>
        </a>
        <ul className="hidden items-center gap-5 md:flex lg:gap-8">
          {links.map((l) => (
            <li key={l.href}>
              <a href={l.href} className="group relative inline-flex min-h-11 items-center whitespace-nowrap text-sm text-dim transition-colors hover:text-ink">
                <Roll text={l.label} />
                <span className="absolute bottom-2 left-0 h-px w-full origin-left scale-x-0 bg-accent transition-transform duration-200 ease-out group-hover:scale-x-100" />
              </a>
            </li>
          ))}
        </ul>
        <div className="flex items-center gap-2">
          <a href={person.resume} download className="hidden min-h-11 items-center whitespace-nowrap rounded-full border border-rule px-5 text-sm font-medium transition-colors hover:border-accent lg:inline-flex"><Roll text="Download resume" /></a>
          <span className="hidden sm:block"><Magnetic href={`${base}#contact`} className="!min-h-11 !px-5 !text-sm whitespace-nowrap">Get in touch</Magnetic></span>
          <span className="tip tip-end md:hidden">
          <button ref={btn} type="button" onClick={() => setOpen((v) => !v)} aria-expanded={open} aria-controls="mobile-menu" aria-label={open ? "Close menu" : "Open menu"} className="grid h-11 w-11 place-items-center rounded-full border border-rule">
            <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <motion.path d="M4 8h16" animate={open ? { d: "M6 6l12 12" } : { d: "M4 8h16" }} />
              <motion.path d="M4 16h16" animate={open ? { d: "M18 6L6 18" } : { d: "M4 16h16" }} />
            </svg>
          </button>
          <span role="tooltip" aria-hidden="true">{open ? "Close menu (Esc)" : "Open menu"}</span>
          </span>
        </div>
      </nav>
      <AnimatePresence>
        {open && (
          <motion.div id="mobile-menu" initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0, transition: { duration: 0.2, ease: [0.16, 1, 0.3, 1] } }} exit={{ opacity: 0, y: -8, transition: { duration: 0.15, ease: [0.7, 0, 0.84, 0] } }} className="absolute inset-x-0 top-full border-y border-rule bg-night md:hidden">
            <ul className="wrap py-4">
              {[...links, { href: person.resume, label: "Download resume" }].map((l, i) => (
                <motion.li key={l.href} initial={{ y: 6, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1], delay: 0.03 * i }}>
                  <a href={l.href} onClick={() => setOpen(false)} className="flex min-h-14 items-center justify-between border-b border-rule/60 font-heading tracking-[-0.03em] font-semibold text-[28px]">
                    {l.label}<span className="text-accent"><ArrowMark dir="right" /></span>
                  </a>
                </motion.li>
              ))}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
