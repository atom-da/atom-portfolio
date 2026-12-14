import type { Metadata } from "next";
import Link from "next/link";
import { Nav } from "@/components/Nav";
import { Footer } from "@/components/Footer";
import { person } from "@/content";
import { JsonLd, ids } from "@/lib/jsonld";
import { siteUrl } from "@/lib/site";

/**
 * The privacy notice. Written to cover India's DPDP Act 2023, the EU GDPR, the UK GDPR and PECR, and
 * the common US state laws, for a personal site: what is collected, why, where it goes, for how long,
 * and how to say no or ask for it back. Keep it true: if a setting or service changes, change it here.
 */
const updated = "14 December 2026";
const title = "Privacy notice";
const description = `What ${person.short}'s portfolio collects, why, where it goes, and how to withdraw or ask for your data.`;

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/privacy" },
  robots: { index: true, follow: true },
};

const mail = <a href={`mailto:${person.email}`} className="underline underline-offset-2 hover:text-accent">{person.email}</a>;

const sections: { h: string; body: React.ReactNode }[] = [
  {
    h: "Who is responsible",
    body: <p>This site belongs to {person.name}, an individual based in {person.location}. I decide what happens to any personal data collected here. For anything about your data, write to {mail}. That address is also where to raise a complaint (my grievance contact under India&rsquo;s DPDP Act).</p>,
  },
  {
    h: "What I collect, and why",
    body: (
      <ul>
        <li><strong>If you send the contact form:</strong> your name, email, company (if you give one) and message. I use them only to read and reply to your enquiry. The legal basis is your request to be contacted (and, under the DPDP Act, your consent when you press send).</li>
        <li><strong>If you say yes to analytics:</strong> Google Analytics counts visits through Google Tag Manager: pages viewed, rough location (city level), device and browser, how you arrived, and which links or buttons you used. It sets cookies to recognise a returning browser. The legal basis is your consent, which you can withdraw at any time. If you say no, or don&rsquo;t answer, no Google script runs and no cookie is set.</li>
        <li><strong>Always, by the hosting provider:</strong> standard request logs (IP address, browser, time, page) kept by the host for security and to keep the site running.</li>
      </ul>
    ),
  },
  {
    h: "What I don't do",
    body: <p>No adverts, no advertising cookies, no selling or sharing of data for marketing, no profiling. Google&rsquo;s advertising and personalisation signals are switched off, and Google Signals is not used. Names, emails and messages from the form are never sent to Google Analytics.</p>,
  },
  {
    h: "Cookies and similar storage",
    body: (
      <ul>
        <li><strong>Needed for the site to work (no consent needed):</strong> your light or dark theme, your cookie choice and its date, and an unsent contact-form draft. These stay in your browser and are never sent to me.</li>
        <li><strong>Analytics (only with your yes):</strong> Google Analytics cookies <code>_ga</code> and <code>_ga_*</code>, kept for up to two years unless you withdraw.</li>
        <li>Your choice is remembered for 12 months, then you&rsquo;re asked again. Change it any time with <strong>Cookie settings</strong> at the bottom of every page: withdrawing deletes the Analytics cookies straight away.</li>
      </ul>
    ),
  },
  {
    h: "Who processes the data for me",
    body: (
      <ul>
        <li><strong>Amazon Web Services (AWS Amplify):</strong> hosts the site and serves it through Amazon&rsquo;s network.</li>
        <li><strong>Resend:</strong> delivers contact-form messages to my email inbox.</li>
        <li><strong>Discord:</strong> posts a copy of each contact-form message to my private channel.</li>
        <li><strong>Google (Analytics and Tag Manager):</strong> only if you agreed to analytics.</li>
      </ul>
    ),
  },
  {
    h: "Transfers outside your country",
    body: <p>These providers may store or process data in the United States and other countries, including outside India and the EU or UK. They use their own safeguards for this, such as the EU Standard Contractual Clauses.</p>,
  },
  {
    h: "How long I keep it",
    body: (
      <ul>
        <li><strong>Contact messages:</strong> for as long as we&rsquo;re in touch, then deleted within 24 months of the last message, unless you ask me to delete them sooner.</li>
        <li><strong>Analytics data:</strong> kept by Google for the retention period set in my Analytics account, at most 14 months, then deleted.</li>
      </ul>
    ),
  },
  {
    h: "Your rights",
    body: (
      <>
        <p>Wherever you live, you can ask me to show you the data I hold about you, correct it, delete it, or stop using it, and you can withdraw consent at any time without affecting anything done before. Under the GDPR you can also ask for a copy in a portable form and object to its use. Under the DPDP Act you can nominate someone to act for you.</p>
        <p className="mt-4">Write to {mail}. I&rsquo;ll reply within 30 days. If you&rsquo;re not satisfied, you can complain to your data protection authority: the Data Protection Board of India, the authority in your EU country, or the UK Information Commissioner&rsquo;s Office.</p>
      </>
    ),
  },
  {
    h: "Children",
    body: <p>This site is meant for employers and clients, not for children. Please don&rsquo;t send the contact form if you are under 18.</p>,
  },
  {
    h: "Changes",
    body: <p>If this notice changes in a way that matters, the date below changes and you&rsquo;ll be asked about analytics again.</p>,
  },
];

export default function Privacy() {
  return (
    <>
      <Nav base="/" />
      <main id="main" className="pt-16">
        <header className="wrap pb-10 pt-16 md:pt-24">
          <Link href="/" className="inline-flex min-h-11 items-center gap-2 text-sm text-dim transition-colors hover:text-ink"><span aria-hidden="true">&larr;</span> Home</Link>
          <h1 className="enter mt-8 font-display text-[56px] font-semibold leading-[0.95] tracking-[-0.05em] md:text-[96px]">{title}</h1>
          <p className="enter mt-6 max-w-[60ch] text-lg leading-relaxed text-dim" style={{ animationDelay: "120ms" }}>
            In short: the contact form is used only to reply to you, analytics runs only if you say yes, and nothing is used for adverts.
          </p>
          <p className="mt-4 text-sm text-dim">Last updated {updated}</p>
        </header>
        <div className="wrap pb-28">
          <div className="max-w-[70ch] divide-y divide-rule border-y border-rule">
            {sections.map((s) => (
              <section key={s.h} className="py-8 text-[16.5px] leading-[1.7] text-dim [&_li]:mt-3 [&_li]:pl-1 [&_strong]:text-ink [&_ul]:list-disc [&_ul]:pl-5">
                <h2 className="mb-3 font-heading text-[24px] font-semibold tracking-[-0.02em] text-ink md:text-[28px]">{s.h}</h2>
                {s.body}
              </section>
            ))}
          </div>
        </div>
      </main>
      <Footer />
      <JsonLd graph={[
        {
          "@type": "WebPage",
          "@id": `${siteUrl}/privacy#page`,
          url: `${siteUrl}/privacy`,
          name: title,
          description,
          inLanguage: "en",
          isPartOf: { "@id": ids.website },
          about: { "@id": ids.person },
        },
      ]} />
    </>
  );
}
