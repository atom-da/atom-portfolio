import type { MetadataRoute } from "next";
import { person } from "@/content";

/** Name, colours and icons used when the site is saved to a phone's home screen. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: `${person.name} · ${person.role}`,
    short_name: "atom.ark",
    description: `${person.role} in ${person.location}. React and Next.js, for full-time roles and freelance projects.`,
    start_url: "/",
    display: "browser",
    background_color: "#0E0B09",
    theme_color: "#0E0B09",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
