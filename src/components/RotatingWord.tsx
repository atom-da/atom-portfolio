"use client";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState } from "react";
import { useReducedMotionSafe } from "@/lib/useReducedMotionSafe";

/**
 * The last word of the headline turns through a short list. Every word sits invisibly in the same
 * grid cell, so the line is always as wide as the longest word and nothing around it moves.
 * The highlighter redraws under each new word. Screen readers get the first word only (the visual part is hidden from them).
 */
export function RotatingWord({ words, every = 2600 }: { words: readonly string[]; every?: number }) {
  const reduce = useReducedMotionSafe();
  const [i, setI] = useState(0);
  useEffect(() => {
    if (reduce) return;
    const id = setInterval(() => { if (!document.hidden) setI((n) => (n + 1) % words.length); }, every);
    return () => clearInterval(id);
  }, [reduce, words.length, every]);

  return (
    <span className="inline-grid align-top" aria-hidden="true">
      {words.map((w) => <span key={w} className="invisible col-start-1 row-start-1">{w}</span>)}
      <span className="col-start-1 row-start-1 overflow-hidden">
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.span
            key={words[i]}
            className="underline-draw inline-block"
            initial={{ y: "60%", opacity: 0 }}
            animate={{ y: 0, opacity: 1, transition: { duration: 0.3, ease: [0.16, 1, 0.3, 1] } }}
            exit={{ y: "-60%", opacity: 0, transition: { duration: 0.15, ease: [0.7, 0, 0.84, 0] } }}
          >
            {words[i]}
          </motion.span>
        </AnimatePresence>
      </span>
    </span>
  );
}
