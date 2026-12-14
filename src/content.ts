/**
 * Every word and number on the site lives here. All facts come from the résumé in
 * public/resume. Keep the two in step: if it isn't on the résumé, it isn't on the site.
 */

export const person = {
  name: "Dhanamoorthi T",
  short: "Dhanamoorthi",
  handle: "atom.ark",
  role: "Senior Frontend Engineer",
  location: "Chennai, India",
  email: "dhanamoorthida@gmail.com",
  resume: "/resume/Dhanamoorthi_T_Resume.pdf",
  linkedin: "https://www.linkedin.com/in/dhanamoorthi",
  github: "https://github.com/atom-da",
  // My Discord profile for now. When the community server exists, put its invite link here instead
  // (e.g. https://discord.gg/abc123) and take it out of `sameAs` in src/lib/jsonld.tsx.
  discord: "https://discord.com/users/382149176307482624",
  // The GitHub account the Own projects section reads public repos from.
  githubUser: "atom-da",
  // Change this one line when your availability changes. It shows in the hero and the contact section.
  availability: "Available now · full-time roles and freelance projects",
  // When I'm at my desk, in India time (IST, UTC+5:30), 24-hour clock. Shown in the contact section with
  // the visitor's own time beside it, and in llms.txt and the structured data.
  hours: { from: 7, to: 23, zone: "Asia/Kolkata", label: "IST", offset: "+05:30" },
  // What I'm looking for next, in one line. Shown in the "How I work" block and llms.txt.
  next: "A frontend role at a growing product or service company. Freelance projects are welcome too.",
} as const;

/** The five things a recruiter looks for first. Shown under the hero. */
export const glance: [string, string][] = [
  ["Experience", "7+ years"],
  ["Works", "Solo or in a team"],
  ["Core stack", "React · Next.js"],
  ["Clients", "EU & US"],
  ["Based in", "Chennai · remote"],
];

/** The opening story, told in three beats. */
export const beats = [
  { n: "01", title: "A button.", text: "Anyone can add a button. It takes a minute." },
  { n: "02", title: "Some colours.", text: "Anyone can pick colours. It takes an afternoon." },
  { n: "03", title: "A story.", text: "The button and colours are the easy part. People stay when the whole page works: it's fast, it's found, and it's trusted. That takes care and practice, and it's what I do." },
] as const;

/** The proof: each figure with a short title and one plain sentence, drawn as a small chart. Résumé facts only. */
export const receipts = [
  { id: "lighthouse", from: 50, to: 90, prefix: "~", display: "80–90", title: "Faster on phones", text: "Mobile Lighthouse score after moving legacy React apps to Next.js, up from about 50." },
  { id: "regions", from: 0, to: 23, display: "23", title: "One codebase, 23 regions", text: "Fields Data Recovery serves every region from a single Next.js codebase." },
  { id: "traffic", from: 0, to: 30, prefix: "+", display: "+26–30%", title: "Found in search", text: "More client traffic after the SEO, structured data and performance work." },
  { id: "stores", from: 0, to: 20, display: "20+", title: "Storefronts themed", text: "Custom themes on Shopify, Magento, CS-Cart and OpenCart, built at Bugtreat for client stores." },
] as const;

export type Tone = "accent" | "sun" | "sage" | "stone";

export type Project = {
  slug: string;
  name: string;
  where: string;
  line: string;
  role: string;
  stack: string[];
  stat?: { value: string; label: string };
  scope: string[];
  /** A project gets its own page only once all three are written. Real facts only. */
  challenge?: string;
  solution?: string;
  outcome?: string;
  /** Two theme colours for the project mark. */
  hue: [Tone, Tone];
  /**
   * The project's desktop screenshot (1600 × 1000), shown on the work card, in the intro reel and on the
   * case-study page. Taken from the live site by scripts/capture-sites.mjs; to use your own, save it over
   * the file in public/work/ with the same name, or point this at another file.
   */
  shot: string;
  /** The same page on a phone (390 px wide), shown in the phone frame on the work card. */
  mobile?: string;
  /** The live site. Shown as "Visit live" on the card and the case-study page. */
  url?: string;
  /** The colour field the card sits on (theme tokens, so both themes work). */
  field: "pop" | "ink" | "sage" | "deep" | "stone" | "gold";
  /** Where it was built: maps the work to the two companies, or to my own venture. */
  company: Company;
  /**
   * The designed thumbnail (scripts/make-posters.mjs): 16:10, with a tall 2:3 twin ending in -tall.webp
   * that phones get. Used on the cards, in the intro reel, the dialog and the case-study page.
   */
  art: string;
};

