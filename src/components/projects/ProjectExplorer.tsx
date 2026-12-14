"use client";
import { AnimatePresence, motion } from "motion/react";
import { useRef, useState } from "react";
import type { OwnProject } from "@/content";
import type { Repo } from "@/lib/github";
import { useReducedMotionSafe } from "@/lib/useReducedMotionSafe";

const ease = [0.16, 1, 0.3, 1] as const;
const tone: Record<OwnProject["status"], string> = { Live: "bg-sage", "In progress": "bg-pop", Planned: "bg-stone" };

/**
 * The own projects as a small repo explorer: pick a project on the left (a vertical tab list,
 * arrow keys work), and the window on the right shows what it is, what it has or will have, and,
 * for work in progress, the plan as steps with the current one marked.
 */
export function ProjectExplorer({ projects, live, user }: { projects: OwnProject[]; live: Record<string, Repo>; user: string }) {
  const [active, setActive] = useState(0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const reduce = useReducedMotionSafe();
  const p = projects[active];
  const repo = p.repo ? live[p.repo.toLowerCase()] : undefined;

  const onKey = (e: React.KeyboardEvent, i: number) => {
    const n = projects.length;
    const to = { ArrowDown: (i + 1) % n, ArrowRight: (i + 1) % n, ArrowUp: (i - 1 + n) % n, ArrowLeft: (i - 1 + n) % n, Home: 0, End: n - 1 }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    setActive(to);
    tabs.current[to]?.focus();
  };

  return (
    <div className="mt-14 grid gap-8 lg:mt-20 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.25fr)] lg:gap-12">
      <div role="tablist" aria-label="Own projects" aria-orientation="vertical" className="border-t border-rule">
        {projects.map((q, i) => {
          const on = i === active;
          return (
            <button key={q.id} ref={(el) => { tabs.current[i] = el; }} id={`own-tab-${q.id}`} type="button" role="tab"
              aria-selected={on} aria-controls="own-panel" tabIndex={on ? 0 : -1}
              onClick={() => setActive(i)} onKeyDown={(e) => onKey(e, i)}
              className="group relative flex w-full flex-col items-start gap-1.5 border-b border-rule py-5 pl-6 pr-4 text-left">
              {on && <motion.span layoutId={reduce ? undefined : "own-bar"} aria-hidden="true" className="absolute bottom-4 left-0 top-4 w-1 rounded-full bg-pop" transition={{ duration: 0.3, ease }} />}
              <span className="flex items-center gap-2 text-[13px] font-medium text-dim">
                <span aria-hidden="true" className={`h-2 w-2 rounded-full ${tone[q.status]}`} />{q.status}
              </span>
              <span className={`font-heading text-[24px] font-semibold leading-tight tracking-[-0.02em] transition-colors duration-150 ${on ? "text-ink" : "text-dim group-hover:text-ink"}`}>{q.name}</span>
              <span className="text-sm text-dim">{q.kind}</span>
            </button>
          );
        })}
      </div>

      <div id="own-panel" role="tabpanel" aria-labelledby={`own-tab-${p.id}`} tabIndex={0} className="overflow-hidden rounded-[10px] border border-rule bg-panel">
        {/* The window bar: where the code lives, or that it isn't public yet. */}
        <div className="flex min-h-12 flex-wrap items-center gap-x-4 gap-y-2 border-b border-rule bg-deep px-5 py-2.5 md:px-7">
          <span className="min-w-0 truncate rounded-full bg-panel px-3.5 py-1 font-mono text-[13px] text-dim">
{repo || p.repo ? <><span className="hidden sm:inline">github.com/</span>{repo ? repo.fullName : p.repo}</> : p.url ? p.url.replace(/^https?:\/\/(www\.)?/, "") : `github.com/${user} · not public yet`}
          </span>
        </div>

        <AnimatePresence mode="wait" initial={false}>
          <motion.div key={p.id} className="p-6 md:p-10"
            initial={reduce ? false : { opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0, transition: { duration: 0.3, ease } }}
            exit={reduce ? undefined : { opacity: 0, y: -6, transition: { duration: 0.15, ease: [0.7, 0, 0.84, 0] } }}>
            <p className="label">{p.kind}</p>
            <h3 className="mt-2 font-heading text-[30px] font-semibold leading-[1.1] tracking-[-0.03em] md:text-[38px]">{p.name}</h3>
            <p className="mt-4 max-w-[52ch] leading-relaxed text-dim">{p.text}</p>

            <h4 className="mt-8 text-[15px] font-semibold">{p.status === "Live" ? "What it has" : "What it will do"}</h4>
            <ul className="mt-3 grid gap-2.5 sm:grid-cols-2">
              {p.points.map((pt) => <li key={pt} className="flex gap-3 text-[15px]"><span aria-hidden="true" className="mt-[0.55em] h-1.5 w-1.5 shrink-0 rounded-full bg-mark" />{pt}</li>)}
            </ul>

            {p.steps && <Plan steps={p.steps} at={p.at ?? 0} reduce={reduce} />}

            {(repo || p.url) && (
              <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3 border-t border-rule pt-6 text-sm">
                {repo && (
                  <span className="flex flex-wrap items-center gap-x-4 gap-y-1 text-dim">
                    {repo.language && <span className="inline-flex items-center gap-1.5"><span aria-hidden="true" className="h-2 w-2 rounded-full bg-pop" />{repo.language}</span>}
                    {repo.stars > 0 && <span>{repo.stars} {repo.stars === 1 ? "star" : "stars"}</span>}
                    <span>Updated {repo.updated}</span>
                  </span>
                )}
                <span className="flex flex-wrap gap-3 sm:ml-auto">
                  {repo && <a href={repo.url} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center rounded-full bg-ink px-5 font-semibold text-night transition-colors duration-150 hover:bg-accent-soft">Code on GitHub<span className="sr-only"> (opens in a new tab)</span></a>}
                  {p.url && <a href={p.url} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center rounded-full border border-rule px-5 font-semibold transition-colors duration-150 hover:border-accent">Visit the site<span className="sr-only"> (opens in a new tab)</span></a>}
                </span>
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}

/** The plan as steps on a line: done steps filled, the current one ringed, the rest outlined. */
function Plan({ steps, at, reduce }: { steps: string[]; at: number; reduce: boolean }) {
  const n = steps.length;
  const fill = n > 1 ? at / (n - 1) : 0;
  return (
    <div className="mt-8">
      <h4 className="text-[15px] font-semibold">The plan</h4>
      <p className="mt-1 text-sm text-dim">Now: {steps[at]}. Step {at + 1} of {n}.</p>
      <ol className="relative mt-6 grid" style={{ gridTemplateColumns: `repeat(${n}, minmax(0, 1fr))` }}>
        <span aria-hidden="true" className="absolute top-[13px] h-0.5 bg-rule" style={{ left: `${50 / n}%`, right: `${50 / n}%` }} />
        <motion.span aria-hidden="true" className="absolute top-[13px] h-0.5 origin-left bg-pop" style={{ left: `${50 / n}%`, width: `${(100 - 100 / n) * fill}%` }}
          initial={reduce ? false : { scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ duration: 0.6, ease, delay: 0.15 }} />
        {steps.map((s, i) => {
          const state = i < at ? "done" : i === at ? "now" : "next";
          return (
            <li key={s} className="relative flex flex-col items-center gap-2 text-center" aria-current={state === "now" ? "step" : undefined}>
              <span className="relative grid h-7 w-7 place-items-center">
                {state === "now" && !reduce && <span aria-hidden="true" className="absolute inset-0 animate-ping rounded-full bg-pop/30 [animation-duration:2s]" />}
                <span aria-hidden="true" className={`relative grid h-7 w-7 place-items-center rounded-full border-2 ${state === "done" ? "border-pop bg-pop text-on-pop" : state === "now" ? "border-pop bg-panel" : "border-rule bg-panel"}`}>
                  {state === "done" && <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12l5 5L20 7" /></svg>}
                  {state === "now" && <span className="h-2.5 w-2.5 rounded-full bg-pop" />}
                </span>
              </span>
              <span className={`text-[12px] leading-tight sm:text-[13px] ${state === "next" ? "text-dim" : "font-semibold text-ink"}`}>
                {s}<span className="sr-only">{state === "done" ? " (done)" : state === "now" ? " (current step)" : " (not started)"}</span>
              </span>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
