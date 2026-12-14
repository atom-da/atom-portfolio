import { ownProjects, person } from "@/content";
import { Sticker } from "./Sticker";
import { getPublicRepos } from "@/lib/github";
import { ProjectExplorer } from "./projects/ProjectExplorer";
import { SplitText } from "./SplitText";

/**
 * Own projects: my own work, outside client work. The projects come from content.ts; anything that
 * is public on GitHub is read live (server-side, cached for an hour). With no public repos, or if
 * GitHub can't be reached, the section shows only what's written in content.ts.
 */
export async function OwnProjects() {
  const repos = (await getPublicRepos(person.githubUser)) ?? [];
  const linked = new Set(ownProjects.flatMap((p) => (p.repo ? [p.repo.toLowerCase()] : [])));
  const live = Object.fromEntries(repos.filter((r) => linked.has(r.fullName.toLowerCase())).map((r) => [r.fullName.toLowerCase(), r]));
  const others = repos.filter((r) => !linked.has(r.fullName.toLowerCase())).slice(0, 6);

  return (
    <section id="projects" aria-labelledby="projects-h" data-bp="<OwnProjects />" className="section border-t border-rule">
      <div className="wrap">
        <div className="grid items-end gap-6 md:grid-cols-[1.2fr_1fr]">
          <SplitText id="projects-h" text="Own projects" className="h-section max-w-[14ch]" />
          <div className="md:justify-self-end">
            <p className="lede">What I build for myself, outside client work. Familia Studio is live. Comparely and Rolewatch are next, and each repo goes public once its first version works.</p>
            <a href={person.github} target="_blank" rel="noopener noreferrer" className="mt-5 inline-flex min-h-11 items-center gap-2 rounded-full border border-rule px-5 text-[15px] font-semibold transition-colors duration-150 hover:border-accent">
              <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M12 .5a11.5 11.5 0 0 0-3.64 22.41c.58.1.79-.25.79-.56v-2c-3.2.7-3.88-1.37-3.88-1.37-.52-1.33-1.28-1.69-1.28-1.69-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.28 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.77 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.83 1.19 3.09 0 4.42-2.7 5.39-5.26 5.68.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.5 11.5 0 0 0 12 .5Z" /></svg>
              GitHub profile<span className="sr-only"> (opens in a new tab)</span>
            </a>
            <div className="mt-6"><Sticker href={ownProjects[0].url} tilt={-2.5}>{ownProjects[0].name} is mine, and it&rsquo;s live &#8599;</Sticker></div>
          </div>
        </div>

        <ProjectExplorer projects={ownProjects} live={live} user={person.githubUser} />

        {others.length > 0 && (
          <div className="mt-16">
            <h3 className="text-[18px] font-semibold">Public on GitHub</h3>
            <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {others.map((r) => (
                <li key={r.fullName} className="rise">
                  <a href={r.url} target="_blank" rel="noopener noreferrer" className="group flex h-full flex-col rounded-lg border border-rule bg-panel p-5 transition-colors duration-150 hover:border-accent/60">
                    <span className="flex items-center justify-between gap-3">
                      <span className="truncate font-mono text-[15px] font-medium">{r.name}</span>
                      <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="shrink-0 text-dim transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-accent"><path d="M7 17 17 7M8 7h9v9" /></svg>
                    </span>
                    {r.description && <span className="mt-2 text-[15px] leading-relaxed text-dim">{r.description}</span>}
                    <span className="mt-auto flex flex-wrap items-center gap-x-4 gap-y-1 pt-4 text-[13px] text-dim">
                      {r.language && <span className="inline-flex items-center gap-1.5"><span aria-hidden="true" className="h-2 w-2 rounded-full bg-pop" />{r.language}</span>}
                      {r.stars > 0 && <span>{r.stars} {r.stars === 1 ? "star" : "stars"}</span>}
                      <span>Updated {r.updated}</span>
                    </span>
                    <span className="sr-only"> (opens on GitHub in a new tab)</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </section>
  );
}
