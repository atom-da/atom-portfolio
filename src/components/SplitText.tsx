"use client";
import { Fragment, useEffect, useRef, type ElementType } from "react";

/**
 * A heading whose letters arrive one after another as it scrolls into view (the krugly-style text
 * reveal). Screen readers and search engines get the plain text once; the letters are decoration,
 * drawn by CSS from data-c, so the heading's words are never in the HTML twice.
 *
 * Reliable by default: the server sends the text fully visible. Only after the page is running does
 * the heading hide its letters (and only if it is still below the fold), then plays them in when
 * it enters the view. No JavaScript, reduced motion, or an old browser: the text simply shows.
 */
export function SplitText({ text, as: Tag = "h2", id, className = "", stagger = 22 }: { text: string; as?: ElementType; id?: string; className?: string; stagger?: number }) {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) return;
    // Already on screen when the page starts: leave it as it is, so nothing blinks.
    if (el.getBoundingClientRect().top < innerHeight) return;
    el.dataset.split = "wait";
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      el.dataset.split = "in";
      io.disconnect();
    }, { rootMargin: "0px 0px -12% 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  let n = 0;
  const words = text.split(" ");
  return (
    <Tag ref={ref} id={id} className={`split ${className}`}>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {words.map((w, wi) => (
          <Fragment key={wi}>
            <span className="split-word">
              {[...w].map((c, ci) => <span key={ci} className="split-char" data-c={c} style={{ transitionDelay: `${n++ * stagger}ms` }} />)}
            </span>
            {wi < words.length - 1 ? " " : null}
          </Fragment>
        ))}
      </span>
    </Tag>
  );
}
