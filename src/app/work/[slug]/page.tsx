import type { Metadata } from "next";
import Link from "next/link";
import { ArrowMark } from "@/components/ArrowMark";
import { notFound } from "next/navigation";
import { Nav } from "@/components/Nav";
import { Footer } from "@/components/Footer";
import { Magnetic } from "@/components/Magnetic";
import Image from "next/image";
import { clientNote, companies, getProject, hasCaseStudy, person, projects } from "@/content";
import { JsonLd, ids, shareImage } from "@/lib/jsonld";
import { siteUrl } from "@/lib/site";

/** Only projects whose story is fully written get a page, so no one lands on a half-empty one. */
const written = projects.filter(hasCaseStudy);

export const dynamicParams = false;
export function generateStaticParams() {
  return written.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const p = getProject((await params).slug);
  if (!p) return {};
  const title = `${p.name} · Case study`;
  return {
    title,
    description: p.line,
    alternates: { canonical: `/work/${p.slug}` },
    // Setting openGraph here replaces the root one, so the share image must be named again.
    openGraph: { type: "article", url: `/work/${p.slug}`, title, description: p.line, siteName: "atom.ark · Dhanamoorthi T", images: [{ url: p.art, width: 1600, height: 1000, alt: `${p.name}: case study by Dhanamoorthi T, Senior Frontend Engineer` }] },
    twitter: { card: "summary_large_image", title, description: p.line, images: [{ url: p.art, width: 1600, height: 1000, alt: `${p.name}: case study by Dhanamoorthi T` }] },
  };
}

