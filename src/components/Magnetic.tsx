import type { ReactNode } from "react";
import { Roll } from "./Roll";

type Props = { href: string; children: ReactNode; variant?: "solid" | "ghost"; className?: string; download?: boolean };

/** The site's button-styled link: solid for the main action, outlined for the second. Presses in 100ms. */
export function Magnetic({ href, children, variant = "solid", className = "", download }: Props) {
  const base = "relative inline-flex min-h-12 items-center justify-center gap-2 rounded-full px-6 text-[15px] font-semibold transition-[color,background-color,border-color,transform] duration-100 ease-out active:scale-[0.98]";
  const look = variant === "solid" ? "bg-pop text-on-pop hover:bg-pop-soft" : "border border-rule text-ink hover:border-accent";
  return <a href={href} download={download} className={`${base} ${look} ${className}`}>{typeof children === "string" ? <Roll text={children} /> : children}</a>;
}
