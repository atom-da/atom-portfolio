import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Nav } from "@/components/Nav";
import { Footer } from "@/components/Footer";
import { Magnetic } from "@/components/Magnetic";
import { getNote, notes } from "@/notes";
import { person } from "@/content";
import { JsonLd, ids } from "@/lib/jsonld";
import { siteUrl } from "@/lib/site";

export const dynamicParams = false;
export function generateStaticParams() {
  return notes.map((n) => ({ slug: n.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const n = getNote((await params).slug);
  if (!n) return {};
  return {
    title: n.title,
    description: n.description,
    authors: [{ name: person.name, url: siteUrl }],
    keywords: n.tags,
    alternates: { canonical: `/notes/${n.slug}` },
    openGraph: { type: "article", url: `/notes/${n.slug}`, title: n.title, description: n.description, siteName: "atom.ark · Dhanamoorthi T", publishedTime: n.published, modifiedTime: n.updated, authors: [person.name], tags: n.tags, images: [{ url: n.cover, width: 1600, height: 1000, alt: n.coverAlt }] },
    twitter: { card: "summary_large_image", title: n.title, description: n.description, images: [{ url: n.cover, width: 1600, height: 1000, alt: n.coverAlt }] },
  };
}

const date = (iso: string) => new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
const id = (h: string) => h.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

/**
 * One note. The outline follows its own advice: one H1 (the title), an H2 per part, real lists, a
 * table of contents of in-page links, the author and dates, and Article structured data.
 */
export default async function NotePage({ params }: { params: Promise<{ slug: string }> }) {
  const n = getNote((await params).slug);
  if (!n) notFound();
  const i = notes.findIndex((x) => x.slug === n.slug);
  const next = notes[(i + 1) % notes.length];

  return (
    <>
      <Nav base="/" />
      <main id="main" className="pt-16">
        <article>
          <header className="wrap pb-12 pt-16 md:pt-24">
            <Link href="/notes" className="inline-flex min-h-11 items-center gap-2 text-sm text-dim transition-colors hover:text-ink"><span aria-hidden="true">&larr;</span> All notes</Link>
            <p className="mt-8 flex flex-wrap gap-2">{n.tags.map((t) => <span key={t} className="chip rounded-full border border-rule px-3 py-1 text-[13px] text-dim">{t}</span>)}</p>
            <h1 className="enter mt-6 max-w-[20ch] font-display text-[44px] font-semibold leading-[1] tracking-[-0.045em] md:text-[76px]">{n.title}</h1>
            <p className="enter mt-6 max-w-[60ch] text-lg leading-relaxed text-dim md:text-xl" style={{ animationDelay: "120ms" }}>{n.intro}</p>
            <p className="mt-8 flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-rule pt-6 text-sm text-dim">
              <span className="font-semibold text-ink">By <Link href="/" rel="author" className="underline decoration-rule underline-offset-4 hover:decoration-accent">{person.name}</Link></span>
              <span aria-hidden="true">·</span><span>{person.role}</span>
              <span aria-hidden="true">·</span><time dateTime={n.updated}>{n.updated === n.published ? "Published" : "Updated"} {date(n.updated)}</time>
              <span aria-hidden="true">·</span><span>{n.minutes} min read</span>
            </p>
            <figure className="enter mt-10 overflow-hidden rounded-[22px] border border-rule" style={{ animationDelay: "200ms" }}>
              <Image src={n.cover} alt={n.coverAlt} width={1600} height={1000} priority sizes="(min-width: 1280px) 1200px, 100vw" className="h-auto w-full" />
            </figure>
          </header>

          <div className="wrap grid gap-12 pb-24 lg:grid-cols-[15rem_minmax(0,1fr)] lg:gap-16">
            <nav aria-label="In this note" className="lg:sticky lg:top-28 lg:self-start">
              <p className="label">In this note</p>
              <ol className="mt-3 space-y-2 border-l border-rule pl-4 text-[14px]">
                {n.blocks.map((b) => <li key={b.h}><a href={`#${id(b.h)}`} className="text-dim transition-colors hover:text-ink">{b.h}</a></li>)}
              </ol>
            </nav>
            <div className="max-w-[68ch]">
              {n.blocks.map((b) => (
                <section key={b.h} aria-labelledby={id(b.h)} className="border-b border-rule py-10 first:pt-0">
                  <h2 id={id(b.h)} className="font-display text-[30px] font-semibold leading-[1.1] tracking-[-0.035em] md:text-[38px]">{b.h}</h2>
                  {b.p?.map((p) => <p key={p.slice(0, 32)} className="mt-5 text-[17px] leading-[1.7] text-dim">{p}</p>)}
                  {b.list && (
                    <ul className="mt-5 space-y-3">
                      {b.list.map((l) => <li key={l.slice(0, 32)} className="flex gap-3 text-[17px] leading-[1.65] text-dim"><span aria-hidden="true" className="mt-[0.65em] h-1.5 w-1.5 shrink-0 rounded-full bg-pop" />{l}</li>)}
                    </ul>
                  )}
                </section>
              ))}
            </div>
          </div>
        </article>

        <nav aria-label="More" className="border-t border-rule bg-deep">
          <div className="wrap grid gap-5 py-16 md:grid-cols-2">
            {next.slug !== n.slug && (
              <Link href={`/notes/${next.slug}`} data-cursor="Read" className="group flex min-h-28 flex-col justify-center rounded-[16px] border border-rule bg-panel px-7 py-6 transition-colors hover:border-accent">
                <span className="label">Next note</span>
                <span className="mt-1 font-display text-[26px] font-semibold leading-[1.1] tracking-[-0.03em] transition-colors group-hover:text-accent">{next.title}</span>
              </Link>
            )}
            <div className="flex min-h-28 flex-col justify-center gap-4 rounded-[16px] border border-rule bg-panel px-7 py-6">
              <p className="text-lg">Want a site built this way, or yours checked?</p>
              <div className="flex flex-wrap gap-3"><Magnetic href="/#contact">Get in touch</Magnetic></div>
            </div>
          </div>
        </nav>
      </main>
      <Footer />
      <JsonLd graph={[
        {
          "@type": "Article",
          "@id": `${siteUrl}/notes/${n.slug}#article`,
          url: `${siteUrl}/notes/${n.slug}`,
          mainEntityOfPage: `${siteUrl}/notes/${n.slug}`,
          headline: n.title,
          description: n.description,
          image: `${siteUrl}${n.cover}`,
          datePublished: n.published,
          dateModified: n.updated,
          inLanguage: "en",
          keywords: n.tags.join(", "),
          wordCount: [n.intro, ...n.blocks.flatMap((b) => [b.h, ...(b.p ?? []), ...(b.list ?? [])])].join(" ").split(/\s+/).length,
          author: { "@id": ids.person },
          publisher: { "@id": ids.person },
          isPartOf: { "@id": `${siteUrl}/notes#blog` },
        },
        {
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: "Home", item: `${siteUrl}/` },
            { "@type": "ListItem", position: 2, name: "Notes", item: `${siteUrl}/notes` },
            { "@type": "ListItem", position: 3, name: n.title, item: `${siteUrl}/notes/${n.slug}` },
          ],
        },
      ]} />
    </>
  );
}
