import { UserRound } from "lucide-react";
import type { Project } from "@/content";
import { Orbit } from "./Orbit";

/**
 * A picture for each project, drawn in code from what the project actually is (no stock art, no fake
 * screenshots): the 23-region network, the application tracker, the Lighthouse scores, the storefronts.
 * Decorative: the card's text carries the meaning.
 */

const hash = (n: number) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

/** One codebase (the hub) sending a site out to 23 regions, plus the partner portal. */
function Regions() {
  const hub = { x: 200, y: 150 };
  const pts = Array.from({ length: 23 }, (_, i) => {
    const a = (i / 23) * Math.PI * 2 + hash(i) * 0.4;
    const r = 70 + hash(i + 9) * 85;
    // Rounded, so the server and the browser draw exactly the same numbers.
    return { x: Math.round(200 + Math.cos(a) * r * 1.25), y: Math.round(150 + Math.sin(a) * r * 0.78) };
  });
  return (
    <div className="relative h-full w-full">
      <svg viewBox="0 0 400 300" className="absolute inset-0 h-full w-full" preserveAspectRatio="xMidYMid meet">
        {pts.map((p, i) => {
          const mx = Math.round((p.x + hub.x) / 2 + (p.y - hub.y) * 0.25), my = Math.round((p.y + hub.y) / 2 - (p.x - hub.x) * 0.25);
          return <path key={i} d={`M${hub.x} ${hub.y} Q${mx} ${my} ${p.x} ${p.y}`} fill="none" strokeWidth="1.2" style={{ stroke: "var(--color-accent)" }} strokeOpacity={Math.round((0.25 + hash(i + 3) * 0.35) * 100) / 100} className="art-draw" />;
        })}
        {pts.map((p, i) => <circle key={i} cx={p.x} cy={p.y} r={i % 5 === 0 ? 4.5 : 3} style={{ fill: i % 5 === 0 ? "var(--color-pop)" : "var(--color-accent)" }} />)}
        <circle cx={hub.x} cy={hub.y} r="22" style={{ fill: "var(--color-pop)" }} opacity=".18" className="art-pulse" />
        <circle cx={hub.x} cy={hub.y} r="12" style={{ fill: "var(--color-pop)" }} />
      </svg>
      <div className="absolute bottom-4 right-4 w-[46%] max-w-[210px] rounded-md border border-rule bg-panel p-3 shadow-[0_12px_30px_-16px_rgba(0,0,0,.35)] transition-transform duration-300 ease-out group-hover:-translate-y-1">
        <p className="text-[11px] font-semibold text-dim">Partner portal</p>
        {[["Case 1042", "bg-sage"], ["Case 1043", "bg-pop"], ["Commission", "bg-stone"]].map(([t, c]) => (
          <p key={t} className="mt-1.5 flex items-center justify-between text-[11.5px] font-medium"><span>{t}</span><span className={`h-2 w-8 rounded-full ${c}`} /></p>
        ))}
      </div>
      <span className="absolute bottom-4 left-4 hidden rounded-full bg-panel px-2.5 py-1 text-[11px] font-semibold md:block">1 codebase → 23 regions</span>
    </div>
  );
}

/** Sign in, then follow the application step by step. */
function Tracker() {
  const steps = [["Signed in", 1], ["Details sent", 1], ["Under review", 0.5], ["Complete", 0]] as const;
  return (
    <div className="w-[78%] max-w-[260px] rounded-lg border border-rule bg-panel p-4 shadow-[0_16px_36px_-18px_rgba(0,0,0,.35)] transition-transform duration-300 ease-out group-hover:-translate-y-1">
      <div className="flex items-center gap-2">
        <span className="grid h-7 w-7 place-items-center rounded-full bg-pop text-on-pop"><UserRound size={14} strokeWidth={2.5} /></span>
        <span className="text-[12px] font-semibold">Your application</span>
      </div>
      <ol className="mt-3 space-y-2">
        {steps.map(([t, s]) => (
          <li key={t} className="flex items-center gap-2.5 text-[12px]">
            <span className={`grid h-[18px] w-[18px] shrink-0 place-items-center rounded-full text-[10px] font-bold ${s === 1 ? "bg-sage text-night" : s ? "border-2 border-pop" : "border border-rule"}`}>{s === 1 ? "✓" : ""}</span>
            <span className={s ? "font-medium text-ink" : "text-dim"}>{t}</span>
          </li>
        ))}
      </ol>
      <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-rule"><span className="block h-full w-[62%] rounded-full bg-pop" /></div>
    </div>
  );
}