export type Company = "mobo" | "bugtreat" | "own";
export const companies: Record<Company, { name: string; when: string; for?: string }> = {
  mobo: { name: "MOBO Media", when: "2021–2026", for: "for the Fields Group and its brands, and for Shopify retail clients" },
  bugtreat: { name: "Bugtreat", when: "2018–2021", for: "for its direct and agency clients" },
  own: { name: "My own", when: "Live" },
};

/**
 * Whose work the client projects are. Shown under the work section and on every case-study page.
 * I built these as an employee; the sites and brands belong to their owners.
 */
export const clientNote =
  "The client work shown here was built while I was employed at MOBO Media and Bugtreat Technologies, for those companies’ clients. The sites, names and logos belong to their owners. Screenshots show public pages only and illustrate my part in the work. I’m not affiliated with or endorsed by these brands. If you own one and would like it removed, email me and I’ll take it down.";
/** The phone-shaped twin of a poster. */
export const tall = (art: string) => art.replace(/\.webp$/, "-tall.webp");

/**
 * The work I'd most like you to see, as the stacked cards in Selected work (and the intro reel).
 * Screenshots come from the live sites: run `node scripts/capture-sites.mjs` to refresh them.
 */
export const projects: Project[] = [
  {
    slug: "fields-data-recovery",
    company: "mobo",
    art: "/work/art/fields-data-recovery.webp",
    shot: "/work/fields-data-recovery.webp",
    mobile: "/work/fields-data-recovery-m.webp",
    url: "https://www.fields-data-recovery.co.uk/",
    field: "pop",
    name: "Fields Data Recovery",
    where: "MOBO Media · 23 regions",
    line: "One Next.js codebase serving 23 regions, plus a partner portal built from scratch.",
    role: "Senior Frontend Engineer",
    stack: ["Next.js", "React", "Salesforce data", "GTM & GA4"],
    stat: { value: "98", label: "Lighthouse mobile" },
    scope: ["One codebase for 23 regions", "Hybrid rendering: SSG, ISR and SSR", "Partner portal built from scratch", "Semantic markup, structured data, Search Console"],
    challenge: "A data recovery brand working across 23 regions, with engineers and partners who needed one place to follow their cases and commissions.",
    solution: "One Next.js codebase with hybrid rendering (SSG, ISR and SSR) serves every region. Alongside it, a partner portal built from scratch: engineers and partners track cases and commissions, and owners review all the Salesforce data. The backend team owned the Salesforce integration.",
    outcome: "Lighthouse 98 on mobile and 100 on desktop, and traffic up about 26% after the Search Console, SEO and performance work.",
    hue: ["accent", "sun"],
  },
  {
    slug: "quickie-divorce",
    company: "mobo",
    art: "/work/art/quickie-divorce.webp",
    shot: "/work/quickie-divorce.webp",
    mobile: "/work/quickie-divorce-m.webp",
    url: "https://www.quickie-divorce.com/",
    field: "ink",
    name: "Quickie Divorce",
    where: "MOBO Media · Legal services",
    line: "A legal-service site where people sign in, follow their application, and find the service in search.",
    role: "Senior Frontend Engineer",
    stack: ["Next.js", "React", "Search Console"],
    stat: { value: "+30%", label: "Traffic, legal-service sites" },
    scope: ["Login journeys", "Application tracking", "SEO-focused structure"],
    challenge: "People handle a legal process online here, so they need to sign in, see where their application stands, and find the service in search.",
    solution: "An SEO-focused Next.js site with login journeys and application tracking, on semantic markup and structured data.",
    outcome: "Traffic up about 30% across the legal-service sites after the SEO and performance work.",
    hue: ["sun", "accent"],
  },
  {
    slug: "prenup-online",
    company: "mobo",
    art: "/work/art/prenup-online.webp",
    shot: "/work/prenup-online.webp",
    mobile: "/work/prenup-online-m.webp",
    url: "https://www.prenup-online.com/",
    field: "sage",
    name: "Prenup Online",
    where: "MOBO Media · Legal services",
    line: "An SEO-focused legal-service site that scores 98 on mobile and 100 on desktop in Lighthouse.",
    role: "Senior Frontend Engineer",
    stack: ["Next.js", "React", "Search Console"],
    stat: { value: "98 / 100", label: "Lighthouse mobile / desktop" },
    scope: ["SEO-focused structure", "Performance first"],
    hue: ["sage", "accent"],
  },
  {
    slug: "endeavour-law",
    company: "mobo",
    art: "/work/art/endeavour-law.webp",
    shot: "/work/endeavour-law.webp",
    mobile: "/work/endeavour-law-m.webp",
    url: "https://www.endeavour-law.co.uk/",
    field: "deep",
    name: "Endeavour Law",
    where: "MOBO Media · Law firm",
    line: "A family-law firm's site for divorce, conveyancing and wills, with a client tracker beside it.",
    role: "Senior Frontend Engineer",
    stack: ["Next.js", "React", "Search Console"],
    scope: ["Service pages for divorce, conveyancing and wills", "Client tracker at tracker.endeavour-law.co.uk", "SEO-focused structure"],
    hue: ["accent", "stone"],
  },
  {
    slug: "storefronts",
    company: "bugtreat",
    art: "/work/art/storefronts.webp",
    shot: "/work/storefronts.webp",
    field: "ink",
    name: "Storefronts",
    where: "Bugtreat + MOBO Media · E-commerce",
    line: "Custom themes for 20+ storefronts on Shopify, Magento, CS-Cart and OpenCart, including CakeCo, Time 4 Diamonds and Supply Life.",
    role: "Senior UI/UX Developer, then Senior Frontend Engineer",
    stack: ["Shopify (Liquid)", "Magento", "CS-Cart", "OpenCart", "SCSS"],
    stat: { value: "20+", label: "Storefronts themed" },
    scope: ["Custom themes for 20+ storefronts at Bugtreat", "4+ Shopify stores at MOBO Media: themes, sections, metafields"],
    hue: ["accent", "sage"],
  },
  {
    slug: "repair-parts-usa",
    company: "bugtreat",
    art: "/work/art/repair-parts-usa.webp",
    shot: "/work/repair-parts-usa.webp",
    mobile: "/work/repair-parts-usa-m.webp",
    url: "https://repairpartsusa.com/",
    field: "pop",
    name: "Repair Parts USA",
    where: "Bugtreat · E-commerce (US)",
    line: "A wholesale repair-parts store for the US on Shopify, with a custom theme built at Bugtreat.",
    role: "Senior UI/UX Developer",
    stack: ["Shopify (Liquid)", "SCSS", "Responsive UI"],
    scope: ["Custom Shopify theme", "Catalogue and product pages", "Works on phones as well as desktops"],
    hue: ["accent", "sun"],
  },
  {
    slug: "familia-studio",
    company: "own",
    art: "/work/art/familia-studio.webp",
    shot: "/work/familia-studio.webp",
    mobile: "/work/familia-studio-m.webp",
    url: "https://www.familiastudio.in/",
    field: "gold",
    name: "Familia Studio",
    where: "My own venture · Gaming",
    line: "My own storefront and community platform for FiveM scripts (GTA 5 roleplay servers), with a Discord bot.",
    role: "Founder: design, build and launch",
    stack: ["Next.js", "React", "Discord bot"],
    scope: ["Storefront for game scripts", "Community platform for server owners", "Discord bot"],
    hue: ["sun", "accent"],
  },
];

