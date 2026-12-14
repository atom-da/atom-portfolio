import { person } from "@/content";
import { FooterMark } from "./FooterMark";
import { CookieLink } from "./Consent";
import { tagId } from "@/lib/site";

const links = [
  { label: "Email", href: `mailto:${person.email}` },
  { label: "LinkedIn", href: person.linkedin },
  { label: "GitHub", href: person.github },
  { label: "Discord", href: person.discord },
  { label: "Resume", href: person.resume },
];

/** A quiet row of links, then the name set large as a sign-off. */
export function Footer() {
  return (
    <footer data-bp="<Footer />" className="pattern-dots overflow-hidden border-t border-rule">
      {/* Above the sign-off: its huge letters overflow upward and would otherwise catch these clicks. */}
      <div className="wrap relative z-10 flex flex-wrap items-center justify-between gap-6 pt-10 text-sm text-dim">
        <p>{person.name}, {person.role.toLowerCase()} in {person.location.split(",")[0]}</p>
        <ul className="flex flex-wrap gap-5">
          {links.map((l) => (
            <li key={l.label}><a href={l.href} className="inline-flex min-h-11 items-center transition-colors duration-150 hover:text-ink" {...(l.href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : l.href.endsWith(".pdf") ? { download: true } : {})}>{l.label}</a></li>
          ))}
          <li><a href="/privacy" className="inline-flex min-h-11 items-center transition-colors duration-150 hover:text-ink">Privacy</a></li>
          {tagId ? <li><CookieLink /></li> : null}
        </ul>
      </div>
      <FooterMark />
    </footer>
  );
}
