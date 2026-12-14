import type { MetadataRoute } from "next";
import { hasCaseStudy, projects } from "@/content";
import { siteUrl as base } from "@/lib/site";
import { notes } from "@/notes";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: `${base}/`, changeFrequency: "monthly", priority: 1 },
    { url: `${base}/notes`, changeFrequency: "monthly", priority: 0.8 },
    ...notes.map((n) => ({ url: `${base}/notes/${n.slug}`, lastModified: n.updated, changeFrequency: "yearly" as const, priority: 0.7 })),
    ...projects.filter(hasCaseStudy).map((p) => ({ url: `${base}/work/${p.slug}`, changeFrequency: "yearly" as const, priority: 0.7 })),
    { url: `${base}/privacy`, changeFrequency: "yearly", priority: 0.3 },
  ];
}
