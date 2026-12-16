/**
 * Notes: short articles on building sites that get found, and the questions clients ask.
 * Shown in the Notes section on the home page, at /notes and /notes/<slug>, in the sitemap, in
 * llms.txt and as Article / FAQPage structured data. Written by me, from client work. When a claim
 * comes from Google's own guidance, the note says so; nothing here promises rankings.
 */

export type Block = { h: string; p?: string[]; list?: string[] };
export type Note = {
  slug: string;
  title: string;
  /** One sentence: the meta description and the line on the card. */
  description: string;
  /** ISO dates. Change `updated` when you edit a note. */
  published: string;
  updated: string;
  minutes: number;
  tags: string[];
  /** The cover picture (drawn by scripts/make-note-covers.mjs, 1600 × 1000) and what it shows. */
  cover: string;
  coverAlt: string;
  intro: string;
  blocks: Block[];
};

export const notes: Note[] = [
  {
    slug: "analytics-with-consent",
    title: "Analytics with consent, without slowing your site",
    description: "How I add Google Analytics through Tag Manager so nothing loads before a yes, ad signals stay off, and Lighthouse doesn't lose a point.",
    published: "2026-12-16",
    updated: "2026-12-16",
    minutes: 6,
    tags: ["Analytics", "Consent", "Performance"],
    cover: "/notes/analytics-with-consent.webp",
    coverAlt: "A ticked checklist (nothing loads before Yes, Consent Mode v2 sent, ad signals stay off, every tag needs consent, withdraw deletes cookies) beside the order: Yes, Consent Mode, Tag Manager, Analytics.",
    intro: "Most sites add analytics by pasting one snippet, often because an AI tool or a template suggested it. That snippet loads hundreds of kilobytes of script for every visitor, sets cookies before anyone has agreed, and can collect more than you expect. Here is how I set it up on my own portfolio instead.",
    blocks: [
      {
        h: "Load nothing until the visitor says yes",
        p: [
          "On this site, no Google script loads and no cookie is set until a visitor answers a short question with Yes. If they say No, or don't answer, Google is never contacted. The two buttons are the same size, because refusing should be as easy as accepting.",
          "This also protects speed. I measured the scripts this site would load: about 188 KB for Tag Manager and about 186 KB for the Analytics library, compressed. First-time visitors, and Lighthouse itself, never download either.",
        ],
      },
      {
        h: "Tell Google the consent state, in the right order",
        list: [
          "Before Tag Manager starts, send a Consent Mode v2 default with everything denied.",
          "Then send an update that grants only analytics_storage, because that's all the visitor agreed to.",
          "Keep the advertising signals (ad_storage, ad_user_data, ad_personalization) denied, and turn off Google Signals.",
          "In Tag Manager, set every tag to require analytics_storage. It's a second lock: even if the script ever loaded by mistake, no tag would fire without consent.",
        ],
      },
      {
        h: "Check what Tag Manager switches on for you",
        p: [
          "When I added the Google Analytics tag, Tag Manager quietly enabled a setting called user-provided data capabilities. It scans the page for email addresses, phone numbers and names, including what people type into a contact form, and sends them to Google in hashed form. That's not what a portfolio's cookie question promises, so I switched it off before publishing. Read every setting a tool adds, not just the ones you asked for.",
        ],
      },
      {
        h: "Measure actions, not just visits",
        list: [
          "Page views, scrolling and outbound clicks come from Google's built-in events.",
          "A successful contact-form message sends one event, generate_lead, with only the type of enquiry. No name, email or message text ever reaches Analytics.",
          "Clicks that matter for a portfolio get their own events: résumé download, email link, LinkedIn and GitHub.",
          "Mark generate_lead as a key event in Analytics, so you can see which pages bring enquiries.",
        ],
      },
      {
        h: "Don't over-optimise the load",
        p: [
          "I also tried starting Tag Manager only when the browser was idle, a few seconds after the page loaded. It made the page feel lighter, but anything that happened in those first seconds was lost: a quick click, a short visit, even a sent message. I reverted it. Because nothing loads before consent anyway, first visits stay fast without delaying anything further.",
        ],
      },
      {
        h: "Make changing your mind just as easy",
        list: [
          "A Cookie settings link in the footer withdraws consent and deletes the Analytics cookies straight away.",
          "The answer is stored with its date and the version of the notice it was given under, and the question comes back after 12 months.",
          "A plain-language privacy notice says what is collected, why, where it goes and for how long. That covers the basics of India's DPDP Act, the EU and UK GDPR and the common US rules for a personal site. It's good practice, not legal advice.",
        ],
      },
    ],
  },
  {
    slug: "fast-3d-hero",
    title: "A 3D hero that doesn't cost you speed",
    description: "Still image first, WebGL on the first scroll: how I kept a 3D scene on my portfolio and took desktop performance from 76 to 100.",
    published: "2026-12-16",
    updated: "2026-12-16",
    minutes: 6,
    tags: ["Performance", "WebGL", "Next.js"],
    cover: "/notes/fast-3d-hero.webp",
    coverAlt: "Two Lighthouse performance rings, 76 before and 100 after, above a panel showing total blocking time 605 to 27 ms, LCP 0.33 s and CLS 0.",
    intro: "A 3D scene makes a hero memorable. It's usually also the heaviest thing on the page. On my portfolio, the 3D desk in the hero was costing about 600 ms of blocked main thread on desktop. Here's how I kept the scene and got the score back.",
    blocks: [
      {
        h: "Paint a still first",
        p: [
          "I rendered the 3D desk once, in the light and the dark theme, and saved each as a compressed AVIF image. That still image is what visitors see on first paint, so the largest content on the page never waits for WebGL to start. When the live scene draws its first frame, it cross-fades over the still, so there's never a blank moment.",
        ],
      },
      {
        h: "Load the 3D on intent, not on load",
        p: [
          "The 3D code starts on the visitor's first scroll, pointer move, touch or key press. Someone who only reads the top of the page never downloads it, and a speed test, which never touches the page, measures what visitors actually see first.",
          "On a local production build, desktop Lighthouse performance went from 76 to 100, and total blocking time from 605 ms to 27 ms, over two runs. The scene itself didn't change.",
        ],
      },
      {
        h: "Respect the device",
        list: [
          "On low-power devices (data saver on, 4 GB of memory or less, or 4 CPU cores or fewer), the still image is all there is. No WebGL runs at all.",
          "With reduced motion switched on, the scene doesn't run and the content shows as plain text.",
          "Rendering pauses when the scene scrolls out of view or the browser tab is hidden.",
          "The 3D library is a dynamic import, so the rest of the page's JavaScript doesn't carry it.",
        ],
      },
      {
        h: "Two traps I hit along the way",
        p: [
          "The loading screen faded the hero in from almost fully transparent. Lighthouse measures the page while the loading screen is still up, saw near-invisible text and failed colour contrast, so accessibility read 97. The colours were fine. I kept the hero fully drawn underneath the opaque loading screen and only faded it at the hand-over. Accessibility went to 100 without changing a single colour.",
          "The other trap was the footer. Its huge sign-off text overflowed its own box upward and silently covered the Email and LinkedIn links, so clicks never reached them. Lifting the link row above it with a z-index fixed it. The lesson: test what actually receives a click (document.elementFromPoint in the console), not just what looks right.",
        ],
      },
      {
        h: "The checklist I use now",
        list: [
          "A pre-rendered still for first paint, in every theme.",
          "Heavy scripts start on interaction or when near the viewport, never on load.",
          "A lighter path for weak devices and for reduced motion.",
          "Pause work that isn't visible.",
          "Measure before and after, on a production build, more than once.",
        ],
      },
    ],
  },
  {
    slug: "three-eras-of-being-found",
    title: "From having a website to being found: three eras of the web",
    description: "Why a site that only exists stays silent, how search changed the game, and what AI answers change again.",
    published: "2026-12-13",
    updated: "2026-12-13",
    minutes: 5,
    tags: ["SEO", "AI search", "Strategy"],
    cover: "/notes/three-eras-of-being-found.webp",
    coverAlt: "Three browser windows in a row: a plain early web page, a search results page, and an AI chat answer with numbered sources.",
    intro: "Every business I work with asks some version of the same question: we have a website, so why isn't it bringing us anything? The answer depends on which era of the web you're still building for.",
    blocks: [
      {
        h: "Era one: being online was enough",
        p: [
          "In the early days there were few sites in any field. If you had one, people who looked for you found you, often by typing your name. A page with an address, a phone number and a few photos did the job, because there was almost no competition for attention.",
          "Plenty of sites are still built with that mindset: a nice design, a few pages, done. That worked when the web was empty. It doesn't now.",
        ],
      },
      {
        h: "Era two: search decides who gets seen",
        p: [
          "Then everyone came online. For almost any service there are now hundreds of sites, and most visitors arrive through a search engine. Search engines rank pages by how well they answer the question, how trustworthy they look and how good the page is to use.",
          "That turned websites into something you build for two readers: the person, and the search engine that decides whether the person ever sees you. It's why the work I do focuses on clear structure, rich and specific text, structured data and speed. On the legal-service sites at MOBO Media, that work lifted client traffic by about 26–30%.",
        ],
      },
      {
        h: "Era three: answers, not just links",
        p: [
          "Now search engines show AI-written summaries, and many people ask chat assistants instead of searching at all. These tools read the web and answer in their own words, sometimes with a link back, sometimes without.",
          "Google says there's no special trick for its AI features: the same basics that help a page in normal search apply. In practice that means facts stated plainly, a clear page structure, structured data that says who you are and what you offer, and pages that load fast enough to be read at all.",
        ],
      },
      {
        h: "What this means for your site",
        list: [
          "Build for the person first, then make sure machines can read it: real text in the HTML, one clear topic per page.",
          "Say exactly what you do, where, and for whom. Vague pages rank for nothing and get quoted by no one.",
          "Treat launch as the start: set up Search Console and analytics, then watch what people actually search for.",
          "Keep it fast on a phone. A slow page loses visitors before it can win them.",
        ],
      },
    ],
  },
  {
    slug: "after-launch-checklist",
    title: "Your site is live (even if AI built it). Now what?",
    description: "The launch checklist I run on every site: Search Console, sitemap, indexing, analytics and the checks most AI-built sites skip.",
    published: "2026-12-13",
    updated: "2026-12-13",
    minutes: 6,
    tags: ["Search Console", "GA4", "Launch"],
    cover: "/notes/after-launch-checklist.webp",
    coverAlt: "A launch checklist with Search Console, sitemap, GA4 and indexing ticked, beside a chart of search clicks rising after launch.",
    intro: "AI tools can put a good-looking site online in an afternoon. What they rarely do is tell search engines it exists, measure who visits, or check that every page can actually be found. Here is what I set up after every launch.",
    blocks: [
      {
        h: "1. Prove you own the site in Google Search Console",
        p: [
          "Search Console is Google's free dashboard for your site: which searches show you, which pages are indexed and what's broken. Add your site as a Domain property and verify it with a DNS record, so it covers every version of the address (with and without www, http and https).",
          "Do the same in Bing Webmaster Tools. It can import your Search Console setup in a minute, and Bing's index also feeds other search engines and some AI assistants.",
        ],
      },
      {
        h: "2. Give search engines a map: sitemap.xml and robots.txt",
        p: [
          "A sitemap lists every page you want found. Most frameworks can generate one; on this site it's built from the content automatically. Submit its address in Search Console under Sitemaps.",
          "Then open yoursite.com/robots.txt. It should allow crawling and point to the sitemap. A surprising number of launched sites still block everything from their staging days.",
        ],
      },
      {
        h: "3. Ask for indexing, then check the Pages report",
        p: [
          "Use the URL Inspection tool on your home page and key service pages, and request indexing. It doesn't guarantee anything, but it gets them in the queue.",
          "A week later, open the Pages report. It tells you which pages are indexed and why others aren't: a stray noindex tag, a duplicate without a canonical, a redirect loop. These are usually small fixes with a big effect.",
        ],
      },
      {
        h: "4. Measure what matters with GA4 (and consent)",
        list: [
          "Install Google Analytics 4, directly or through Google Tag Manager, so you can add more tags later without code changes.",
          "Track the actions that bring business, not just page views: form sent, call button tapped, booking made. Mark them as key events.",
          "If you have visitors from the UK or EU, add a consent banner and connect it to Consent Mode, so tracking respects people's choice.",
        ],
      },
      {
        h: "5. Check speed and the basics on a real phone",
        list: [
          "Run PageSpeed Insights on your main pages. Aim for good Core Web Vitals: LCP under 2.5 s, INP under 200 ms, CLS under 0.1.",
          "Every page needs its own title and description, one clear H1, and alt text on images that carry meaning.",
          "Set up a Google Business Profile if you serve a local area. It's often the first thing people see.",
          "Fix 404s and set redirects from any old addresses, so links that used to work still do.",
        ],
      },
      {
        h: "6. Keep looking",
        p: [
          "For the first month, check Search Console every week. The Performance report shows the searches people actually use to find you, and that tells you what to write next. That habit is what turns a launched site into one that brings leads.",
        ],
      },
    ],
  },
  {
    slug: "how-search-engines-read-a-page",
    title: "How search engines and browsers read your page",
    description: "Semantic HTML, one clear H1, heading order, titles, meta tags, alt text and structured data, explained without jargon.",
    published: "2026-12-13",
    updated: "2026-12-13",
    minutes: 7,
    tags: ["Semantic HTML", "Headings", "Meta tags"],
    cover: "/notes/how-search-engines-read-a-page.webp",
    coverAlt: "A page outlined into header, main, h1, h2, image and footer, with a magnifier and the matching HTML code beside it.",
    intro: "A person sees your design. A search engine, a screen reader and an AI tool see your HTML. If the HTML says what each part of the page is, all three understand it. If it's a pile of boxes, they have to guess.",
    blocks: [
      {
        h: "Landmarks: tell the page what each part is",
        p: [
          "HTML has elements that describe their role: header for the top of the page, nav for menus, main for the content, article for a self-contained piece, section for a themed part, aside for side notes and footer for the bottom. Using them costs nothing and gives every reader a map of the page.",
        ],
      },
      {
        h: "Headings: one H1, then a clear outline",
        p: [
          "Headings are the table of contents of your page. The H1 says what the whole page is about; H2s are its main sections; H3s sit inside an H2, and so on down to H6.",
          "How many of each? There is no magic number. Google has said a page with more than one H1 can still work, but one clear H1 per page is the simplest and clearest, and it's what I use. After that, use as many H2s and H3s as the content needs, and don't skip levels (no H4 straight under an H2). Never pick a heading level for its size; style it with CSS instead.",
        ],
      },
      {
        h: "The title and the meta description",
        list: [
          "The title tag is the blue link in search results. Make it unique per page, lead with the topic, and keep it to roughly 50–60 characters so it isn't cut off.",
          "The meta description is the grey text under it. It isn't a ranking factor, but a clear, specific one (around 150–160 characters) gets more clicks.",
          "The meta keywords tag is ignored by Google and has been for years. Put your keywords in real headings and text instead.",
          "Add Open Graph tags so the page looks right when it's shared on LinkedIn, WhatsApp or Slack.",
        ],
      },
      {
        h: "Images, links and language",
        list: [
          "Give images that carry meaning alt text that says what's in them; leave it empty for pure decoration. Set their width and height so the page doesn't jump while loading.",
          "Write link text that says where it goes (\"see the Fields Data Recovery case study\", not \"click here\").",
          "Set the page language (lang=\"en\") and a canonical URL, so search engines know which address is the real one.",
        ],
      },
      {
        h: "Structured data: facts in a form machines trust",
        p: [
          "Structured data is a small block of JSON-LD that states facts in schema.org terms: this is a Person, this is an Organization, this is an Article written by this person on this date. Search engines use it to understand the page and can show richer results from it. AI tools read it too. This site uses it for me, my work, each case study and each note.",
        ],
      },
      {
        h: "Accessibility and SEO want the same thing",
        p: [
          "Almost everything above also helps people using screen readers or keyboards: real headings, landmarks, alt text, descriptive links, good contrast. When a page is built for everyone, it's also built for search.",
        ],
      },
    ],
  },
  {
    slug: "seo-and-performance-habits",
    title: "Built to bring leads: the SEO and performance habits I follow",
    description: "The rendering, speed and content habits behind sites that rank and convert, with numbers from client work.",
    published: "2026-12-13",
    updated: "2026-12-13",
    minutes: 6,
    tags: ["Performance", "Next.js", "SEO"],
    cover: "/notes/seo-and-performance-habits.webp",
    coverAlt: "Four Lighthouse-style score rings and a bar for each Core Web Vital with its target: LCP under 2.5 s, INP under 200 ms, CLS under 0.1.",
    intro: "A website should work for the business even when no one is looking at it. That means being found, loading fast and making the next step obvious. These are the habits I bring to every build.",
    blocks: [
      {
        h: "Pick the right rendering for each page",
        p: [
          "With Next.js, each page can be built ahead of time (SSG), rebuilt in the background on a schedule (ISR) or rendered on each request (SSR). Service pages that rarely change are built ahead and served instantly; pages with live data are rendered when needed. The result is real HTML that search engines can read straight away, without waiting for JavaScript.",
          "Moving legacy React apps to Next.js this way took mobile Lighthouse scores from about 50 to 80–90, and fixed page indexing problems at the same time.",
        ],
      },
      {
        h: "Treat Core Web Vitals as a habit, not a fix",
        list: [
          "LCP (how fast the main content shows): under 2.5 s. Compress and size images, preload the hero image, self-host fonts.",
          "INP (how fast the page reacts): under 200 ms. Ship less JavaScript and split it so each page loads only what it needs.",
          "CLS (how much the page jumps): under 0.1. Reserve space for images, embeds and fonts before they load.",
        ],
      },
      {
        h: "Write for the question people actually ask",
        p: [
          "Search Console shows the searches that already bring people to you. I use those words in headings and answers, give each service its own page, and link related pages to each other so both people and crawlers can move through the site.",
          "Structured data, a sitemap and a clean robots.txt make sure none of it is missed. On the legal-service sites at MOBO Media, this work brought about 26–30% more traffic.",
        ],
      },
      {
        h: "Make the next step obvious",
        list: [
          "One main action per page, visible without scrolling on a phone.",
          "Short forms that say what happens next, with errors explained next to the field.",
          "Every enquiry tracked as a key event, so you can see which pages bring work.",
        ],
      },
      {
        h: "Make it readable for AI tools too",
        p: [
          "This site also publishes an llms.txt file: a plain-text summary of who I am and what I've built, following a proposed standard (llmstxt.org) for AI assistants. It's not an official search engine requirement, and no tool is obliged to use it, but it costs little and states the facts in one clean place. Together with structured data and plainly written pages, it gives AI answers the best chance of getting you right.",
        ],
      },
    ],
  },
];