/** The two Lighthouse scores, as gauges. */
function Scores() {
  const g = (v: number, label: string) => {
    const r = 34, len = 2 * Math.PI * r;
    return (
      <div className="flex flex-col items-center">
        <svg viewBox="0 0 84 84" className="h-24 w-24">
          <circle cx="42" cy="42" r={r} fill="none" strokeWidth="7" style={{ stroke: "var(--color-rule)" }} />
          <circle cx="42" cy="42" r={r} fill="none" strokeWidth="7" strokeLinecap="round" style={{ stroke: "var(--color-sage)" }} strokeDasharray={len} strokeDashoffset={len * (1 - v / 100)} transform="rotate(-90 42 42)" />
          <text x="42" y="48" textAnchor="middle" className="font-heading" style={{ fill: "var(--color-ink)", fontSize: 20, fontWeight: 650 }}>{v}</text>
        </svg>
        <span className="mt-1 text-[12px] font-medium text-dim">{label}</span>
      </div>
    );
  };
  return <div className="flex gap-5 transition-transform duration-300 ease-out group-hover:scale-[1.03]">{g(98, "Mobile")}{g(100, "Desktop")}</div>;
}

/** Storefront themes across four platforms. */
function Stores() {
  return (
    <div className="relative h-[78%] w-[80%] max-w-[300px]">
      {[2, 1, 0].map((k) => (
        <div key={k} className="absolute inset-0 rounded-lg border border-rule bg-panel p-3 shadow-[0_14px_30px_-18px_rgba(0,0,0,.35)] transition-transform duration-300 ease-out"
          style={{ transform: `translate(${k * 14}px, ${-k * 12}px) scale(${1 - k * 0.05})`, opacity: 1 - k * 0.25 }}>
          <div className="flex items-center justify-between"><span className="h-2 w-12 rounded bg-ink/80" /><span className="h-4 w-4 rounded-md bg-pop" /></div>
          <div className="mt-2.5 grid grid-cols-3 gap-1.5">
            {Array.from({ length: 3 }, (_, i) => (
              <span key={i} className="rounded-lg bg-deep p-1">
                <span className="block aspect-square rounded-md" style={{ background: `color-mix(in srgb, var(--color-${["accent", "sage", "stone"][(i + k) % 3]}) 32%, transparent)` }} />
                <span className="mt-1 block h-1 w-3/4 rounded bg-dim/40" />
              </span>
            ))}
          </div>
        </div>
      ))}
      <div className="absolute -bottom-7 left-0 flex flex-wrap gap-1">
        {["Shopify", "Magento", "CS-Cart", "OpenCart"].map((p) => <span key={p} className="rounded-full bg-panel px-2 py-0.5 text-[10.5px] font-semibold">{p}</span>)}
      </div>
    </div>
  );
}

function Art({ p }: { p: Project }) {
  switch (p.slug) {
    case "fields-data-recovery": return <Regions />;
    case "quickie-divorce": return <Tracker />;
    case "prenup-online": return <Scores />;
    case "storefronts": return <Stores />;
    default: return <Orbit hue={p.hue} size="lg" />;
  }
}

/** Hidden from screen readers: the card's own text already says all of this. */
export function ProjectArt({ p }: { p: Project }) {
  return <div aria-hidden="true" className="contents"><Art p={p} /></div>;
}
