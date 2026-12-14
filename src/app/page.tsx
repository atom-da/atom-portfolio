import type { Metadata } from "next";
import { Intro } from "@/components/Intro";
import { Nav } from "@/components/Nav";
import { Hero, HeroDoors } from "@/components/Hero";
import { Opening } from "@/components/Opening";
import { Skills } from "@/components/Skills";
import { Work } from "@/components/Work";
import { Checks, Proof } from "@/components/Proof";
import { ClientWall } from "@/components/ClientWall";
import { Capabilities } from "@/components/Capabilities";
import { OwnProjects } from "@/components/OwnProjects";
import { Journey } from "@/components/Journey";
import { Contact } from "@/components/Contact";
import { Notes } from "@/components/Notes";
import { Footer } from "@/components/Footer";
import { SectionPill } from "@/components/SectionPill";
import { FloatingContact } from "@/components/FloatingContact";
import { JsonLd, ids, shareImage } from "@/lib/jsonld";
import { siteUrl } from "@/lib/site";

export const metadata: Metadata = { alternates: { canonical: "/" } };

/**
 * The order a visitor asks in: the idea (on the desk's screen) → the work → the results and who they
 * were for → skills and what I do → own projects → experience → your turn.
 */
export default function Home() {
  return (
    <>
      <Intro />
      <Nav />
      <main id="main" tabIndex={-1} className="outline-none">
        <Opening hero={<Hero />} />
        {/* The sheet: the work slides up over the end of the desk scene (globals.css, .sheet). */}
        <div className="sheet">
          <HeroDoors />
          <Work />
        </div>
        <Proof />
        <ClientWall />
        <Skills />
        <Capabilities />
        <Checks />
        <OwnProjects />
        <Journey />
        <Notes />
        <Contact />
      </main>
      <Footer />
      <SectionPill />
      <FloatingContact />
      {/* The home page is a profile page about one person (Google's ProfilePage structured data). */}
      <JsonLd graph={[{ "@type": "ProfilePage", "@id": `${siteUrl}/#profile`, url: `${siteUrl}/`, name: "Dhanamoorthi T · Senior Frontend Engineer", isPartOf: { "@id": ids.website }, mainEntity: { "@id": ids.person }, primaryImageOfPage: shareImage, inLanguage: "en" }]} />
    </>
  );
}
