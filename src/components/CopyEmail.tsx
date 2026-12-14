"use client";
import { useEffect, useState } from "react";
import { person } from "@/content";

/** The address in a small command-style chip, with one button that copies it. */
export function CopyEmail({ className = "" }: { className?: string }) {
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    if (!copied) return;
    const id = setTimeout(() => setCopied(false), 2000);
    return () => clearTimeout(id);
  }, [copied]);

  return (
    <div data-cursor-group className={`email-chip inline-flex min-h-12 items-center gap-1 rounded-full border border-rule bg-panel py-1 pl-4 pr-1 ${className}`}>
      <span aria-hidden="true" className="font-mono text-[13px] text-dim">$</span>
      <a href={`mailto:${person.email}`} className="truncate px-1 font-mono text-[13.5px] text-ink">{person.email}</a>
      <button
        type="button"
        onClick={async () => {
          try { await navigator.clipboard.writeText(person.email); setCopied(true); }
          catch { window.location.href = `mailto:${person.email}`; }
        }}
        className="ml-1 inline-flex min-h-10 min-w-[5.5rem] shrink-0 items-center justify-center whitespace-nowrap rounded-full bg-ink px-4 text-[13px] font-semibold text-night transition-[background-color,transform] duration-100 hover:bg-accent-soft active:scale-[0.98]"
      >
        <span aria-live="polite">{copied ? "Copied" : "Copy email"}</span>
      </button>
    </div>
  );
}