export default async function CaseStudy({ params }: { params: Promise<{ slug: string }> }) {
  const p = getProject((await params).slug);
  if (!p || !hasCaseStudy(p)) notFound();
  const i = written.findIndex((w) => w.slug === p.slug);
  const next = written[(i + 1) % written.length];
  const story: [string, string][] = [["The challenge", p.challenge!], ["What we built", p.solution!], ["The result", p.outcome!]];

  return (
    <>
      <Nav base="/" />
      <main id="main" className="pt-16">
        <article>
          <header data-bp="<CaseHeader />" className="wrap pb-14 pt-16 md:pt-24">
            <Link href="/#work" className="inline-flex min-h-11 items-center gap-2 text-sm text-dim transition-colors hover:text-ink"><span aria-hidden="true">&larr;</span> All work</Link>
            <p className="mt-8 flex flex-wrap items-center gap-3 text-sm font-medium text-dim"><span className="inline-flex items-center gap-2 font-semibold text-ink"><span aria-hidden="true" className="h-2.5 w-2.5 rounded-[3px] bg-mark" />Case study</span>{p.where}</p>
            <h1 className="enter mt-4 max-w-[14ch] text-[60px] leading-[0.95] md:text-[104px]">{p.name}</h1>
            <p className="enter mt-6 max-w-[50ch] text-lg leading-relaxed text-dim md:text-xl" style={{ animationDelay: "120ms" }}>{p.line}</p>
            {p.url && (
              <a href={p.url} target="_blank" rel="noopener noreferrer" className="enter mt-8 inline-flex min-h-12 items-center gap-2 rounded-full bg-pop px-6 font-semibold text-on-pop transition hover:bg-pop-soft" style={{ animationDelay: "200ms" }}>
                Visit the live site<span className="sr-only"> (opens in a new tab)</span> <span aria-hidden="true">&#8599;</span>
              </a>
            )}
            <dl className="mt-12 grid gap-6 border-t border-rule pt-8 sm:grid-cols-3">
              <div><dt className="label">My role</dt><dd className="mt-1.5">{p.role}</dd></div>
              <div><dt className="label">Stack</dt><dd className="mt-1.5">{p.stack.join(", ")}</dd></div>
              {p.stat && <div><dt className="label">{p.stat.label}</dt><dd className="mt-1 font-heading tracking-[-0.03em] font-semibold text-[40px] leading-[1.1] text-accent">{p.stat.value}</dd></div>}
            </dl>
          </header>

          {/* The project's poster, big (scripts/make-posters.mjs). */}
          <div className="wrap">
            <div className="relative aspect-[16/10] overflow-hidden rounded-[14px] bg-deep md:rounded-[24px]">
              <Image src={p.art} alt={`${p.name}: ${p.line}`} fill priority sizes="(min-width: 1280px) 1200px, 100vw" className="object-cover" />
            </div>
          </div>

          <div data-bp="<CaseStory />" className="wrap section">
            {story.map(([k, v], n) => (
              <section key={k} aria-labelledby={`s-${n}`} className="rise grid gap-4 border-b border-rule py-12 first:pt-0 md:grid-cols-[0.8fr_1.2fr] md:gap-12">
                <h2 id={`s-${n}`} className="text-[40px] leading-tight md:text-[48px]">{k}</h2>
                <p className="max-w-[68ch] text-lg leading-[1.6] text-dim">{v}</p>
              </section>
            ))}
            <section aria-labelledby="s-scope" className="grid gap-4 py-12 md:grid-cols-[0.8fr_1.2fr] md:gap-12">
              <h2 id="s-scope" className="text-[40px] leading-tight md:text-[48px]">In short</h2>
              <ul className="space-y-3">{p.scope.map((s) => <li key={s} className="flex gap-3 text-lg leading-relaxed"><span aria-hidden="true" className="mt-[0.65em] h-1.5 w-1.5 shrink-0 rounded-full bg-mark" />{s}</li>)}</ul>
            </section>
            {p.company !== "own" && (
              <p className="max-w-[80ch] border-t border-rule pt-6 text-[14px] leading-relaxed text-dim">
                <span className="font-semibold text-ink">Built at {companies[p.company].name}, {companies[p.company].for}. </span>{clientNote}{" "}
                <a href={`mailto:${person.email}`} className="underline underline-offset-2 hover:text-ink">{person.email}</a>
              </p>
            )}
          </div>
        </article>

        <nav aria-label="More" className="border-t border-rule bg-deep">
          <div className="wrap grid gap-5 py-16 md:grid-cols-2">
            {next.slug !== p.slug && (
              <Link href={`/work/${next.slug}`} className="group flex min-h-28 flex-col justify-center rounded-[10px] border border-rule bg-panel px-7 transition-colors hover:border-accent">
                <span className="label">Next case study</span>
                <span className="mt-1 flex items-center justify-between font-heading tracking-[-0.03em] font-semibold text-[34px]">{next.name}<span className="text-accent"><ArrowMark dir="right" size={26} /></span></span>
              </Link>
            )}
            <div className="flex min-h-28 flex-col justify-center gap-4 rounded-[10px] border border-rule bg-panel px-7 py-6">
              <p className="text-lg">Facing something similar?</p>
              <div className="flex flex-wrap gap-3"><Magnetic href="/#contact">Get in touch</Magnetic></div>
            </div>
          </div>
        </nav>
      </main>
      <Footer />
      {/* The case study as a piece of work by the person, plus the breadcrumb Google can show under the link. No dates: none are known. */}
      <JsonLd graph={[
        {
          "@type": "CreativeWork",
          "@id": `${siteUrl}/work/${p.slug}#case-study`,
          url: `${siteUrl}/work/${p.slug}`,
          name: `${p.name} · Case study`,
          headline: p.name,
          description: p.line,
          abstract: p.outcome,
          image: shareImage,
          inLanguage: "en",
          keywords: p.stack.join(", "),
          author: { "@id": ids.person },
          creator: { "@id": ids.person },
          isPartOf: { "@id": ids.website },
        },
        {
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: "Home", item: `${siteUrl}/` },
            { "@type": "ListItem", position: 2, name: p.name, item: `${siteUrl}/work/${p.slug}` },
          ],
        },
      ]} />
    </>
  );
}