/** More live sites, shown as the smaller grid under the stacked cards. Leave out `shot` to show a name tile. */
/** `company` maps each site to where it was built; `url` is left out when the site is offline. */
export type MoreSite = { name: string; kind: string; company: Company; url?: string; shot?: string; art?: string };
export const moreWork: MoreSite[] = [
  { name: "Clean Break", kind: "Next.js · legal services", company: "mobo", url: "https://www.clean-break.co.uk/", shot: "/work/clean-break.webp", art: "/work/art/clean-break.webp" },
  { name: "Fields Data Recovery US", kind: "Next.js · data recovery", company: "mobo", url: "https://www.fields-data-recovery.com/", shot: "/work/fields-data-recovery-us.webp", art: "/work/art/fields-data-recovery-us.webp" },
  { name: "Fields Analytics", kind: "Next.js · careers site", company: "mobo", url: "https://www.fieldsanalytics.com/", shot: "/work/fields-analytics.webp", art: "/work/art/fields-analytics.webp" },
  { name: "Fields Associates", kind: "Next.js · digital forensics", company: "mobo", url: "https://fieldsassociates.co.uk/", shot: "/work/fields-associates.webp", art: "/work/art/fields-associates.webp" },
  { name: "Endeavour Law tracker", kind: "Next.js · client tracker", company: "mobo", url: "https://tracker.endeavour-law.co.uk/", shot: "/work/endeavour-tracker.webp", art: "/work/art/endeavour-tracker.webp" },
  { name: "Time 4 Diamonds", kind: "Shopify · luxury watches", company: "bugtreat", url: "https://time4diamonds.com/", shot: "/work/time4diamonds.webp", art: "/work/art/time4diamonds.webp" },
  { name: "CakeCo", kind: "Shopify · cake delivery", company: "mobo", url: "https://cakeco.co.uk/", shot: "/work/cakeco.webp", art: "/work/art/cakeco.webp" },
  { name: "Supply Life", kind: "Shopify · food intolerance tests", company: "mobo", url: "https://supplylife.com/", shot: "/work/supply-life.webp", art: "/work/art/supply-life.webp" },
  { name: "Tiles Universe", kind: "Shopify · tiles · site offline", company: "mobo", shot: "/work/tiles-universe.webp", art: "/work/art/tiles-universe.webp" },
  { name: "1BoxOffice", kind: "Football ticket shop · site offline", company: "bugtreat", art: "/work/art/one-box-office.webp" },
];

