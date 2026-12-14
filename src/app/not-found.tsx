import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <main id="main" className="wrap flex min-h-[100svh] flex-col justify-center py-24">
      <p className="eyebrow">Page not found (404)</p>
      <h1 className="mt-5 max-w-[14ch] text-[60px] leading-[0.95] md:text-[100px]">This page isn&rsquo;t part of <em>the story.</em></h1>
      <p className="mt-6 max-w-[44ch] text-lg leading-relaxed text-dim">The link may be old, or the address has a typo. The rest of the site is one click away.</p>
      <Link href="/" className="mt-10 inline-flex min-h-12 w-fit items-center rounded-full bg-pop px-6 text-[15px] font-semibold text-on-pop transition hover:bg-pop-soft">Go to the homepage</Link>
    </main>
  );
}
