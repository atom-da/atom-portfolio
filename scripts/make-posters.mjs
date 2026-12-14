/**
 * Designs the project thumbnails ("posters") from the site screenshots: each project on its own brand
 * colour, the screenshots in their real colours, tilted in a browser and a phone, the name set big
 * in Bricolage, with the company, years, stack and headline number. One template, two shapes:
 *   public/work/art/<slug>.webp        1600 × 1000, for cards, the grid, dialogs and case pages
 *   public/work/art/<slug>-tall.webp   1000 × 1500, for phones (cards and the intro reel)
 *
 * Run after scripts/capture-sites.mjs (it reads the screenshots in public/work/):
 *   node scripts/make-posters.mjs            (all)
 *   node scripts/make-posters.mjs cakeco     (only the slugs you name)
 * Change a project's colours or words in the `posters` list below.
 *
 * Needs Chrome or Edge installed (it renders the HTML headless). Set CHROME_PATH to use another browser.
 */
import { spawn } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import sharp from "sharp";

const f = (p) => pathToFileURL(resolve(p)).href;
const shot = (s) => (existsSync(`public/work/${s}.webp`) ? f(`public/work/${s}.webp`) : null);

/**
 * bg / fg / ac: ground, text and accent. tone: the colour the screenshots are washed in.
 * by: who it was built for or at. tags: the stack. stat: the headline number, if there is one.
 */
