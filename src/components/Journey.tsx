import Image from "next/image";
import type { CSSProperties } from "react";
import { education, ownProjects, person, principles, roles, toolkit } from "@/content";
import { SplitText } from "./SplitText";

/** The pictures beside each role: a project from there (posters in public/work/art/). */
const shots: Record<string, [string, string]> = {
  "MOBO Media": ["/work/art/fields-data-recovery.webp", "Fields Data Recovery, one of the sites built at MOBO Media"],
  "Bugtreat Technologies": ["/work/art/storefronts.webp", "Storefronts like the ones themed at Bugtreat"],
};
const familia = ownProjects[0];
const rows = [
  ...roles.map((r) => ({ company: r.company, title: r.title, when: r.when, where: r.where, meta: [...r.meta], points: [...r.points], shot: shots[r.company][0], alt: shots[r.company][1], link: undefined as { href: string; label: string } | undefined })),
  {
    company: familia.name, title: "Founder, my own venture", when: "Alongside client work", where: "",
    meta: familia.points, points: [familia.text],
    shot: "/work/art/familia-studio.webp", alt: "The Familia Studio site",
    link: { href: "#projects", label: "More under Own projects" },
  },
];

export function Journey() {
  return (
    <section id="journey" aria-labelledby="journey-h" data-bp="<Journey />" className="section border-t border-rule">
      <div className="wrap">
        {/* One big typographic beat before the timeline: the year it all started (Bugtreat, March 2018). */}
        <p className="relative mb-16 border-b border-rule pb-10 md:mb-24">
          {/* Thin vertical rules behind the year that grow as it arrives (krugly's "since" moment). */}
          {[8, 21, 37, 52, 63, 71, 86].map((x, i) => <span key={x} aria-hidden="true" className="since-rule absolute bottom-0 top-[18%] w-px bg-rule" style={{ left: `${x}%`, animationDelay: `${i * 40}ms` }} />)}
          <span className="label block">Building for the web since</span>
          <span className="since-year relative mt-4 block font-display text-[clamp(112px,27vw,400px)] font-bold leading-[0.78] tracking-[-0.06em]">20<span className="text-pop">18</span></span>
        </p>
        <div className="grid items-end gap-6 md:grid-cols-[1.2fr_1fr]">
          <SplitText id="journey-h" text="Experience" className="font-display text-[clamp(56px,9vw,136px)] font-semibold leading-[0.88] tracking-[-0.055em]" />
          <div className="md:justify-self-end">
            <p className="lede">I started in Java and moved to frontend in 2018: storefront themes at Bugtreat first, then Next.js sites and a partner portal at MOBO Media.</p>
            <a href={person.resume} download className="mt-6 inline-flex min-h-12 items-center gap-2 rounded-full border border-rule px-6 text-[15px] font-semibold transition-colors hover:border-accent">
              Download the full resume
            </a>
          </div>
        </div>

        {/* krugly-style rows: each sticks under the one before as you scroll, so the titles pile up
            at the top like tabs in a file, and the newest row opens out below them. */}
        <ol className="mt-14 border-b border-rule md:mt-20">
          {rows.map((r, i) => (
            <li key={r.company} className="exp-row border-t border-rule bg-night" style={{ "--i": i } as CSSProperties}>
              <div className="grid gap-5 pb-10 pt-5 md:grid-cols-[minmax(0,0.75fr)_minmax(0,1.25fr)] md:gap-12 md:pb-14 md:pt-6">
                <div className="order-2 md:order-1">
                  <div className="exp-pic relative aspect-[16/10] overflow-hidden rounded-[14px] bg-deep md:rounded-[18px]">
                    <Image src={r.shot} alt={r.alt} fill sizes="(min-width: 768px) 420px, 100vw" className="object-cover" />
                  </div>
                </div>
                <div className="order-1 md:order-2">
                  <div className="flex items-baseline justify-between gap-4">
                    <h3 className="font-display text-[30px] font-semibold leading-none tracking-[-0.04em] md:text-[52px]">{r.company}</h3>
                    <span className="font-mono text-[12px] text-dim">{String(i + 1).padStart(2, "0")}</span>
                  </div>
                  <p className="mt-4 text-[15px] font-semibold text-accent">{r.when}</p>
                  <p className="mt-1 text-dim">{r.title}{r.where ? `, ${r.where}` : ""}</p>
                  <ul className="mt-5 space-y-2.5">
                    {r.points.map((pt) => <li key={pt} className="flex gap-3 leading-relaxed"><span aria-hidden="true" className="mt-[0.6em] h-1.5 w-1.5 shrink-0 rounded-full bg-mark" />{pt}</li>)}
                  </ul>
                  <ul aria-label="In short" className="mt-6 flex flex-wrap gap-2">
                    {r.meta.map((m) => <li key={m} className="chip rounded-full border border-rule bg-deep px-3 py-1 text-[13px] text-dim">{m}</li>)}
                  </ul>
                  {r.link && (
                    <a href={r.link.href} className="mt-6 inline-flex min-h-11 items-center gap-2 border-b border-ink/30 text-[15px] font-semibold transition-colors hover:border-accent hover:text-accent">
                      {r.link.label}
                      <span aria-hidden="true" className="grid h-6 w-6 place-items-center rounded-full bg-pop text-[12px] text-on-pop">&#8599;</span>
                    </a>
                  )}
                </div>
              </div>
            </li>
          ))}
        </ol>
        <p className="mt-6 text-[15px] leading-relaxed text-dim">{education}</p>

        {/* How I work, and what I'm looking for next: the part that doesn't fit in a timeline. */}
        <div className="mt-28 grid gap-8 lg:grid-cols-[minmax(0,1fr)_380px] lg:items-end">
          <div>
            <h3 className="max-w-[18ch] font-heading text-[32px] font-semibold leading-[1.1] tracking-[-0.03em] md:text-[40px]">How I work</h3>
          </div>
          <div className="rounded-[10px] border border-rule bg-deep p-6">
            <p className="flex items-center gap-2 text-[13px] font-semibold text-sage"><span aria-hidden="true" className="h-2 w-2 rounded-full bg-sage" />Looking for next</p>
            <p className="mt-2.5 text-[15px] leading-relaxed">{person.next}</p>
          </div>
        </div>
        <ul className="mt-12 grid gap-px overflow-hidden rounded-[10px] border border-rule bg-rule md:grid-cols-2 lg:grid-cols-4">
          {principles.map((p) => (
            <li key={p.title} className="rise flex flex-col bg-panel p-6 md:p-7">
              <span aria-hidden="true" className="h-1 w-8 rounded-full bg-pop" />
              <h4 className="mt-5 text-[19px] font-semibold tracking-[-0.01em]">{p.title}</h4>
              <p className="mt-3 text-[15px] leading-relaxed text-dim">{p.text}</p>
            </li>
          ))}
        </ul>

        <div className="mt-16 grid gap-8 lg:grid-cols-[0.85fr_1.15fr]">
          <h3 className="pt-3 text-[18px] font-semibold">Toolkit</h3>
          <dl className="divide-y divide-rule border-y border-rule">
            {toolkit.map(([k, v]) => (
              <div key={k} className="grid gap-1 py-4 sm:grid-cols-[8rem_1fr]">
                <dt className="label pt-0.5">{k}</dt>
                <dd className="text-[15px]">{v}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}
