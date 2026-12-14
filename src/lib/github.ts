/**
 * Public repos from GitHub, read on the server and cached for an hour, so a visit never waits on
 * GitHub and the hourly rate limit is never reached. Without a token GitHub allows 60 calls an hour;
 * set GITHUB_TOKEN (read-only, public repos) for more. If GitHub can't be reached, this returns null
 * and the section shows only what's written in content.ts: never placeholder numbers.
 */

export type Repo = {
  name: string;
  fullName: string;
  description: string | null;
  url: string;
  homepage: string | null;
  language: string | null;
  stars: number;
  /** Month and year of the last push, e.g. "Dec 2026". Formatted here so server and browser agree. */
  updated: string;
  pushedAt: string;
};

type ApiRepo = {
  name: string;
  full_name: string;
  description: string | null;
  html_url: string;
  homepage: string | null;
  language: string | null;
  stargazers_count: number;
  pushed_at: string;
  fork: boolean;
  archived: boolean;
  private: boolean;
};

const month = new Intl.DateTimeFormat("en-GB", { month: "short", year: "numeric", timeZone: "UTC" });

export async function getPublicRepos(user: string): Promise<Repo[] | null> {
  const headers: HeadersInit = { Accept: "application/vnd.github+json", "X-GitHub-Api-Version": "2022-11-28" };
  if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  try {
    const res = await fetch(`https://api.github.com/users/${encodeURIComponent(user)}/repos?per_page=100&sort=pushed`, {
      headers,
      next: { revalidate: 3600 },
      signal: AbortSignal.timeout(5000),
    });
    if (!res.ok) return null;
    const data = (await res.json()) as ApiRepo[];
    return data
      .filter((r) => !r.fork && !r.archived && !r.private)
      .map((r) => ({
        name: r.name,
        fullName: r.full_name,
        description: r.description,
        url: r.html_url,
        homepage: r.homepage || null,
        language: r.language,
        stars: r.stargazers_count,
        updated: month.format(new Date(r.pushed_at)),
        pushedAt: r.pushed_at,
      }));
  } catch {
    return null;
  }
}