/** Named in one line under the grid, so the list stays short. */
export const alsoBuilt = ["15 other law-firm and service sites", "20+ storefront themes at Bugtreat"];

/**
 * Own projects: my own work, outside client work. Shown in the Own projects section and llms.txt.
 *
 * - `repo` is "owner/name" once the repo is public. The section then shows its live details from
 *   GitHub (language, stars, last update) and a link. Leave it out until the repo is public.
 * - `steps` is the plan, in order; `at` is the step being worked on now (all steps before it are done).
 *   Planned work only ever shows as planned: no made-up progress.
 * - Comparely (products) and Rolewatch (jobs) are the discovery tools: two names, one per tool. Their
 *   repos will be atom-da/comparely and atom-da/rolewatch, with topics such as product-comparison and
 *   job-search so they also turn up in GitHub searches for this kind of tool.
 */
export type OwnProject = {
  id: string;
  name: string;
  kind: string;
  status: "Live" | "In progress" | "Planned";
  text: string;
  /** What it has (built work) or what it will do (planned work). */
  points: string[];
  steps?: string[];
  at?: number;
  repo?: string;
  url?: string;
};

export const ownProjects: OwnProject[] = [
  {
    id: "familia-studio",
    name: "Familia Studio",
    kind: "My own venture · Gaming",
    status: "Live",
    text: "A storefront and community platform for FiveM scripts (GTA 5 roleplay servers), with a Discord bot.",
    points: ["Storefront for game scripts", "Community platform", "Discord bot"],
    url: "https://www.familiastudio.in",
  },
  {
    id: "comparely",
    name: "Comparely",
    kind: "Product comparison",
    status: "Planned",
    text: "A web app for finding products and comparing them side by side. The first of my two discovery tools.",
    points: ["Search and filter products", "Compare side by side", "Fast and accessible on a phone"],
    steps: ["Scope", "Design", "Build", "Public repo", "Launch"],
    at: 0,
  },
  {
    id: "rolewatch",
    name: "Rolewatch",
    kind: "Job search",
    status: "Planned",
    text: "A web app that keeps watch for job openings that fit. Built on the same base as Comparely.",
    points: ["Search and filter openings", "Save the ones worth a look", "Fast and accessible on a phone"],
    steps: ["Scope", "Design", "Build", "Public repo", "Launch"],
    at: 0,
  },
];

