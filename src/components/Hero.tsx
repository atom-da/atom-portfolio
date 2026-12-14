import { Magnetic } from "./Magnetic";
import { glance, heroWords, person } from "@/content";
import { RotatingWord } from "./RotatingWord";
import { CopyEmail } from "./CopyEmail";

/**
 * The opening. A hello first, then one line of story and a door for each kind of visitor. The 3D desk
 * on the right lives in Opening.tsx, pinned behind this text. The entrance is CSS only, so the
 * headline paints first.
 */
export function Hero() {
  return (
    <section id="top" aria-labelledby="hero-h" data-bp="<Hero />" className="relative h-full pt-16">

      <div className="wrap relative flex h-full flex-col justify-center pb-6">
        <div className="relative">
        <p className="enter flex flex-wrap items-center gap-x-3 gap-y-2 text-sm font-medium [@media(min-width:768px)_and_(max-height:800px)]:hidden">
          <span className="inline-flex items-center gap-2 text-sage">
            <span aria-hidden="true" className="h-2 w-2 rounded-full bg-sage" />{person.availability}
          </span>
        </p>

        <h1 id="hero-h" className="mt-5 md:mt-7">
          <span className="enter flex items-center gap-3.5 font-sans tracking-normal" style={{ animationDelay: "0ms" }}>
            <span aria-hidden="true" className="wave grid h-12 w-12 shrink-0 place-items-center rounded-full bg-pop text-xl font-semibold text-on-pop">D</span>
            <span className="text-[22px] font-semibold leading-[1.3] text-ink md:text-[28px]">
              Hi, I&rsquo;m {person.short}, <span className="whitespace-nowrap">{person.role.toLowerCase()}.</span>
            </span>
          </span>
          <span className="enter mt-5 block max-w-[36ch] font-sans text-[19px] font-normal leading-[1.5] tracking-normal text-dim md:mt-7 md:text-[22px]" style={{ animationDelay: "0ms" }}>
            Everyone&rsquo;s online now.{" "}
            <span className="pop inline-block rounded-md bg-pop px-2 py-0.5 align-[2px] text-[0.8em] text-on-pop" style={{ animationDelay: "200ms" }}>Buttons</span>{" "}and{" "}
            <span className="inline-flex gap-1 align-[1px]">
              {["var(--color-pop)", "var(--color-sage)", "var(--color-stone)"].map((c, i) => (
                <span key={c} className="pop inline-block h-3 w-3 rounded-[3px]" style={{ background: c, animationDelay: `${240 + i * 30}ms` }} />
              ))}
            </span>{" "}colours are the easy part of a website.
          </span>
          <span className="sr-only">It&rsquo;s where your story begins.</span>
          <span aria-hidden="true" className="reveal mt-4 block font-display text-[min(13.5vw,7vh)] font-bold leading-[1.02] tracking-[-0.04em] md:mt-5 md:text-[min(7vw,9.5vh)] lg:text-[min(6.4vw,10vh)]">
            <span className="block">It&rsquo;s where your</span>
            <span className="block"><RotatingWord words={heroWords} /></span>
            <em className="block">begins.</em>
          </span>
        </h1>

        <p className="enter mt-5 max-w-[46ch] text-[16px] leading-relaxed text-dim md:mt-7 md:text-lg" style={{ animationDelay: "80ms" }}>
          I&rsquo;ve spent <strong className="font-semibold text-ink">7+ years</strong> building fast, clear websites for businesses in the EU and US.
          I can take a project from brief to launch on my own, or work as one part of your team.
          I&rsquo;d rather solve one problem properly than patch three.
        </p>

        <div className="enter mt-6 flex flex-wrap gap-3 md:mt-8" style={{ animationDelay: "120ms" }}>
          <Magnetic href="#work">See the work</Magnetic>
          <Magnetic href={person.resume} variant="ghost" download>Download resume</Magnetic>
          <CopyEmail className="max-w-full" />
        </div>
        </div>

      </div>
    </section>
  );
}

/**
 * Right after the opening scene, on the sheet that slides up over it: one plain sentence about the
 * work, a moving "available" tag that leads to the contact form, then the facts a recruiter scans for.
 */
export function HeroDoors() {
  const tag = "Available now · full-time and freelance";
  return (
    <div data-bp="<HeroDoors />" className="relative">
      <div className="wrap grid gap-8 pb-12 pt-14 md:grid-cols-[minmax(0,1fr)_minmax(0,1.5fr)] md:items-end md:pb-16 md:pt-20">
        <a href="#contact"
          className="ticker group relative flex h-12 w-full max-w-[300px] items-center overflow-hidden rounded-full border border-rule transition-colors hover:border-accent">
          <span aria-hidden="true" className="ticker-track flex shrink-0 whitespace-nowrap text-[13px] font-semibold uppercase tracking-[0.06em]">
            {[0, 1, 2, 3].map((k) => <span key={k} className="flex items-center gap-3 pl-5">{tag}<span className="text-pop">&#8599;</span></span>)}
          </span>
          <span className="sr-only">{tag}. Get in touch</span>
        </a>
        <p className="font-display text-[clamp(30px,4.2vw,58px)] font-semibold leading-[1.04] tracking-[-0.035em] md:justify-self-end md:text-right">
          I build fast, clear websites for businesses, <span className="text-dim">then make sure people can find them.</span>
        </p>
      </div>
      <div className="border-t border-rule" />
      {/* At a glance: the five facts a recruiter scans for, in one line. */}
      <div className="relative bg-panel">
        <dl className="wrap grid grid-cols-2 gap-y-5 py-6 md:grid-cols-5 md:divide-x md:divide-rule">
          {glance.map(([k, v]) => (
            <div key={k} className="pr-4 md:px-6 md:first:pl-0">
              <dt className="label text-dim">{k}</dt>
              <dd className="mt-1 text-[15px] font-semibold">{v}</dd>
            </div>
          ))}
        </dl>
      </div>
    </div>
  );
}
