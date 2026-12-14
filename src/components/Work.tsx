"use client";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion, useScroll, useSpring, useTransform, type MotionValue } from "motion/react";
import { useEffect, useRef, useState, type CSSProperties, type PointerEvent as RPointerEvent } from "react";
import { alsoBuilt, clientNote, companies, person, hasCaseStudy, moreWork, projects, tall, type Company, type MoreSite, type Project } from "@/content";
import { useReducedMotionSafe } from "@/lib/useReducedMotionSafe";
import { SplitText } from "./SplitText";
import { Sticker } from "./Sticker";
import { Roll } from "./Roll";
import { ArrowMark } from "./ArrowMark";

const Arrow = ({ size = 18 }: { size?: number }) => <ArrowMark dir="out" size={size} />;

/** The dot colour for each company, so the work maps to where it was built at a glance. */
const dot: Record<Company, string> = { mobo: "bg-pop", bugtreat: "bg-sage", own: "bg-[#FFC83D]" };

/** A poster: the wide one on tablets and up, the tall twin on phones. */
function Poster({ art, alt, priority = false, sizes }: { art: string; alt: string; priority?: boolean; sizes: string }) {
  return (
    <>
      <Image src={tall(art)} alt={alt} fill priority={priority} sizes="100vw" className="object-cover md:hidden" />
      <Image src={art} alt={alt} fill priority={priority} sizes={sizes} className="hidden object-cover md:block" />
    </>
  );
}

/**
 * "Visit live": a round seal with its words running around the rim and an arrow in the middle.
 * It turns slowly. Point at it and it leans toward the pointer (magnetic), flips to black with an
 * orange centre, its rim spins faster and the arrow tips toward the site. Press it and it squeezes.
 */
function Visit({ url, name, id }: { url: string; name: string; id: string }) {
  const ring = "Visit the live site · Visit the live site · ";
  const mx = useSpring(0, { stiffness: 260, damping: 18 });
  const my = useSpring(0, { stiffness: 260, damping: 18 });
  const move = (e: RPointerEvent<HTMLAnchorElement>) => {
    if (e.pointerType !== "mouse") return;
    const b = e.currentTarget.getBoundingClientRect();
    mx.set((e.clientX - (b.left + b.width / 2)) * 0.35);
    my.set((e.clientY - (b.top + b.height / 2)) * 0.35);
  };
  const leave = () => { mx.set(0); my.set(0); };
  return (
    <motion.a href={url} target="_blank" rel="noopener noreferrer" data-cursor="hide"
      onPointerMove={move} onPointerLeave={leave} style={{ x: mx, y: my }} whileHover={{ scale: 1.12 }} whileTap={{ scale: 0.92 }}
      className="seal group/seal grid h-[92px] w-[92px] place-items-center rounded-full bg-pop text-on-pop shadow-[0_18px_40px_-12px_rgb(0_0_0/.6)] transition-colors duration-300 hover:bg-[#0b0908] hover:text-pop md:h-[118px] md:w-[118px]">
      <span className="sr-only">Visit {name} (opens in a new tab)</span>
      <span aria-hidden="true" className="seal-ring col-start-1 row-start-1 block h-full w-full">
        <svg viewBox="0 0 120 120" className="seal-fast h-full w-full">
          <defs><path id={`ring-${id}`} d="M60 60 m-46 0 a46 46 0 1 1 92 0 a46 46 0 1 1 -92 0" /></defs>
          <text className="fill-current font-mono text-[10.4px] font-medium uppercase tracking-[0.18em]"><textPath href={`#ring-${id}`}>{ring}</textPath></text>
        </svg>
      </span>
      <span aria-hidden="true" className="col-start-1 row-start-1 grid h-10 w-10 place-items-center rounded-full bg-[#0b0908] text-white transition-[transform,background-color,color] duration-300 group-hover/seal:scale-110 group-hover/seal:bg-pop group-hover/seal:text-[#0b0908] md:h-12 md:w-12">
        <Arrow size={18} />
      </span>
    </motion.a>
  );
}

/**
 * One stacked card: the project's poster with a slim bar under it. Every card sticks near the top of
 * the window; the next slides up over it, and the one underneath shrinks and darkens a little.
 */
