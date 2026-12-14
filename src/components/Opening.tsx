"use client";
import dynamic from "next/dynamic";
import { motion, useScroll, useTransform } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { useReducedMotionSafe } from "@/lib/useReducedMotionSafe";
import { BASE_W, SCREEN_ASPECT, screenRect } from "@/lib/screenRect";
import { useSceneGate } from "./three/useSceneGate";
import { StoryScreen, StoryStatic } from "./Story";
import { beatChecks, beats } from "@/content";

const DeskScene = dynamic(() => import("./three/DeskScene"), { ssr: false });

/**
 * The opening, as one pinned scene. Nothing scrolls over anything else:
 *   1. The hello on the left, the desk on the right.
 *   2. Scrolling fades the hello away while the camera moves in, until the monitor sits big in the
 *      middle of the window, still on the desk in its frame (on phones it fills the window).
 *   3. The story plays on the monitor's screen: an HTML layer placed exactly over it (screenRect).
 * Reduced motion: the hello, then the three steps as plain text.
 *
 * A pre-rendered still of the desk (public/hero, made by scripts/make-hero-poster.mjs) shows from the
 * first paint on desktop, so the desk is there before any 3D loads. On low-power devices (data saver,
 * 4 GB of memory or less, 4 cores or fewer) the still is all there is: no WebGL runs at all.
 */
