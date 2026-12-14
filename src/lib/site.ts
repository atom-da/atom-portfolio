/**
 * The live address, used for link previews, canonical URLs, the sitemap and robots.txt.
 * NEXT_PUBLIC_SITE_URL overrides it (e.g. for a preview deploy); without it, the real domain is used,
 * so share thumbnails never point at localhost.
 */
export const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || "https://www.dhanamoorthi.com").replace(/\/$/, "");

/**
 * Link-preview images, kept in public/og so they are easy to find and replace. Both are drawn by
 * scripts/make-share-images.mjs. Most apps (LinkedIn, WhatsApp, Slack, Facebook) show the Open Graph
 * image; X shows the Twitter one. Swap `light` and `dark` here to change which goes where.
 */
export const share = {
  light: "/og/share-light.png",
  dark: "/og/share-dark.png",
  width: 1200,
  height: 630,
  alt: "atom.ark: Dhanamoorthi T, Senior Frontend Engineer in Chennai. It's where your story begins. 7+ years of React and Next.js, for full-time roles and freelance projects.",
} as const;

/** The analytics ID, if one is set (see .env.example). Empty means no analytics, no cookies, no banner. */
export const tagId = process.env.NEXT_PUBLIC_GTM_ID || process.env.NEXT_PUBLIC_GA_ID || "";