export const posters = [
  { slug: "fields-data-recovery", name: "Fields Data Recovery", shot: "fields-data-recovery", by: "MOBO Media · 2021–2026", kind: "Next.js · 23 regions", tags: ["Next.js", "SSG · ISR · SSR", "Structured data"], stat: ["98", "Lighthouse mobile"], bg: "#0A2A57", fg: "#FFFFFF", ac: "#FF7A1A", tone: "#1B4E9B" },
  { slug: "quickie-divorce", name: "Quickie Divorce", shot: "quickie-divorce", by: "MOBO Media · Legal services", kind: "Next.js", tags: ["Next.js", "Login journeys", "Tracking"], stat: ["+30%", "Search traffic"], bg: "#FF6A13", fg: "#1A1410", ac: "#1A1410", tone: "#FF8A3D" },
  { slug: "prenup-online", name: "Prenup Online", shot: "prenup-online", by: "MOBO Media · Legal services", kind: "Next.js", tags: ["Next.js", "SEO first", "Performance"], stat: ["98/100", "Lighthouse"], bg: "#F6EEE3", fg: "#1D1A17", ac: "#E5702A", tone: "#E9B48A" },
  { slug: "endeavour-law", name: "Endeavour Law", shot: "endeavour-law", by: "MOBO Media · Law firm", kind: "Next.js", tags: ["Next.js", "Client tracker", "SEO"], bg: "#4E1128", fg: "#FFF4EE", ac: "#F3B48C", tone: "#8E2A4E" },
  { slug: "partner-portal", name: "Fields Partner Portal", shot: "fields-partner", by: "MOBO Media · Built from scratch", kind: "Next.js · Salesforce data", tags: ["Next.js", "REST APIs", "Salesforce data"], bg: "#101C33", fg: "#FFFFFF", ac: "#F7941D", tone: "#24407A" },
  { slug: "storefronts", name: "Storefronts", shots: ["time4diamonds", "cakeco", "supply-life", "butlon"], by: "Bugtreat + MOBO Media", kind: "Shopify · Magento · more", tags: ["Shopify (Liquid)", "Magento", "CS-Cart", "OpenCart"], stat: ["20+", "Stores themed"], bg: "#151210", fg: "#FFFFFF", ac: "#FF5A1F", tone: "#FF5A1F" },
  { slug: "familia-studio", name: "Familia Studio", shot: "familia-studio", by: "My own venture · Live", kind: "Storefront · Community · Discord bot", tags: ["Next.js", "Storefront", "Discord bot"], bg: "#0A0A0A", fg: "#FFFFFF", ac: "#FFC83D", tone: "#FFC83D" },
  { slug: "fields-data-recovery-us", name: "Fields Data Recovery US", shot: "fields-data-recovery-us", by: "MOBO Media", kind: "Next.js · data recovery", tags: ["Next.js", "US region"], bg: "#0E3A72", fg: "#FFFFFF", ac: "#FF8A2A", tone: "#2A62B0" },
  { slug: "fields-analytics", name: "Fields Analytics", shot: "fields-analytics", by: "MOBO Media", kind: "Next.js · careers site", tags: ["Next.js", "Careers"], bg: "#12352A", fg: "#FFFFFF", ac: "#F5A524", tone: "#2E6B54" },
  { slug: "fields-associates", name: "Fields Associates", shot: "fields-associates", by: "MOBO Media", kind: "Next.js · digital forensics", tags: ["Next.js", "Forensics"], bg: "#0F4C81", fg: "#FFFFFF", ac: "#F28C28", tone: "#2D79BE" },
  { slug: "endeavour-tracker", name: "Endeavour Law Tracker", shot: "endeavour-tracker", by: "MOBO Media", kind: "Next.js · client area", tags: ["Next.js", "Client login"], bg: "#2F0B1B", fg: "#FFF4EE", ac: "#E9A6C0", tone: "#7A2446" },
  { slug: "time4diamonds", name: "Time 4 Diamonds", shot: "time4diamonds", by: "Bugtreat · Shopify", kind: "Shopify · luxury watches", tags: ["Shopify", "Liquid"], bg: "#0D3328", fg: "#F7EFDD", ac: "#D9B26F", tone: "#1F6B54" },
  { slug: "cakeco", name: "CakeCo", shot: "cakeco", by: "MOBO Media · Shopify", kind: "Shopify · cake delivery", tags: ["Shopify", "Sections", "Metafields"], bg: "#F4E3D3", fg: "#2A1A12", ac: "#C8553D", tone: "#D9946B" },
  { slug: "supply-life", name: "Supply Life", shot: "supply-life", by: "MOBO Media · Shopify", kind: "Shopify · intolerance tests", tags: ["Shopify", "Liquid"], bg: "#FFC72C", fg: "#141414", ac: "#1A3D8F", tone: "#FFD45E" },
  { slug: "repair-parts-usa", name: "Repair Parts USA", shot: "repair-parts-usa", by: "Bugtreat · Shopify", kind: "Shopify · wholesale parts", tags: ["Shopify", "Wholesale"], bg: "#0B57E3", fg: "#FFFFFF", ac: "#FFD23F", tone: "#3D7DF0" },
  { slug: "tiles-universe", name: "Tiles Universe", shot: "tiles-universe", by: "MOBO Media · Shopify", kind: "Shopify · tiles", tags: ["Shopify", "Liquid"], bg: "#0E3442", fg: "#FFFFFF", ac: "#E6007E", tone: "#0E3442" },
  { slug: "clean-break", name: "Clean Break", shot: "clean-break", by: "MOBO Media · Legal services", kind: "Next.js", tags: ["Next.js", "Legal services"], bg: "#1D5AA6", fg: "#FFFFFF", ac: "#F2B33D", tone: "#1D5AA6" },
  { slug: "butlon", name: "Butlon", shot: "butlon", by: "Bugtreat · Online groceries", kind: "Next.js", tags: ["Next.js", "E-commerce"], bg: "#0A8FD6", fg: "#FFFFFF", ac: "#FF8A00", tone: "#0A8FD6" },
  { slug: "one-box-office", name: "1BoxOffice", art: "tickets", by: "Bugtreat · Football tickets", kind: "", tags: ["E-commerce", "Ticket search", "2018–2021"], bg: "#0E2A1F", fg: "#FFFFFF", ac: "#E8343A", tone: "#E8343A" },
];

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;");