export function Opening({ hero }: { hero: React.ReactNode }) {
  const reduce = useReducedMotionSafe();
  const wrap = useRef<HTMLDivElement>(null);
  const [stage, g] = useSceneGate<HTMLDivElement>("0px", true);
  const [size, setSize] = useState<{ w: number; h: number } | null>(null);
  const { scrollYProgress: p } = useScroll({ target: wrap, offset: ["start start", "end end"] });

  const cam = useTransform(p, [0.05, 0.26], [0, 1]);
  const heroO = useTransform(p, [0.02, 0.11], [1, 0]);
  const heroY = useTransform(p, [0.02, 0.11], [0, -48]);
  const heroEvents = useTransform(heroO, (o) => (o < 0.5 ? "none" : "auto"));
  const screenO = useTransform(p, [0.255, 0.29], [0, 1]);
  // Not clamped: below 0 means the screen is still being handed over, so no step shows yet and the
  // first one plays in once the HTML screen has fully replaced the 3D monitor's picture.
  // Ends a little early: the work section slides up over the last part of the pin (.sheet in page.tsx).
  const story = useTransform(p, [0.3, 0.84], [0, 1], { clamp: false });
  // Without the live scene, the still leaves as the hello does and the plain screen frame takes over.
  const posterO = useTransform(p, [0.1, 0.24], [1, 0]);
  const [lite, setLite] = useState(false);
  // The still stands in for the desk until the visitor does something: the 3D starts on the first
  // scroll, pointer move, touch or key after the intro, so loading the page never runs it.
  // On wider screens, where the desk is in view, its code is fetched ahead in a quiet moment so that
  // first move doesn't wait on the network; on phones nothing is fetched until then.
  const [armed, setArmed] = useState(false);
  useEffect(() => {
    const root = document.documentElement;
    const ev = ["scroll", "wheel", "pointermove", "touchstart", "pointerdown", "keydown"] as const;
    const off = () => ev.forEach((e) => removeEventListener(e, arm));
    function arm() {
      if (root.hasAttribute("data-intro")) return;
      off();
      setArmed(true);
    }
    ev.forEach((e) => addEventListener(e, arm, { passive: true }));

    let idle = 0;
    let timer = 0;
    const fetchAhead = () => {
      if (root.hasAttribute("data-intro") || innerWidth < 768) return;
      mo.disconnect();
      timer = window.setTimeout(() => {
        const go = () => void import("./three/DeskScene");
        if ("requestIdleCallback" in window) idle = requestIdleCallback(go, { timeout: 4000 });
        else go();
      }, 1500);
    };
    const mo = new MutationObserver(fetchAhead);
    mo.observe(root, { attributes: true, attributeFilter: ["data-intro"] });
    fetchAhead();
    return () => {
      off();
      mo.disconnect();
      clearTimeout(timer);
      if (idle) cancelIdleCallback(idle);
    };
  }, []);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const n = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } };
    const weak = !!n.connection?.saveData || (n.deviceMemory ?? 8) <= 4 || (n.hardwareConcurrency ?? 8) <= 4;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- device facts exist only in the browser
    if (weak) setLite(true);
  }, []);

  // The stage's size decides where the monitor's screen lands (the 3D camera uses the same numbers).
  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setSize({ w: e.contentRect.width, h: e.contentRect.height }));
    ro.observe(el);
    return () => ro.disconnect();
  }, [stage, reduce]);

  if (reduce) {
    return (
      <>
        <div className="min-h-[100svh]">{hero}</div>
        <StoryStatic />
      </>
    );
  }

  const r = size ? screenRect(size.w, size.h) : null;
  const webgl = g.supported && !lite;
  return (
    <div ref={wrap} className="relative h-[420vh]">
      <div ref={stage} className="sticky top-0 h-[100svh] overflow-hidden">
        <div aria-hidden="true" className="pattern-grid pattern-fade absolute inset-0" />
        {/* The still: fades out once the live scene has drawn its first frame, or with the hello without it. */}
        <motion.div aria-hidden="true" style={{ opacity: webgl ? 1 : posterO }} className="absolute inset-0 hidden md:block">
          <div className={`hero-poster absolute inset-0 transition-opacity duration-500 ${webgl && ready ? "opacity-0" : ""}`} />
        </motion.div>
        <div aria-hidden="true" className="absolute inset-0">{webgl && g.near && armed ? <DeskScene active={g.active} progress={cam} onReady={() => setReady(true)} /> : null}</div>

        {/* Keeps the hello readable over the desk; leaves with it. */}
        <motion.div aria-hidden="true" style={{ opacity: heroO }} className="pointer-events-none absolute inset-0 hidden bg-[linear-gradient(90deg,var(--color-night)_34%,transparent_60%)] md:block" />
        <motion.div aria-hidden="true" style={{ opacity: heroO }} className="pointer-events-none absolute inset-0 bg-night/95 md:hidden" />
        <motion.div style={{ opacity: heroO, y: heroY, pointerEvents: heroEvents }} className="absolute inset-0 z-10">{hero}</motion.div>

        {/* The story as plain text, always in the HTML: what screen readers and search engines read.
            The animated screen below shows the same words and is hidden from them. */}
        <section id="story" aria-label="Why it's more than buttons and colours" className="sr-only">
          {beats.map((b, i) => (
            <div key={b.n}><h2>{b.title}</h2><p>{b.text}</p><ul>{beatChecks[i].map((t) => <li key={t}>{t}</li>)}</ul></div>
          ))}
        </section>

        {r && (
          <>
            {/* Without WebGL there is no 3D monitor, so draw a simple frame around the screen instead. */}
            {g.checked && !webgl && r.framed && (
              <motion.div aria-hidden="true" style={{ opacity: screenO, left: r.x - 14, top: r.y - 14, width: r.w + 28, height: r.h + 28 }} className="pointer-events-none absolute rounded-[18px] bg-[var(--color-device)]" />
            )}
            <motion.div aria-hidden="true" data-bp="<Story />"
              style={{ opacity: screenO, left: r.x, top: r.y, width: r.w, height: r.h }} className="pointer-events-none absolute z-20 overflow-hidden">
              {r.framed ? (
                <div style={{ width: BASE_W, height: BASE_W / SCREEN_ASPECT, transform: `scale(${r.w / BASE_W})`, transformOrigin: "0 0" }}>
                  <StoryScreen p={story} framed />
                </div>
              ) : (
                <StoryScreen p={story} framed={false} />
              )}
            </motion.div>
          </>
        )}
      </div>
    </div>
  );
}
