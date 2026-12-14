import { employers } from "@/content";
import { SplitText } from "./SplitText";

// Every client brand from both companies (the platform names are left out of the strip).
const names = employers.flatMap((e) => e.brands.filter((b) => b.kind).map((b) => b.name));

/**
 * Where the work was done. The brands are clients of the two companies I worked for, so each list
 * sits under its company, with my role and the years. Plain type and rules: names, not fake logos.
 */
export function ClientWall() {
  return (
    <section id="clients" aria-labelledby="clients-h" data-bp="<ClientWall />" className="border-t border-rule bg-deep py-16 md:py-20">
      <div className="wrap">
        <div className="flex flex-wrap items-baseline justify-between gap-x-10 gap-y-2">
          <SplitText id="clients-h" text="Brands I’ve built for" className="font-display text-[clamp(44px,7vw,104px)] font-semibold leading-[0.92] tracking-[-0.05em]" />
          <p className="text-[15px] text-dim">As part of MOBO Media and Bugtreat Technologies, 2018–2026.</p>
        </div>
        {/* The names run past in a rounded strip, like a partners bar. Decorative: the lists below say the same. */}
        <div aria-hidden="true" className="marquee mt-10 overflow-hidden rounded-[22px] border border-rule bg-night py-5 md:py-7">
          <div className="marquee-track flex w-max">
            {[...names, ...names].map((n, i) => (
              <span key={i} className="flex shrink-0 items-center gap-10 whitespace-nowrap pr-10 font-display text-[clamp(26px,3.6vw,48px)] font-semibold tracking-[-0.04em]">
                {n}<span className="h-2.5 w-2.5 rounded-full bg-pop" />
              </span>
            ))}
          </div>
        </div>

        <div className="mt-10 grid gap-12 lg:grid-cols-[1.6fr_1fr] lg:gap-16">
          {employers.map((e) => (
            <div key={e.company}>
              <h3 className="text-[19px] font-semibold tracking-[-0.01em]">{e.company}</h3>
              <p className="mt-1 text-sm text-dim">{e.role} · {e.when}</p>
              <p className="mt-3 max-w-[52ch] text-[15px] leading-relaxed text-dim">{e.about}</p>
              <ul className={`mt-6 grid gap-x-8 border-b border-rule ${e.brands.length > 4 ? "sm:grid-cols-2" : ""}`}>
                {e.brands.map((b) => (
                  <li key={b.name} className="rise flex items-baseline justify-between gap-4 border-t border-rule py-3">
                    <span className="text-[16px] font-semibold">{b.name}</span>
                    <span className="text-right text-sm text-dim">{b.kind}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
