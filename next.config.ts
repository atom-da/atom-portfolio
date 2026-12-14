import type { NextConfig } from "next";

/** Sent with every response. No Content-Security-Policy yet: the intro and theme scripts are inline. */
const securityHeaders = [
  // Browsers that have visited once use HTTPS from then on, for two years.
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
  // Files are treated as the type the server says they are.
  { key: "X-Content-Type-Options", value: "nosniff" },
  // Other sites can't show this one inside a frame.
  { key: "X-Frame-Options", value: "DENY" },
  // Other sites learn only this site's address from a link, never the full page URL.
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  // The site uses none of these device features.
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), browsing-topics=()" },
];

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  images: { formats: ["image/avif", "image/webp"] },
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
};

export default nextConfig;
