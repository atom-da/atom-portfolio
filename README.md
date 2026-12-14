<div align="center">

# atom.ark

**The portfolio of Dhanamoorthi T, Senior Frontend Engineer.**

One long home page, case studies, short articles and a contact form,<br>
with a few small 3D scenes that load only when a visitor reaches them.

[**Live site**](https://www.dhanamoorthi.com) · [**Résumé (PDF)**](public/resume/Dhanamoorthi_T_Resume.pdf) · [**LinkedIn**](https://www.linkedin.com/in/dhanamoorthi)

[![CI](https://github.com/atom-da/atom-portfolio/actions/workflows/ci.yml/badge.svg)](https://github.com/atom-da/atom-portfolio/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
![Next.js 16](https://img.shields.io/badge/Next.js-16-black?logo=nextdotjs)
![React 19](https://img.shields.io/badge/React-19-149eca?logo=react&logoColor=white)
![TypeScript strict](https://img.shields.io/badge/TypeScript-strict-3178c6?logo=typescript&logoColor=white)
![Tailwind CSS 4](https://img.shields.io/badge/Tailwind_CSS-4-06b6d4?logo=tailwindcss&logoColor=white)

</div>

![The home page in the dark theme: the greeting "Hi, I'm Dhanamoorthi, senior frontend engineer.", the headline "It's where your story begins." and a 3D desk with a monitor](docs/screenshot.png)

| | Performance | Accessibility | Best Practices | SEO |
|---|:---:|:---:|:---:|:---:|
| **Phone** | 96 | 100 | 100 | 100 |
| **Desktop** | 98 | 100 | 100 | 100 |

<sub>Lighthouse on the live site, 14 December 2026. Details under [Measured](#measured).</sub>

**Contents:** [For hiring teams](#for-hiring-teams) · [For engineers](#for-engineers) · [Measured](#measured) · [Run it](#run-it) · [Project structure](#project-structure) · [Editing content](#editing-content) · [Environment variables](#environment-variables) · [Deploy](#deploy) · [Client work](#about-the-client-work) · [License](#license)

## For hiring teams

- **Role:** Senior Frontend Engineer, 7+ years of frontend work, mostly React and Next.js.
- **Experience:** websites and web apps for businesses in the EU and US, built as an employee of
  MOBO Media for the Fields Group and its brands (Fields Data Recovery, Quickie Divorce, Prenup Online)
  and for Shopify retail clients, and of Bugtreat Technologies for its clients (20+ storefront themes
  on Shopify, Magento, CS-Cart and OpenCart).
- **Results:** mobile Lighthouse scores of about 80–90, up from about 50, after moving legacy React apps
  to Next.js; one Next.js codebase serving 23 regions; 26–30% more client traffic after SEO and
  performance work.
- **Looking for:** a frontend role at a growing product or service company. Freelance projects are
  welcome too.
- **Leadership:** led teams of 6 to 10 across design, frontend, backend and QA, working directly with
  clients and vendors.
- **Works:** from brief to launch alone, or as one part of a larger team.

The full story is on the site; the facts match the résumé.

## For engineers

Stack: Next.js 16 (App Router) · React 19 · TypeScript (strict) · Tailwind CSS 4 ·
three.js via React Three Fiber · Motion · Zod. Exact versions are pinned in `package.json`.

Places in the code worth a look:

| What | Where | Notes |
|---|---|---|
| Content in one file | [`src/content.ts`](src/content.ts) | All copy, projects, roles and skills are typed data. Components only render it. |
| 3D that stays cheap | [`src/components/three/useSceneGate.ts`](src/components/three/useSceneGate.ts), [`src/components/Opening.tsx`](src/components/Opening.tsx) | A scene loads only when WebGL exists, reduced motion is off and it is near the viewport. It pauses when scrolled away. Scenes are `dynamic(..., { ssr: false })` imports, so the page's text renders without them. The hero desk is a pre-rendered still until the visitor first scrolls or moves the pointer; on low-power devices the still is all there is. |
| Loading screen | [`src/components/Intro.tsx`](src/components/Intro.tsx) | An atom of particles that becomes the atom.ark mark. Plain WebGL in an inline script, with no library and no React hydration, so it runs before the app's JavaScript arrives. Skipped for reduced motion. |
| Analytics only with consent | [`src/components/Consent.tsx`](src/components/Consent.tsx) | With no analytics ID set there is no tracking code, cookie or banner. With one, visitors are asked first and Google's script loads only after a yes. |
| The page checks itself | [`src/components/LiveChecks.tsx`](src/components/LiveChecks.tsx) | Reads LCP and CLS from the visitor's own page load, works out text contrast from the active theme's colours ([`src/lib/contrast.ts`](src/lib/contrast.ts)), and checks heading order. A Blueprint switch outlines the page structure. |
| Contact form | [`src/app/actions.ts`](src/app/actions.ts), [`src/lib/enquiry-schema.ts`](src/lib/enquiry-schema.ts) | A Server Action: honeypot field, 3-second minimum fill time, Zod validation, rate limit, then email (Resend), Discord and/or a webhook. If none is set up it says so; it never claims to have sent. |
| GitHub repos | [`src/lib/github.ts`](src/lib/github.ts) | The Own projects section lists public repos from the GitHub API, cached for an hour. |
| Search and link previews | [`src/lib/jsonld.tsx`](src/lib/jsonld.tsx), [`src/app/sitemap.ts`](src/app/sitemap.ts), [`src/app/robots.ts`](src/app/robots.ts), [`src/app/llms.txt/route.ts`](src/app/llms.txt/route.ts) | Every page has its own title, description, canonical URL and share image. Structured data: Person, WebSite, ProfilePage and FAQPage on the home page, Article on notes, CreativeWork on case studies, with breadcrumbs. Plus a sitemap, robots and a plain-text `llms.txt`. |
| Security headers | [`next.config.ts`](next.config.ts) | HSTS, `nosniff`, frame denial, a referrer policy and a permissions policy on every response. No Content-Security-Policy yet, because the intro and theme scripts are inline. |
| Themes | [`src/lib/theme.ts`](src/lib/theme.ts), [`src/app/globals.css`](src/app/globals.css) | A light and a dark theme from CSS variables, chosen by the device's colour-scheme setting. |
| Icons and link previews | [`scripts/make-icons.mjs`](scripts/make-icons.mjs), [`scripts/make-share-images.mjs`](scripts/make-share-images.mjs) | Every favicon and app icon is drawn from one definition. The light and dark link-preview images share one template and the site's theme colours. All images live in `public/`. |

Fonts are self-hosted from `src/app/fonts`.

### Measured

Lighthouse against the live site (`https://www.dhanamoorthi.com`), 14 December 2026:

| | Performance | Accessibility | Best Practices | SEO |
|---|:---:|:---:|:---:|:---:|
| Phone | 96 | 100 | 100 | 100 |
| Desktop | 98 | 100 | 100 | 100 |

Layout shift is 0 on both. Performance moves a few points between runs, so treat it as a range, not a
fixed number; the live checks on the site measure speed for each real visit as well.

There are no automated tests yet. The checks are `npm run typecheck`, `npm run lint` and
`npm run build`; [CI](.github/workflows/ci.yml) runs all three on every push and pull request.

## Run it

Needs Node.js 20.9 or later.

```bash
npm install
cp .env.example .env.local   # site address, contact form and analytics; all optional locally
npm run dev                  # http://localhost:3000
```

Production build: `npm run build && npm start`.

## Project structure

```
src/
  app/            routes: home, /work/[slug] case studies, /notes and /notes/[slug] articles,
                  404, sitemap, robots, llms.txt, manifest
  components/     page sections, one per file
    three/        the 3D desk, skills atom and region globe
    projects/     the Own projects repo explorer
    work/         project artwork
  lib/            site address, form schema, GitHub fetch, structured data, theme, contrast maths
  content.ts      every piece of copy on the site
public/           résumé PDF, favicons and app icons
  og/             link-preview images, light and dark
  hero/           the still of the 3D desk, light and dark
  work/, notes/   project screenshots and posters, article covers
scripts/          generators for icons, link previews, posters, covers and the desk still
```

## Editing content

Everything is in [`src/content.ts`](src/content.ts). Only facts that are on the résumé go on the site.

- **Availability:** change `person.availability`. It shows in the hero and the contact section.
- **Working hours:** change `person.hours` (India time, 24-hour clock). The contact section shows them
  on a day bar, says whether I'm online now, and converts them to the visitor's own time.
- **A new case study page:** fill in `challenge`, `solution` and `outcome` for a project. Its page, link
  and sitemap entry appear by themselves.
- **Own projects:** edit `ownProjects`. When a repo goes public, add `repo: "atom-da/<name>"` and the
  section shows its language, stars and last update from GitHub.
- **Icons:** edit `scripts/make-icons.mjs`, then run `node scripts/make-icons.mjs`.
- **Link-preview images:** edit `scripts/make-share-images.mjs`, then run
  `node scripts/make-share-images.mjs` (needs Chrome or Edge). The light image is the Open Graph one
  and the dark one is for X; [`src/lib/site.ts`](src/lib/site.ts) says which is which.

## Environment variables

All are listed with comments in [`.env.example`](.env.example).

| Variable | Purpose |
|---|---|
| `NEXT_PUBLIC_SITE_URL` | Site address for canonical URLs, the sitemap and link previews. Defaults to `https://www.dhanamoorthi.com`. |
| `RESEND_API_KEY`, `CONTACT_TO_EMAIL`, `CONTACT_FROM_EMAIL` | Contact form delivery through Resend. |
| `DISCORD_WEBHOOK_URL` | Also post each enquiry to a Discord channel. |
| `CONTACT_WEBHOOK_URL` | Also send each enquiry as JSON to any other webhook. |
| `GITHUB_TOKEN` | Optional. Raises the GitHub API limit; 60 calls an hour without it is enough. |
| `NEXT_PUBLIC_GTM_ID` or `NEXT_PUBLIC_GA_ID` | Optional. Google Tag Manager or GA4. Set one to turn on analytics and the cookie question. |

## Deploy

The live site runs on **AWS Amplify Hosting**, which rebuilds on every push to `main`. The domain's DNS
is in Route 53, and `dhanamoorthi.com` redirects to `www.dhanamoorthi.com`.

Build settings live in [`amplify.yml`](amplify.yml), so they are versioned with the code (Amplify
ignores the console's build settings while this file exists). One detail worth knowing: variables set
in the Amplify console reach the build, but not the running server. The contact form reads its keys at
run time, so the build copies them into `.env.production` (never committed) before `npm run build`.

Vercel, or any host that runs `next start`, works too, with the same variables and no extra step.

## About the client work

The client work shown on the site was built while I was employed at MOBO Media and Bugtreat
Technologies, for those companies' clients. The sites, names and logos belong to their owners.
Screenshots show public pages only and illustrate my part in the work. I'm not affiliated with or
endorsed by these brands. If you own one and would like it removed, email
[dhanamoorthida@gmail.com](mailto:dhanamoorthida@gmail.com) and I'll take it down.

## License

The code is under the [MIT License](LICENSE): use it, change it, learn from it.

The licence does not cover the content: the copy in `src/content.ts` and the notes, the résumé, the
atom.ark name and mark, and the screenshots of client websites in `public/work/`, which belong to
their owners. Please replace all of that with your own if you build on this code.
