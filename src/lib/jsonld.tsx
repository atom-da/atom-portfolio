import { person } from "@/content";
import { share, siteUrl } from "./site";

/**
 * Structured data (schema.org JSON-LD) for search engines and AI tools. Résumé facts only.
 * Each block points to the others by @id, so Google reads them as one connected picture:
 * the website, the person behind it, and the pages about their work.
 */
export const ids = {
  person: `${siteUrl}/#person`,
  website: `${siteUrl}/#website`,
};

export const shareImage = `${siteUrl}${share.light}`;

export const personLd = {
  "@type": "Person",
  "@id": ids.person,
  name: person.name,
  alternateName: [person.handle, person.short],
  jobTitle: person.role,
  description: `${person.role} in ${person.location}. 7+ years of React and Next.js websites and portals for EU and US clients in legal, data recovery and e-commerce. Open to full-time roles and freelance projects.`,
  email: `mailto:${person.email}`,
  url: `${siteUrl}/`,
  image: shareImage,
  address: { "@type": "PostalAddress", addressLocality: "Chennai", addressRegion: "Tamil Nadu", addressCountry: "IN" },
  alumniOf: { "@type": "CollegeOrUniversity", name: "NPR Arts and Science College, Madurai Kamaraj University" },
  knowsAbout: ["React", "Next.js", "JavaScript", "TypeScript", "HTML5", "CSS3", "SCSS", "Semantic HTML", "Accessibility", "Core Web Vitals", "Technical SEO", "Structured data", "Google Tag Manager", "GA4", "Shopify (Liquid)", "Magento"],
  sameAs: [person.linkedin, person.github, person.discord],
};

export const websiteLd = {
  "@type": "WebSite",
  "@id": ids.website,
  url: `${siteUrl}/`,
  name: "atom.ark · Dhanamoorthi T",
  alternateName: "atom.ark",
  inLanguage: "en",
  author: { "@id": ids.person },
  publisher: { "@id": ids.person },
};

/** Writes the blocks as one @graph. Escapes "<" so the JSON can never close the script tag early. */
export function JsonLd({ graph }: { graph: object[] }) {
  const json = JSON.stringify({ "@context": "https://schema.org", "@graph": graph }).replace(/</g, "\\u003c");
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />;
}