function StackCard({ p, i, n, progress, reduce, onOpen }: { p: Project; i: number; n: number; progress: MotionValue<number>; reduce: boolean; onOpen: (p: Project, el: HTMLButtonElement) => void }) {
  const scale = useTransform(progress, [i / n, 1], [1, 1 - (n - 1 - i) * 0.03]);
  const shade = useTransform(progress, [i / n, 1], [0, Math.min(0.5, (n - 1 - i) * 0.09)]);
  const study = hasCaseStudy(p);
  const c = companies[p.company];
  return (
    <li className="stack-item" style={{ "--i": i } as CSSProperties}>
      <motion.article style={reduce ? undefined : { scale }} aria-labelledby={`w-${p.slug}`}
        className={`stack-card field field-${p.field} relative mx-auto origin-top overflow-hidden rounded-[22px] md:rounded-[30px]`}>
        <div className="relative aspect-[2/3] w-full md:aspect-[16/10]">
          <Poster art={p.art} alt={`${p.name}: ${p.line}`} priority={i === 0} sizes="(min-width: 1280px) 1120px, 92vw" />
          {/* The seal sits clear of the poster's name: bottom right on phones, top right on wider screens. */}
          {p.url && <div className="absolute bottom-3 right-3 z-10 md:bottom-auto md:right-6 md:top-6"><Visit url={p.url} name={p.name} id={p.slug} /></div>}
        </div>
        <div className="flex flex-col gap-4 p-4 md:flex-row md:items-center md:gap-8 md:px-7 md:py-5">
          <div className="min-w-0 flex-1">
            <p className="flex items-center gap-2 text-[12px] font-semibold uppercase tracking-[0.08em] opacity-80">
              <span aria-hidden="true" className={`h-2 w-2 rounded-full ${dot[p.company]}`} />{p.company === "own" ? "My own venture" : `Built at ${c.name}`} · {String(i + 1).padStart(2, "0")}/{String(n).padStart(2, "0")}
            </p>
            <h3 id={`w-${p.slug}`} className="sr-only">{p.name}</h3>
            <p className="mt-1.5 text-[15px] leading-snug opacity-85 md:line-clamp-2">{p.line}</p>
          </div>
          <button type="button" onClick={(e) => onOpen(p, e.currentTarget)} aria-haspopup="dialog"
            className="field-btn inline-flex min-h-11 shrink-0 items-center justify-between gap-3 self-start rounded-full px-5 text-[14px] font-semibold transition-transform duration-200 hover:-translate-y-0.5 md:self-auto">
            <Roll text={study ? "Read the story" : "See details"} /><span className="sr-only">: {p.name}</span> <Arrow size={14} />
          </button>
        </div>
        <motion.span aria-hidden="true" style={reduce ? { opacity: 0 } : { opacity: shade }} className="pointer-events-none absolute inset-0 z-20 bg-black" />
      </motion.article>
    </li>
  );
}

