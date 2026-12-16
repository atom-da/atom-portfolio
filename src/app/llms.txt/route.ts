import { education, hasCaseStudy, ownProjects, person, principles, projects, receipts, roles, toolkit } from "@/content";
import { siteUrl } from "@/lib/site";
import { faqs, notes } from "@/notes";

export const dynamic = "force-static";

/** A plain-text summary of the site for AI assistants and search tools (llmstxt.org). */
export function GET() {
  const lines = [
    `# ${person.name} (${person.handle})`,
    "",
    `> ${person.role}, ${person.location}. ${person.availability}. Usually online ${person.hours.from}:00–${person.hours.to}:00 ${person.hours.label} (UTC${person.hours.offset}). Builds fast, accessible, search-friendly websites, from brief to launch alone or as part of a cross-functional team. Looking for: ${person.next}`,
    "",
    "## Results",
    ...receipts.map((r) => `- ${r.display}, ${r.title.toLowerCase()}: ${r.text}`),
    "",
    "## Experience",
    ...roles.map((r) => `- ${r.title}, ${r.company} (${r.when}, ${r.where}): ${r.points.join(" ")}`),
    `- Education: ${education}`,
    "",
    "## Projects",
    ...projects.map((p) => `- ${hasCaseStudy(p) ? `[${p.name}](${siteUrl}/work/${p.slug})` : p.name} (${p.where}): ${p.line} Role: ${p.role}.`),
    "",
    "## Own projects",
    ...ownProjects.map((p) => `- ${p.name} (${p.status}): ${p.text}${p.url ? ` Site: [${p.url.replace(/^https?:\/\/(www\.)?/, "")}](${p.url})` : ""}${p.repo ? ` Code: [${p.repo}](https://github.com/${p.repo})` : ""}`),
    "",
    "## Notes (articles)",
    ...notes.map((n) => `- [${n.title}](${siteUrl}/notes/${n.slug}): ${n.description}`),
    "",
    "## FAQ",
    ...faqs.map(([q, a]) => `- ${q} ${a}`),
    "",
    "## How I work",
    ...principles.map((p) => `- ${p.title} ${p.text}`),
    "",
    "## Toolkit",
    ...toolkit.map(([k, v]) => `- ${k}: ${v}`),
    "",
    "## Contact",
    `- [Email](mailto:${person.email}): ${person.email}`,
    `- [LinkedIn](${person.linkedin})`,
    `- [GitHub](${person.github})`,
    `- [Discord server](${person.discord})`,
    `- [Resume (PDF)](${siteUrl}${person.resume})`,
    `- [Website](${siteUrl}/)`,
  ];
  return new Response(lines.join("\n"), { headers: { "content-type": "text/plain; charset=utf-8" } });
}
