import type { Metadata } from "next";
import Link from "next/link";
import { Nav } from "@/components/Nav";
import { Footer } from "@/components/Footer";
import { NoteCards } from "@/components/NoteCards";
import { notes } from "@/notes";
import { person } from "@/content";
import { JsonLd, ids } from "@/lib/jsonld";
import { share, siteUrl } from "@/lib/site";

const title = "Notes on building websites that get found";
const description = "Short articles by Dhanamoorthi T on SEO, performance, Search Console, structured data and making websites readable for search engines and AI tools.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/notes" },
  openGraph: { type: "website", url: "/notes", title, description, siteName: "atom.ark · Dhanamoorthi T", images: [{ url: share.light, width: share.width, height: share.height, alt: title }] },
};

export default function NotesIndex() {
  return (
    <>
      <Nav base="/" />
      <main id="main" className="pt-16">
        <header className="wrap pb-12 pt-16 md:pt-24">
          <Link href="/#notes" className="inline-flex min-h-11 items-center gap-2 text-sm text-dim transition-colors hover:text-ink"><span aria-hidden="true">&larr;</span> Home</Link>
          <p className="label mt-8">Notes · by {person.name}</p>
          <h1 className="enter mt-4 max-w-[16ch] font-display text-[56px] font-semibold leading-[0.95] tracking-[-0.05em] md:text-[96px]">{title}</h1>
          <p className="enter mt-6 max-w-[56ch] text-lg leading-relaxed text-dim" style={{ animationDelay: "120ms" }}>{description}</p>
        </header>
        <div className="wrap pb-28">
          <NoteCards notes={notes} heading="h2" />
        </div>
      </main>
      <Footer />
      <JsonLd graph={[
        {
          "@type": "Blog",
          "@id": `${siteUrl}/notes#blog`,
          url: `${siteUrl}/notes`,
          name: title,
          description,
          inLanguage: "en",
          author: { "@id": ids.person },
          publisher: { "@id": ids.person },
          isPartOf: { "@id": ids.website },
          blogPost: notes.map((n) => ({ "@id": `${siteUrl}/notes/${n.slug}#article` })),
        },
        {
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: "Home", item: `${siteUrl}/` },
            { "@type": "ListItem", position: 2, name: "Notes", item: `${siteUrl}/notes` },
          ],
        },
      ]} />
    </>
  );
}