function page(p) {
  const desk = p.shot ? shot(p.shot) : null;
  const phone = p.shot ? shot(`${p.shot}-m`) : null;
  const fan = (p.shots ?? []).map(shot).filter(Boolean);
  const media = fan.length
    ? `<div class="fan">${fan.map((u, i) => `<div class="card c${i}"><div class="bar"><i></i><i></i><i></i></div><div class="img" style="background-image:url('${u}')"></div><div class="wash"></div></div>`).join("")}</div>`
    : desk
      ? `<div class="browser"><div class="bar"><i></i><i></i><i></i><span></span></div><div class="img" style="background-image:url('${desk}')"></div><div class="wash"></div></div>
         ${phone ? `<div class="phone"><div class="img" style="background-image:url('${phone}')"></div><div class="wash"></div></div>` : ""}`
      : p.art === "tickets"
        ? `<div class="pitch"></div><div class="tix">${[["MATCH DAY", "BLOCK 112 · ROW F · SEAT 18"], ["CUP FINAL", "BLOCK 204 · ROW B · SEAT 7"], ["DERBY", "BLOCK 09 · ROW K · SEAT 31"]].map(([a, b], i) => `<div class="tix-card t${i}"><span class="tix-top">ADMIT ONE</span><strong>${a}</strong><span class="tix-seat">${b}</span><span class="tix-stub"></span></div>`).join("")}</div>`
        : `<div class="tiles">${Array.from({ length: 24 }, (_, i) => `<b style="opacity:${0.25 + ((i * 37) % 60) / 100}"></b>`).join("")}</div>`;
  return `<!doctype html><html><head><meta charset="utf-8"><style>
@font-face { font-family: B; src: url('${f("src/app/fonts/bricolage-grotesque.woff2")}'); font-weight: 200 800; }
@font-face { font-family: O; src: url('${f("src/app/fonts/onest.woff2")}'); font-weight: 100 900; }
@font-face { font-family: M; src: url('${f("src/app/fonts/dm-mono-500.woff2")}'); }
* { box-sizing: border-box; margin: 0; }
html, body { width: 100%; height: 100%; overflow: hidden; }
body { --bg: ${p.bg}; --fg: ${p.fg}; --ac: ${p.ac}; --tone: ${p.tone}; background: var(--bg); color: var(--fg); font-family: O; position: relative; }
.grid { position: absolute; inset: 0; background-image: linear-gradient(color-mix(in srgb, var(--fg) 7%, transparent) 1px, transparent 1px), linear-gradient(90deg, color-mix(in srgb, var(--fg) 7%, transparent) 1px, transparent 1px); background-size: 80px 80px; -webkit-mask-image: radial-gradient(ellipse at 75% 40%, #000 10%, transparent 70%); }
.glow { position: absolute; width: 1100px; height: 1100px; right: -300px; top: -420px; border-radius: 50%; background: radial-gradient(circle, color-mix(in srgb, var(--ac) 45%, transparent), transparent 62%); }
.ring { position: absolute; width: 760px; height: 760px; right: -120px; top: 90px; border-radius: 50%; border: 2px solid color-mix(in srgb, var(--fg) 14%, transparent); }
.top { position: absolute; left: 80px; right: 80px; top: 64px; display: flex; justify-content: space-between; font: 500 20px/1 M; letter-spacing: .08em; text-transform: uppercase; color: color-mix(in srgb, var(--fg) 75%, transparent); z-index: 5; }
.top b { display: inline-block; width: 14px; height: 14px; border-radius: 50%; background: var(--ac); margin-right: 14px; vertical-align: -1px; }
.name { position: absolute; left: 76px; top: 150px; width: 560px; z-index: 6; font: 700 124px/.88 B; text-shadow: 0 2px 30px color-mix(in srgb, var(--bg) 60%, transparent); letter-spacing: -.055em; text-wrap: balance; }
.name::after { content: ""; display: block; width: 120px; height: 10px; border-radius: 6px; background: var(--ac); margin-top: 34px; }
.tags { position: absolute; left: 80px; bottom: 74px; display: flex; gap: 12px; z-index: 6; }
.tags span { font: 500 20px/1 O; padding: 13px 22px; border-radius: 999px; border: 2px solid color-mix(in srgb, var(--fg) 30%, transparent); background: color-mix(in srgb, var(--bg) 70%, transparent); }
.stat { position: absolute; z-index: 7; right: 400px; bottom: 70px; width: 210px; height: 210px; border-radius: 50%; background: var(--ac); color: var(--bg); display: grid; place-content: center; text-align: center; transform: rotate(-8deg); box-shadow: 0 30px 60px -20px rgb(0 0 0 / .5); }
.stat strong { font-family: B; font-weight: 800; line-height: 1; letter-spacing: -.05em; }
.stat small { font: 600 18px/1.2 O; margin-top: 8px; max-width: 170px; }
.bar { height: 34px; display: flex; align-items: center; gap: 8px; padding: 0 16px; background: color-mix(in srgb, var(--bg) 82%, var(--fg)); }
.bar i { width: 11px; height: 11px; border-radius: 50%; background: color-mix(in srgb, var(--fg) 30%, transparent); }
.bar span { margin-left: 16px; width: 260px; height: 16px; border-radius: 9px; background: color-mix(in srgb, var(--fg) 14%, transparent); }
.img { position: absolute; inset: 34px 0 0; background-size: cover; background-position: top center; }
.phone .img { inset: 9px; border-radius: 28px; }
/* The phone: a dark bezel with a gap round the screen and a camera pill, so the screenshot never touches the edge. */
.phone::after { content: ""; position: absolute; z-index: 2; left: 50%; top: 18px; width: 64px; height: 18px; margin-left: -32px; border-radius: 10px; background: #0b0908; }
.wash { display: none; }
.phone .wash { inset: 0; }
.browser { position: absolute; z-index: 3; width: 760px; height: 500px; left: 660px; top: 190px; border-radius: 20px; overflow: hidden; transform: rotate(-4deg); box-shadow: 0 60px 120px -40px rgb(0 0 0 / .65), 0 0 0 2px color-mix(in srgb, var(--fg) 12%, transparent); background: #fff; }
.phone { position: absolute; z-index: 4; width: 214px; height: 444px; right: 120px; top: 420px; border-radius: 40px; overflow: hidden; border: 3px solid color-mix(in srgb, var(--fg) 22%, #2a2522); transform: rotate(5deg); box-shadow: 0 50px 90px -30px rgb(0 0 0 / .7); background: #0b0908; }
.fan { position: absolute; inset: 0; z-index: 3; }
.fan .card { position: absolute; width: 480px; height: 320px; border-radius: 20px; overflow: hidden; background: #fff; box-shadow: 0 50px 100px -40px rgb(0 0 0 / .7); }
.fan .c0 { left: 720px; top: 160px; transform: rotate(-6deg); }
.fan .c1 { right: 96px; top: 120px; transform: rotate(5deg); }
.fan .c2 { left: 750px; top: 530px; transform: rotate(3deg); }
.fan .c3 { right: 90px; top: 550px; transform: rotate(-4deg); }
.tiles { position: absolute; right: 120px; top: 170px; z-index: 3; display: grid; grid-template-columns: repeat(6, 110px); gap: 12px; transform: rotate(-8deg); }
.tiles b { height: 110px; border-radius: 10px; background: var(--ac); }
/* 1BoxOffice: match tickets fanned over a pitch (the site is offline, so it's drawn, not screenshotted). */
.pitch { position: absolute; z-index: 2; right: 96px; top: 190px; width: 800px; height: 560px; border-radius: 28px; transform: rotate(-4deg);
  background: repeating-linear-gradient(90deg, #1C5A3C 0 98px, #1F6443 98px 196px); box-shadow: 0 60px 120px -40px rgb(0 0 0 / .7); }
.pitch::before { content: ""; position: absolute; inset: 40px; border: 4px solid rgb(255 255 255 / .55); border-radius: 6px;
  background: radial-gradient(circle at 50% 50%, transparent 86px, rgb(255 255 255 / .55) 87px 90px, transparent 91px), linear-gradient(90deg, transparent calc(50% - 2px), rgb(255 255 255 / .55) calc(50% - 2px) calc(50% + 2px), transparent calc(50% + 2px)); }
.tix { position: absolute; inset: 0; z-index: 4; }
.tix-card { position: absolute; width: 430px; height: 190px; border-radius: 18px; background: #FFFDF7; color: #14110F; padding: 26px 30px; display: flex; flex-direction: column; gap: 8px; box-shadow: 0 40px 80px -30px rgb(0 0 0 / .7);
  -webkit-mask: radial-gradient(circle at 100% 50%, transparent 18px, #000 19px) right / 51% 100% no-repeat, radial-gradient(circle at 0 50%, transparent 18px, #000 19px) left / 51% 100% no-repeat; }
.tix-card strong { font: 800 54px/1 B; letter-spacing: -.04em; }
.tix-top, .tix-seat { font: 500 16px/1 M; letter-spacing: .12em; color: var(--ac); }
.tix-seat { color: #5A524C; margin-top: auto; }
.tix-stub { position: absolute; right: 92px; top: 18px; bottom: 18px; border-left: 3px dashed #D9D1C6; }
.tix-card.t0 { right: 480px; top: 430px; transform: rotate(-8deg); }
.tix-card.t1 { right: 130px; top: 250px; transform: rotate(5deg); }
.tix-card.t2 { right: 190px; top: 560px; transform: rotate(-3deg); }

/* Tall (phones): the name on top, the pictures below, every frame fully inside a 64px margin so
   nothing is cut by the card's rounded corners. */
@media (max-aspect-ratio: 1/1) {
  .top { left: 64px; right: 64px; top: 64px; font-size: 22px; }
  .name { left: 60px; top: 140px; width: 620px; font-size: 112px; }
  .tags { left: 64px; bottom: 64px; flex-wrap: wrap; width: 870px; }
  .browser { width: 740px; height: 480px; right: 84px; left: auto; top: 590px; bottom: auto; transform: rotate(-3deg); border-radius: 20px; }
  .phone { width: 236px; height: 490px; left: 110px; right: auto; top: 800px; bottom: auto; transform: rotate(4deg); border-radius: 42px; }
  .stat { width: 200px; height: 200px; right: 64px; top: 150px; bottom: auto; }
  .stat strong { transform: scale(.88); }
  .ring { width: 640px; height: 640px; right: -160px; top: auto; bottom: 220px; }
  .glow { top: auto; bottom: -300px; }
  .fan .card { width: 400px; height: 280px; }
  .fan .c0 { left: 84px; right: auto; top: 600px; transform: rotate(-4deg); }
  .fan .c1 { left: auto; right: 84px; top: 640px; transform: rotate(3deg); }
  .fan .c2 { left: 100px; right: auto; top: 940px; transform: rotate(2deg); }
  .fan .c3 { left: auto; right: 90px; top: 970px; transform: rotate(-3deg); }
  .tiles { right: 140px; top: 640px; grid-template-columns: repeat(6, 100px); transform: rotate(-6deg); }
  .tiles b { height: 100px; }
  .pitch { width: 820px; height: 540px; right: 90px; top: 600px; bottom: auto; transform: rotate(-3deg); }
  .tix-card { width: 400px; height: 176px; }
  .tix-card strong { font-size: 48px; }
  .tix-card.t0 { right: 450px; top: 640px; } .tix-card.t1 { right: 110px; top: 790px; } .tix-card.t2 { right: 300px; top: 1000px; }
}
</style></head><body>
<div class="glow"></div><div class="grid"></div><div class="ring"></div>
<div class="top"><span><b></b>${esc(p.by)}</span></div>
${media}
<h1 class="name">${esc(p.name)}</h1>
<div class="tags">${p.tags.map((t) => `<span>${esc(t)}</span>`).join("")}</div>
${p.stat ? `<div class="stat"><strong style="font-size:${p.stat[0].length > 4 ? 56 : 78}px">${esc(p.stat[0])}</strong><small>${esc(p.stat[1])}</small></div>` : ""}
</body></html>`;
}

