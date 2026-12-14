import type { Metadata, Viewport } from "next";
import { body, display, mono } from "./fonts";
import "./globals.css";
import { person } from "@/content";
import { themeScript } from "@/lib/theme";
import { share, siteUrl, tagId } from "@/lib/site";
import { JsonLd, personLd, websiteLd } from "@/lib/jsonld";
import { Consent } from "@/components/Consent";

const title = `${person.name} (${person.handle}) · ${person.role}`;
const description =
  "Senior frontend engineer in Chennai with 7+ years of React and Next.js for EU and US clients. Fast, accessible, search-friendly websites. Open to roles and freelance.";

export const metadata: Metadata = {
  title: { default: title, template: `%s · ${person.short}` },
  description,
  metadataBase: new URL(siteUrl),
  authors: [{ name: person.name, url: siteUrl }],
  creator: person.name,
  // Google ignores keywords; Bing and some site tools still read them. Résumé skills only.
  keywords: [
    person.name, "atom.ark", "Senior Frontend Engineer", "Frontend developer Chennai", "React developer", "Next.js developer",
    "Freelance frontend developer", "TypeScript", "Core Web Vitals", "Technical SEO", "Accessibility", "Shopify theme developer",
  ],
  openGraph: { type: "website", url: "/", locale: "en_IN", title, description: "Buttons and colours are the easy part. A website is where your story begins.", siteName: "atom.ark · Dhanamoorthi T",
    images: [{ url: share.light, width: share.width, height: share.height, alt: share.alt }] },
  twitter: { card: "summary_large_image", images: [{ url: share.dark, width: share.width, height: share.height, alt: share.alt }] },
  // Icons live in public/. favicon.ico is listed first for tools that only read one.
  icons: {
    icon: [{ url: "/favicon.ico", sizes: "48x48" }, { url: "/icon.svg", type: "image/svg+xml" }],
    apple: [{ url: "/apple-icon.png", sizes: "180x180" }],
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#FFFFFF" },
    { media: "(prefers-color-scheme: dark)", color: "#0E0B09" },
  ],
  colorScheme: "light dark",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${body.variable} ${display.variable} ${mono.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>
        <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-lg focus:bg-ink focus:px-4 focus:py-3 focus:text-night">Skip to content</a>
        {children}
        <JsonLd graph={[websiteLd, personLd]} />
        {tagId ? <Consent id={tagId} /> : null}
      </body>
    </html>
  );
}