function Detail({ p, onClose, onNext, next }: { p: Project; onClose: () => void; onNext: () => void; next: Project }) {
  const closeRef = useRef<HTMLButtonElement>(null);
  const boxRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key !== "Tab" || !boxRef.current) return;
      // Keep keyboard focus inside the dialog while it is open.
      const f = boxRef.current.querySelectorAll<HTMLElement>("button, a[href]");
      const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    };
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.removeEventListener("keydown", onKey); document.body.style.overflow = prev; };
  }, [onClose, p.slug]);
  const story = [["The challenge", p.challenge], ["What we built", p.solution], ["The result", p.outcome]].filter(([, v]) => v) as [string, string][];
  return (
    <div className="fixed inset-0 z-[60] flex items-end justify-center p-3 sm:items-center sm:p-6">
      <motion.div className="absolute inset-0 bg-ink/50" initial={{ opacity: 0 }} animate={{ opacity: 1, transition: { duration: 0.25 } }} exit={{ opacity: 0, transition: { duration: 0.2 } }} onClick={onClose} />
      <motion.div
        ref={boxRef}
        role="dialog" aria-modal="true" aria-labelledby={`d-${p.slug}`}
        initial={{ opacity: 0, y: 60, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 30, scale: 0.98 }}
        transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
        className="relative max-h-[88svh] w-full max-w-3xl overflow-y-auto rounded-[20px] border border-rule bg-panel"
      >
        <div className="relative aspect-[16/10] overflow-hidden bg-deep">
          <Image src={p.art} alt={`${p.name}: ${p.line}`} fill sizes="768px" className="object-cover" />
        </div>
        <div className="p-7 sm:p-10">
          <p className="label flex items-center gap-2"><span aria-hidden="true" className={`h-2 w-2 rounded-full ${dot[p.company]}`} />{p.where}</p>
          <h3 id={`d-${p.slug}`} className="mt-3 font-display text-[44px] font-semibold leading-[1] tracking-[-0.04em]">{p.name}</h3>
          <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1], delay: 0.15 }}>
            <p className="mt-4 text-lg leading-relaxed text-dim">{p.line}</p>
            <p className="mt-4 text-sm"><span className="label">My role: </span>{p.role}</p>
            <p className="mt-1 text-sm"><span className="label">Stack: </span>{p.stack.join(", ")}</p>
            {story.length > 0 && (
              <dl className="mt-8 grid gap-6">
                {story.map(([k, v]) => <div key={k}><dt className="text-[17px] font-semibold">{k}</dt><dd className="mt-1.5 leading-relaxed text-dim">{v}</dd></div>)}
              </dl>
            )}
            <ul className="mt-8 grid gap-2 border-t border-rule pt-6 sm:grid-cols-2">{p.scope.map((s) => <li key={s} className="flex gap-3 text-[15px] leading-relaxed text-dim"><span aria-hidden="true" className="mt-[0.6em] h-1.5 w-1.5 shrink-0 rounded-full bg-mark" />{s}</li>)}</ul>
            <div className="mt-10 grid gap-3 sm:grid-cols-2">
              {hasCaseStudy(p) ? (
                <Link href={`/work/${p.slug}`} className="flex min-h-14 items-center justify-between rounded-full bg-pop px-6 font-semibold text-on-pop transition hover:bg-pop-soft">
                  Read the full case study <Arrow />
                </Link>
              ) : p.url ? (
                <a href={p.url} target="_blank" rel="noopener noreferrer" className="flex min-h-14 items-center justify-between rounded-full bg-pop px-6 font-semibold text-on-pop transition hover:bg-pop-soft">
                  Visit the live site<span className="sr-only"> (opens in a new tab)</span> <Arrow />
                </a>
              ) : <span className="hidden sm:block" />}
              <button type="button" onClick={onNext} className="group flex min-h-14 items-center justify-between rounded-full border border-rule px-6 text-left transition hover:border-accent">
                <span><span className="block label">Next project</span><span className="font-semibold">{next.name}</span></span>
                <ArrowMark dir="right" size={18} />
              </button>
            </div>
          </motion.div>
        </div>
        <span className="tip tip-end absolute right-4 top-4">
          <button ref={closeRef} type="button" onClick={onClose} aria-label="Close project" className="grid h-11 w-11 place-items-center rounded-full border border-rule bg-panel text-ink transition-colors duration-150 hover:border-accent">
            <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M6 6l12 12M18 6L6 18" /></svg>
          </button>
          <span role="tooltip" aria-hidden="true">Close project (Esc)</span>
        </span>
      </motion.div>
    </div>
  );
}

/** One tile in the grid: the poster, then the name and what it is. Live sites link straight to the site. */
function Tile({ s, n }: { s: MoreSite; n: number }) {
  const pic = s.art ?? s.shot;
  const body = (
    <>
      <span className="zoom-pic relative block aspect-[16/10] overflow-hidden rounded-[14px] bg-deep md:rounded-[18px]">
        {pic && <>
          <Image src={pic} alt="" fill sizes="(min-width: 1024px) 380px, (min-width: 640px) 50vw, 100vw" className="zp-img object-cover" />
        </>}
      </span>
      <span className="mt-4 flex items-baseline justify-between gap-4">
        <span className="flex items-center gap-2 text-[19px] font-semibold tracking-[-0.01em] transition-colors group-hover:text-accent">{s.name}{s.url && <ArrowMark dir="out" size={15} />}</span>
        <span className="font-mono text-[12px] text-dim">{String(n).padStart(2, "0")}</span>
      </span>
      <span className="mt-1 block text-sm text-dim">{s.kind}</span>
    </>
  );
  return (
    <li className="rise">
      {s.url
        ? <a href={s.url} target="_blank" rel="noopener noreferrer" data-cursor="Visit ↗" className="group block">{body}<span className="sr-only"> (opens in a new tab)</span></a>
        : <div data-cursor="Offline" className="group block">{body}</div>}
    </li>
  );
}

