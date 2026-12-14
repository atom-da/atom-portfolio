"use client";
import dynamic from "next/dynamic";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { skillGroups, skillNodes, skillTargets } from "@/content";
import { useReducedMotionSafe } from "@/lib/useReducedMotionSafe";
import { useSceneGate } from "./three/useSceneGate";
import { SplitText } from "./SplitText";

const SkillAtom = dynamic(() => import("./three/SkillAtom"), { ssr: false });

const toneVar = (id: string) => `var(--color-${skillGroups.find((g) => g.id === id)?.tone ?? "pop"})`;
const targetName = (id: string) => skillTargets.find((t) => t.id === id)?.name ?? id;

/** A still atom for reduced motion and browsers without WebGL. */
function StillAtom() {
  return (
    <svg aria-hidden="true" viewBox="0 0 400 400" className="h-full w-full">
      {skillGroups.map((g, i) => (
        <ellipse key={g.id} cx="200" cy="200" rx="160" ry="58" fill="none" strokeWidth="1.5" style={{ stroke: toneVar(g.id) }} strokeOpacity=".45" transform={`rotate(${i * 45} 200 200)`} />
      ))}
      <circle cx="200" cy="200" r="26" style={{ fill: "var(--color-pop)" }} />
    </svg>
  );
}

/**
 * Skills as an atom: me in the middle, skill groups as orbits, each skill an electron. Choose a skill
 * (from the list, or by hovering an electron) and lines connect it to the projects that used it.
 * Until the visitor picks one, it moves through them by itself; hovering the section pauses it.
 */
export function Skills() {
  const reduce = useReducedMotionSafe();
  const [ref, g] = useSceneGate<HTMLDivElement>("200px");
  const [selected, setSelected] = useState<string>(skillNodes[1].id);
  const [auto, setAuto] = useState(true);
  const [hold, setHold] = useState(false);
  const skill = skillNodes.find((s) => s.id === selected) ?? skillNodes[0];
  const labels = useRef<(HTMLElement | null)[]>([]);
  const live = g.supported && g.near;

  useEffect(() => {
    if (!auto || hold || reduce || !g.active) return;
    const id = setInterval(() => setSelected((cur) => skillNodes[(skillNodes.findIndex((s) => s.id === cur) + 1) % skillNodes.length].id), 3600);
    return () => clearInterval(id);
  }, [auto, hold, reduce, g.active]);

  const pick = (id: string) => { setAuto(false); setSelected(id); };

  return (
    <section id="skills" aria-labelledby="skills-h" data-bp="<Skills />" className="section relative overflow-hidden border-t border-rule">
      <div className="wrap">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <SplitText id="skills-h" text="Skills, and where I used them" className="h-section max-w-[14ch]" />
          <p className="lede">Pick a skill to see which projects it was used on.</p>
        </div>

        <div className="mt-14 grid items-start gap-10 lg:grid-cols-[1fr_1.1fr]" onMouseEnter={() => setHold(true)} onMouseLeave={() => setHold(false)}>
          <div>
            <div className="space-y-5">
              {skillGroups.map((grp) => (
                <div key={grp.id}>
                  <p className="flex items-center gap-2 text-[13px] font-semibold text-dim"><span aria-hidden="true" className="h-2.5 w-2.5 rounded-full" style={{ background: toneVar(grp.id) }} />{grp.name}</p>
                  <ul className="mt-2 flex flex-wrap gap-2">
                    {skillNodes.filter((s) => s.group === grp.id).map((s) => {
                      const on = s.id === selected;
                      return (
                        <li key={s.id}>
                          <button type="button" aria-pressed={on} aria-controls="skill-detail" onClick={() => pick(s.id)} onFocus={() => pick(s.id)}
                            className={`chip skill-chip inline-flex min-h-11 items-center gap-2 rounded-full border px-4 text-[14.5px] font-medium ${on ? "is-on border-ink bg-ink text-night" : "border-rule bg-panel"}`}>
                            <span aria-hidden="true" className="chip-dot" style={{ background: toneVar(s.group) }} />{s.name}
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              ))}
            </div>

            <div id="skill-detail" aria-live={auto ? "off" : "polite"} className="relative mt-8 min-h-[196px] overflow-hidden rounded-[10px] border border-rule bg-panel p-6">
              <span aria-hidden="true" className="absolute inset-y-0 left-0 w-1" style={{ background: toneVar(skill.group) }} />
              <AnimatePresence mode="wait" initial={false}>
                <motion.div key={skill.id} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.2 }}>
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h3 className="text-[24px] font-semibold tracking-[-0.02em]">{skill.name}</h3>
                    <span className="text-sm font-medium text-dim">{skill.at}</span>
                  </div>
                  <p className="mt-2 max-w-[52ch] leading-relaxed text-dim">{skill.note}</p>
                  <p className="mt-4 text-[13px] font-semibold text-dim">Used in</p>
                  <ul className="mt-2 flex flex-wrap gap-2">
                    {skill.used.map((u) => (
                      <li key={u} className="chip inline-flex items-center gap-2 rounded-full border border-transparent bg-deep px-3 py-1.5 text-[13.5px] font-medium">
                        <span aria-hidden="true" className="h-2 w-2 rounded-full bg-pop" />{targetName(u)}
                      </li>
                    ))}
                  </ul>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>

          <div ref={ref} className="relative mx-auto aspect-square w-full max-w-[600px] lg:sticky lg:top-24">
            <div aria-hidden="true" className="pattern-dots pattern-fade absolute inset-0 rounded-full" />
            {live ? <SkillAtom active={g.active} selected={selected} onPick={pick} labels={labels} /> : g.checked ? <StillAtom /> : null}
            {/* Labels for the atom, positioned by the 3D scene each frame */}
            {live && (
              <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-visible">
                <span ref={(r) => { labels.current[0] = r; }} className="absolute left-0 top-0 whitespace-nowrap rounded-full bg-ink px-3 py-1 text-[12px] font-semibold text-night shadow">{skill.name}</span>
                {skillTargets.map((t, i) => {
                  const on = (skill.used as readonly string[]).includes(t.id);
                  return <span key={t.id} ref={(r) => { labels.current[i + 1] = r; }} className={`absolute left-0 top-0 whitespace-nowrap rounded-full border px-2.5 py-1 text-[12px] font-medium transition-colors duration-150 ${on ? "border-pop bg-panel text-ink" : "border-rule bg-panel text-dim"}`}>{t.name}</span>;
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