export const hasCaseStudy = (p: Project) => Boolean(p.challenge && p.solution && p.outcome);
export const getProject = (slug: string) => projects.find((p) => p.slug === slug);

export const roles = [
  {
    company: "MOBO Media",
    title: "Senior Frontend Engineer",
    when: "Dec 2021 – Jun 2026",
    where: "Chennai",
    meta: ["4.5 years", "Team of 6–8", "EU & US clients"],
    points: [
      "One of a 6–8 person team across design, frontend, backend and QA, for the Fields Group (EU and US) and Shopify brands, with shared code review rules and a component set.",
      "One Next.js codebase for 23 regions, plus 15 other law-firm and service websites.",
      "Moved legacy React apps to Next.js: mobile Lighthouse from ~50 to 80–90, page indexing fixed.",
      "Partner portal from scratch; semantic markup, structured data, GTM/GA4 and Search Console.",
    ],
  },
  {
    company: "Bugtreat Technologies",
    title: "Senior UI/UX Developer",
    when: "Mar 2018 – Jun 2021",
    where: "Madurai",
    meta: ["3+ years", "Team of 10", "Promoted twice"],
    points: [
      "Promoted twice in about two years, from UI/UX Developer to Senior.",
      "Worked in a team of 10 across concurrent client projects, with shared UI review practices and components.",
      "Custom themes for 20+ Shopify, Magento, CS-Cart and OpenCart storefronts.",
    ],
  },
] as const;

export const education = "B.Sc. Information Technology · NPR Arts and Science College (Madurai Kamaraj University), 2014–2017 · CGPA 8.1";

/** How I work, alone or with a team. Four lines, in my own words. */
export const principles = [
  { title: "Listen first.", text: "Before any code, I want to know who the site is for and what the client expects from it. Getting that right early saves rework later." },
  { title: "Build it to last.", text: "Semantic markup, reusable components and simple state, so later changes are quick and safe." },
  { title: "Say how it's going.", text: "Short, honest updates, so a client or a teammate always knows where things stand and nobody is surprised at the end." },
  { title: "Finish properly.", text: "Done means tested, fast, accessible and easy to find in search." },
] as const;

export const toolkit = [
  ["Build", "React · Next.js · TypeScript · JavaScript"],
  ["Style", "Semantic HTML · SCSS · Tailwind CSS · Design systems"],
  ["Ship", "SSG · ISR · SSR · Core Web Vitals · Search Console · Structured data · GTM & GA4"],
  ["Commerce", "Shopify (Liquid) · Magento · CS-Cart · OpenCart"],
  ["Motion", "Framer Motion · GSAP · React Three Fiber · WebGL"],
] as const;

/** The hero headline's last word turns through these. The first is the one search engines and screen readers get. */
export const heroWords = ["story", "brand", "business", "growth"] as const;

/**
 * Where the work was done: the two companies I worked for, and the client brands I built for there.
 * Résumé facts only. These are the companies' clients, so the section says so.
 */