/** The smaller grid of more sites, grouped by where they were built. */
function MoreWork() {
  const groups = (["mobo", "bugtreat"] as Company[]).map((c) => [c, moreWork.filter((s) => s.company === c)] as const).filter(([, l]) => l.length);
  let n = 0;
  return (
    <div className="mt-28 md:mt-40">
      <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-4 border-b border-rule pb-6">
        <SplitText as="h3" text="More sites I built" className="font-display text-[clamp(40px,6vw,84px)] font-semibold leading-[0.95] tracking-[-0.045em]" />
        <p className="max-w-[36ch] text-[15px] leading-relaxed text-dim">Built as an employee: at MOBO Media for the Fields Group and its brands, and at Bugtreat for its clients.</p>
      </div>
      {groups.map(([c, list]) => (
        <section key={c} aria-labelledby={`more-${c}`} className="mt-12">
          <h4 id={`more-${c}`} className="flex items-center gap-3 text-[15px] font-semibold">
            <span aria-hidden="true" className={`h-2.5 w-2.5 rounded-full ${dot[c]}`} />Built at {companies[c].name}
            <span className="font-normal text-dim">{companies[c].when} · {list.length} {list.length === 1 ? "site" : "sites"}</span>
          </h4>
          {companies[c].for && <p className="mt-2 text-[14px] text-dim">Built {companies[c].for}.</p>}
          <ul className="mt-6 grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
            {list.map((s) => <Tile key={s.name} s={s} n={++n} />)}
          </ul>
        </section>
      ))}
      <p className="mt-12 max-w-[70ch] text-[15px] leading-relaxed text-dim"><span className="font-semibold text-ink">Also built: </span>{alsoBuilt.join(", ")}.</p>
      <p className="mt-8 max-w-[80ch] border-t border-rule pt-6 text-[13.5px] leading-relaxed text-dim">
        <span className="font-semibold text-ink">About the client work. </span>{clientNote}{" "}
        <a href={`mailto:${person.email}`} className="underline underline-offset-2 hover:text-ink">{person.email}</a>
      </p>
    </div>
  );
}

export function Work() {
  const [open, setOpen] = useState<string | null>(null);
  const reduce = useReducedMotionSafe();
  const lastBtn = useRef<HTMLButtonElement | null>(null);
  const stack = useRef<HTMLOListElement>(null);
  const { scrollYProgress } = useScroll({ target: stack, offset: ["start start", "end end"] });
  const active = projects.find((p) => p.slug === open);
  const close = () => { setOpen(null); requestAnimationFrame(() => lastBtn.current?.focus()); };
  const idx = projects.findIndex((p) => p.slug === open);
  const next = projects[(idx + 1) % projects.length];
  const onOpen = (p: Project, el: HTMLButtonElement) => { lastBtn.current = el; setOpen(p.slug); };
  // The map: how much of the work was built where (the cards plus the grid below them).
  const count = (c: Company) => projects.filter((p) => p.company === c).length + moreWork.filter((s) => s.company === c).length;

  return (
    <section id="work" aria-labelledby="work-h" data-bp="<Work />" className="section border-t border-rule">
      <div className="wrap">
        <div className="grid items-end gap-8 md:grid-cols-[1.4fr_1fr]">
          <div>
            <p className="label">({String(projects.length).padStart(2, "0")}) projects, 2018–2026</p>
            <SplitText id="work-h" text="Selected work" className="mt-3 font-display text-[clamp(60px,11vw,168px)] font-semibold leading-[0.86] tracking-[-0.055em]" />
          </div>
          <div className="md:justify-self-end">
            <p className="lede">Sites for 23 regions, law firms and legal services, a run of storefronts, and my own studio.</p>
            <ul aria-label="Where the work was built" className="mt-6 flex flex-wrap gap-2">
              {(Object.keys(companies) as Company[]).map((c) => (
                <li key={c} className="inline-flex items-center gap-2 rounded-full border border-rule bg-night px-3.5 py-2 text-[13px] font-semibold">
                  <span aria-hidden="true" className={`h-2 w-2 rounded-full ${dot[c]}`} />{c === "own" ? "My own venture" : companies[c].name}
                  <span className="font-normal text-dim">{companies[c].when} · {count(c)}</span>
                </li>
              ))}
            </ul>
            <Sticker className="mt-6" tilt={2}>Scroll: the cards stack up &darr;</Sticker>
          </div>
        </div>

        <ol ref={stack} className="relative mt-16 md:mt-24">
          {projects.map((p, i) => <StackCard key={p.slug} p={p} i={i} n={projects.length} progress={scrollYProgress} reduce={reduce} onOpen={onOpen} />)}
        </ol>

        <MoreWork />
      </div>
      <AnimatePresence mode="wait">{active && <Detail key={active.slug} p={active} next={next} onNext={() => setOpen(next.slug)} onClose={close} />}</AnimatePresence>
    </section>
  );
}
