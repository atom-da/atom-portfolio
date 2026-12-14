"use client";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState } from "react";

/**
 * A "Let's talk" tab on the right edge (a round button on phones) that jumps to the contact form.
 * It shows once you're past the first screen and steps aside while the contact section is in view.
 */
export function FloatingContact() {
  const [show, setShow] = useState(false);
  useEffect(() => {
    const contact = document.getElementById("contact");
    let away = false, there = false;
    const update = () => setShow(away && !there);
    const onScroll = () => { away = scrollY > innerHeight * 0.9; update(); };
    const io = new IntersectionObserver(([e]) => { there = e.isIntersecting; update(); }, { rootMargin: "0px 0px -30% 0px" });
    if (contact) io.observe(contact);
    addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => { removeEventListener("scroll", onScroll); io.disconnect(); };
  }, []);

  const go = () => {
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    document.getElementById("contact")?.scrollIntoView({ behavior: reduce ? "auto" : "smooth" });
    setTimeout(() => document.querySelector<HTMLElement>("#contact input, #contact textarea, #contact button")?.focus({ preventScroll: true }), reduce ? 0 : 700);
  };

  return (
    <AnimatePresence>
      {show && (
        <motion.div key="fc" className="float-contact-pos fixed z-40"
          initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 40 }} transition={{ type: "spring", stiffness: 380, damping: 32 }}>
          <button type="button" onClick={go} className="float-contact group flex items-center justify-center gap-2 font-semibold">
            <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="shrink-0 transition-transform duration-300 group-hover:-rotate-12">
              <path d="M21 12a8.5 8.5 0 0 1-12.3 7.6L3 21l1.4-5.4A8.5 8.5 0 1 1 21 12Z" />
            </svg>
            <span className="float-contact-label">Let&rsquo;s talk</span>
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