export const employers = [
  {
    company: "MOBO Media",
    when: "2021–2026",
    role: "Senior Frontend Engineer",
    about: "Fields Group brands in legal services and data recovery (EU and US), and Shopify retail brands.",
    brands: [
      { name: "Fields Data Recovery", kind: "23 regions" },
      { name: "Quickie Divorce", kind: "Legal services" },
      { name: "Prenup Online", kind: "Legal services" },
      { name: "Endeavour Law", kind: "Law firm" },
      { name: "CakeCo", kind: "Shopify" },
      { name: "TilesUniverse", kind: "Shopify" },
      { name: "Supply Life", kind: "Shopify" },
      { name: "Fields Analytics", kind: "Careers site" },
      { name: "Clean Break", kind: "Legal services" },
    ],
  },
  {
    company: "Bugtreat Technologies",
    when: "2018–2021",
    role: "UI/UX Developer, then Senior",
    about: "Custom themes for 20+ client storefronts across four e-commerce platforms.",
    brands: [
      { name: "Time 4 Diamonds", kind: "Shopify" },
      { name: "Repair Parts USA", kind: "Shopify" },
      { name: "1BoxOffice", kind: "Football tickets" },
      { name: "Shopify", kind: "" },
      { name: "Magento", kind: "" },
      { name: "CS-Cart", kind: "" },
      { name: "OpenCart", kind: "" },
    ],
  },
] as const;

/** What I do, as four tabs. Every figure comes from the résumé. */
export const capabilities = [
  {
    id: "team",
    tab: "Solo or with a team",
    title: "From brief to launch on my own, or as one part of a bigger team.",
    text: "A smaller site I can scope, build and launch myself, talking to you directly. Bigger work goes faster with a team: I've worked in teams of 6 to 10 across design, frontend, backend and QA.",
    points: ["One point of contact, from scope to launch", "At home in teams of 6–10, with code review and shared components", "Clear updates for clients, vendors and teammates"],
  },
  {
    id: "speed",
    tab: "Make it fast",
    title: "Faster pages, especially on phones.",
    text: "I moved legacy React apps to Next.js with the right rendering for each page (SSG, ISR or SSR) and fixed what was slowing them down.",
    points: ["Legacy React to Next.js", "Hybrid rendering: SSG, ISR, SSR", "Core Web Vitals as a habit"],
  },
  {
    id: "search",
    tab: "Get found",
    title: "Sites that search engines can read.",
    text: "Semantic markup, structured data, Search Console and GTM/GA4, set up and checked after launch, with page indexing problems fixed at the source.",
    points: ["Semantic HTML and structured data", "Search Console, GTM and GA4", "Page indexing fixed"],
  },
  {
    id: "shop",
    tab: "Sell online",
    title: "Storefront themes that fit the brand.",
    text: "Custom themes for 20+ storefronts on Shopify, Magento, CS-Cart and OpenCart, and Shopify work with themes, sections and metafields.",
    points: ["20+ storefronts themed", "Shopify: themes, sections, metafields", "Magento, CS-Cart and OpenCart"],
  },
] as const;

/**
 * The skills atom. Each orbit is a group from the résumé's core skills; each electron is one skill.
 * "used" names the projects (ids from `projects`) the lines connect to. Résumé facts only.
 */
export const skillGroups = [
  { id: "build", name: "Frontend", tone: "pop" },
  { id: "quality", name: "Quality & SEO", tone: "sage" },
  { id: "commerce", name: "E-commerce", tone: "stone" },
  { id: "lead", name: "Teamwork", tone: "ink" },
] as const;