export const getNote = (slug: string) => notes.find((n) => n.slug === slug);

/** Questions clients ask, answered plainly. Also published as FAQPage structured data. */
export const faqs: [string, string][] = [
  ["Can you promise my site will rank first on Google?", "No one honestly can. What I can do is build the site so search engines can read and trust it, set up Search Console and analytics, and show you what people search for, so every improvement is based on real data."],
  ["My site was built with an AI tool. Can you help?", "Yes. I audit it for the things AI builders usually skip: indexing, headings and meta tags, structured data, speed on phones, analytics and consent. Then I fix them, or hand you a clear list."],
  ["What do you set up after launch?", "Google Search Console and Bing Webmaster Tools, a submitted sitemap, a checked robots.txt, indexing requests for key pages, GA4 with key events (through Tag Manager if useful), consent for UK and EU visitors, and a speed check on real phones."],
  ["How do you make a site fast?", "The right rendering per page (SSG, ISR or SSR in Next.js), optimised and correctly sized images, self-hosted fonts and less JavaScript. Moving legacy React apps to Next.js took mobile Lighthouse scores from about 50 to 80–90."],
  ["What is llms.txt, and do I need one?", "It's a plain-text summary of your site for AI assistants, following a proposed standard (llmstxt.org). It isn't required by Google or any search engine, but it's quick to add and keeps your key facts in one clean place. This site has one."],
  ["Do you work with clients outside India?", "Yes. Most of my work has been for clients in the UK, EU and US. I'm based in Chennai and usually online 7:00–23:00 IST, which overlaps with UK and European working hours."],
  ["What do you build with?", "React and Next.js with TypeScript for sites and portals, Tailwind CSS or SCSS for styling, and Shopify, Magento, CS-Cart or OpenCart for online stores."],
];
