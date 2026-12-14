import localFont from "next/font/local";

/**
 * One family for the whole site: Onest, a free (SIL Open Font License) grotesk drawn for easy
 * reading on screens, used for headings and body alike. DM Mono only for measured values.
 * Self-hosted, with a size-adjusted fallback so nothing shifts when the font arrives.
 */
export const body = localFont({
  src: "./fonts/onest.woff2",
  weight: "100 900",
  variable: "--font-body-face",
  display: "swap",
  adjustFontFallback: "Arial",
});

/** The hero headline only: Bricolage Grotesque (SIL Open Font License), a grotesk with some character. */
export const display = localFont({
  src: "./fonts/bricolage-grotesque.woff2",
  weight: "200 800",
  variable: "--font-display-face",
  display: "swap",
  adjustFontFallback: "Arial",
});

export const mono = localFont({
  src: [
    { path: "./fonts/dm-mono-400.woff2", weight: "400" },
    { path: "./fonts/dm-mono-500.woff2", weight: "500" },
  ],
  variable: "--font-mono-face",
  display: "swap",
  preload: false,
});