const only = process.argv.slice(2);
const todo = only.length ? posters.filter((p) => only.includes(p.slug)) : posters;
const PORT = 9335;
const browser = [
  process.env.CHROME_PATH,
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/usr/bin/google-chrome",
  "/usr/bin/chromium",
].find((x) => x && existsSync(x));
if (!browser) throw new Error("No Chrome or Edge found. Set CHROME_PATH to a Chromium-based browser.");
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const work = mkdtempSync(join(tmpdir(), "posters-"));
const proc = spawn(browser, ["--headless=new", `--remote-debugging-port=${PORT}`, `--user-data-dir=${join(work, "profile")}`, "--hide-scrollbars", "--allow-file-access-from-files", "about:blank"], { stdio: "ignore" });

try {
  let target;
  for (let i = 0; i < 50 && !target; i++) {
    await sleep(200);
    try { target = (await (await fetch(`http://127.0.0.1:${PORT}/json/list`)).json()).find((t) => t.type === "page"); } catch { /* not up yet */ }
  }
  if (!target) throw new Error("Browser did not start.");
  const ws = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((r, j) => { ws.onopen = r; ws.onerror = j; });
  let id = 0;
  const waiting = new Map();
  ws.onmessage = (m) => { const d = JSON.parse(m.data); waiting.get(d.id)?.(d); waiting.delete(d.id); };
  const send = (method, params = {}) => new Promise((r, j) => {
    const n = ++id;
    waiting.set(n, (d) => { if (d.error) j(new Error(`${method}: ${d.error.message}`)); else r(d.result); });
    ws.send(JSON.stringify({ id: n, method, params }));
  });
  mkdirSync("public/work/art", { recursive: true });
  for (const p of todo) {
    const file = join(work, `${p.slug}.html`);
    writeFileSync(file, page(p));
    for (const [suffix, w, h] of [["", 1600, 1000], ["-tall", 1000, 1500]]) {
      await send("Emulation.setDeviceMetricsOverride", { width: w, height: h, deviceScaleFactor: 1, mobile: false });
      await send("Page.navigate", { url: pathToFileURL(file).href });
      await sleep(400);
      await send("Runtime.evaluate", { expression: "document.fonts.ready.then(() => new Promise((r) => setTimeout(r, 300)))", awaitPromise: true });
      const s = await send("Page.captureScreenshot", { format: "png" });
      const out = `public/work/art/${p.slug}${suffix}.webp`;
      await sharp(Buffer.from(s.data, "base64")).webp({ quality: 82, effort: 5 }).toFile(out);
      console.log("ok", out);
    }
  }
  ws.close();
} finally {
  proc.kill();
  await sleep(500);
  rmSync(work, { recursive: true, force: true });
}
