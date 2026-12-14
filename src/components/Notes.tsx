import Link from "next/link";
import { faqs, notes } from "@/notes";
import { JsonLd } from "@/lib/jsonld";
import { siteUrl } from "@/lib/site";
import { SplitText } from "./SplitText";
import { Roll } from "./Roll";
import { NoteCards } from "./NoteCards";

/**
 * Notes and questions: short articles on building sites that get found (each with its own page),
 * then the questions clients ask, as an accordion. The answers are also FAQPage structured data.
 */
export function Notes() {
  return (
    <section id="notes" aria-labelledby="notes-h" data-bp="<Notes />" className="section border-t border-rule">
      <div className="wrap">
        <div className="grid items-end gap-6 md:grid-cols-[1.3fr_1fr]">
          <div>
            <p className="label">Notes</p>
            <SplitText id="notes-h" text="Websites that get found, not just built" className="h-section mt-4 max-w-[16ch]" />
          </div>
          <div className="md:justify-self-end">
            <p className="lede">What I&rsquo;ve learned building sites that bring leads: how search works now, what to do after launch, and how to build for search engines and AI tools.</p>
            <Link href="/notes" className="mt-5 inline-flex min-h-11 items-center gap-2 rounded-full border border-rule px-5 text-[15px] font-semibold transition-colors hover:border-accent"><Roll text="All notes" /></Link>
          </div>
        </div>

        <div className="rise mt-14"><NoteCards notes={notes} /></div>

        <div className="mt-24 grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
          <div className="lg:sticky lg:top-28 lg:self-start">
            <h3 className="font-display text-[clamp(34px,4.4vw,56px)] font-semibold leading-[1] tracking-[-0.045em]">Questions people ask</h3>
            <p className="mt-4 max-w-[36ch] leading-relaxed text-dim">Short, honest answers. If yours isn&rsquo;t here, ask me directly.</p>
          </div>
          <div className="border-t border-rule">
            {faqs.map(([q, a]) => (
              <details key={q} className="faq group border-b border-rule">
                <summary className="flex min-h-16 cursor-pointer list-none items-center justify-between gap-6 py-5 text-[18px] font-semibold tracking-[-0.01em]">
                  {q}
                  <span aria-hidden="true" className="faq-icon relative grid h-9 w-9 shrink-0 place-items-center rounded-full border border-rule transition-colors group-open:border-pop group-open:bg-pop group-open:text-on-pop">
                    <span className="absolute h-[1.5px] w-3.5 bg-current" /><span className="faq-v absolute h-3.5 w-[1.5px] bg-current transition-transform duration-300" />
                  </span>
                </summary>
                <p className="max-w-[62ch] pb-6 leading-relaxed text-dim">{a}</p>
              </details>
            ))}
          </div>
        </div>
      </div>
      <JsonLd graph={[{
        "@type": "FAQPage",
        "@id": `${siteUrl}/#faq`,
        mainEntity: faqs.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })),
      }]} />
    </section>
  );
}
