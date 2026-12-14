"use client";
import { useRef } from "react";

/**
 * The sign-off name, centred. A copy of it sits on top, filled with a warm light that is only
 * visible inside the letters and follows the mouse, so the name glows where you point at it.
 * Decorative, so it's hidden from screen readers. Touch screens see the plain name.
 */
export function FooterMark() {
  const box = useRef<HTMLDivElement>(null);
  const move = (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    const el = box.current!, b = el.getBoundingClientRect();
    el.style.setProperty("--mx", `${e.clientX - b.left}px`);
    el.style.setProperty("--my", `${e.clientY - b.top}px`);
  };
  const word = <>atom<span className="text-mark">.</span>ark</>;

  return (
    <div aria-hidden="true" className="wrap flex justify-center pb-4 pt-6">
      <div ref={box} onPointerMove={move} className="footer-mark mark-box relative select-none font-heading text-[min(20.5vw,318px)] font-semibold leading-[0.8] tracking-[-0.07em]">
        <p className="mark-base">{word}</p>
        <p className="mark-glow pointer-events-none absolute inset-0">{word}</p>
      </div>
    </div>
  );
}