export const skillNodes = [
  { id: "react", group: "build", name: "React.js", at: "MOBO Media, 2021–2026", note: "The base of every site and portal I've built in the last 4.5 years.", used: ["fields-data-recovery", "quickie-divorce", "prenup-online", "endeavour-law"] },
  { id: "next", group: "build", name: "Next.js", at: "MOBO Media, 2021–2026", note: "SSG, ISR and SSR: one codebase serving 23 regions, plus 15 other law-firm and service sites.", used: ["fields-data-recovery", "quickie-divorce", "prenup-online", "endeavour-law"] },
  { id: "ts", group: "build", name: "JavaScript & TypeScript", at: "MOBO Media", note: "JavaScript every day; TypeScript at a working level.", used: ["fields-data-recovery", "quickie-divorce"] },
  { id: "css", group: "build", name: "HTML, CSS & SCSS", at: "Since 2018", note: "Semantic HTML5 and SCSS, from 20+ storefront themes to design-system components.", used: ["storefronts", "prenup-online"] },
  { id: "cwv", group: "quality", name: "Core Web Vitals", at: "MOBO Media", note: "Mobile Lighthouse from about 50 to 80–90, with code splitting, image optimisation and lazy loading.", used: ["fields-data-recovery", "prenup-online"] },
  { id: "seo", group: "quality", name: "SEO & structured data", at: "MOBO Media", note: "Semantic markup, structured data and Search Console: client traffic up about 26–30%.", used: ["fields-data-recovery", "quickie-divorce", "prenup-online", "endeavour-law"] },
  { id: "a11y", group: "quality", name: "Accessibility", at: "MOBO Media", note: "Heading hierarchy, alt text and ARIA as part of done, not an afterthought.", used: ["quickie-divorce", "prenup-online"] },
  { id: "ga", group: "quality", name: "GTM & GA4", at: "MOBO Media", note: "Tag Manager, GA4, Microsoft UET and cookie consent, set up and checked after launch.", used: ["fields-data-recovery", "quickie-divorce"] },
  { id: "shopify", group: "commerce", name: "Shopify (Liquid)", at: "MOBO Media · Bugtreat", note: "4+ Shopify stores with custom themes, sections and metafields: CakeCo, Time4Diamonds, TilesUniverse.", used: ["storefronts"] },
  { id: "magento", group: "commerce", name: "Magento, CS-Cart & OpenCart", at: "Bugtreat, 2018–2021", note: "Custom themes for 20+ storefronts across four platforms.", used: ["storefronts"] },
  { id: "data", group: "commerce", name: "Salesforce data & REST APIs", at: "MOBO Media", note: "A partner portal where engineers and partners track cases and commissions.", used: ["fields-data-recovery"] },
  { id: "team", group: "lead", name: "Teamwork & code review", at: "Teams of 6–10", note: "Design, frontend, backend and QA in one team, with shared code review rules and a component set.", used: ["fields-data-recovery", "quickie-divorce", "storefronts"] },
  { id: "clients", group: "lead", name: "Clients & vendors", at: "EU & US", note: "Agreeing scope with clients, vendors and stakeholders across time zones, and delivering on time.", used: ["fields-data-recovery", "quickie-divorce", "storefronts"] },
  { id: "agile", group: "lead", name: "Agile, Git & Figma", at: "MOBO Media · Bugtreat", note: "Scrum, code review, Git, Figma and Vercel: the daily tools of a team that ships.", used: ["prenup-online", "storefronts"] },
] as const;

/** The outer ring of the atom: where the skills were used. */
export const skillTargets = [
  { id: "fields-data-recovery", name: "Fields Data Recovery" },
  { id: "quickie-divorce", name: "Quickie Divorce" },
  { id: "prenup-online", name: "Prenup Online" },
  { id: "endeavour-law", name: "Endeavour Law" },
  { id: "storefronts", name: "Storefronts" },
] as const;

/** What each story step checks for, shown on the monitor beside the beat. */
export const beatChecks = [
  ["A clear label that says what happens", "A target big enough for a thumb", "Focus you can see from a keyboard"],
  ["Text that passes 4.5:1 contrast", "One accent, used with purpose", "Colours as tokens, not loose hex"],
  ["Fast: quick even on a phone", "Found: people reach it from search", "Trusted: clear and accessible, anywhere"],
] as const;
