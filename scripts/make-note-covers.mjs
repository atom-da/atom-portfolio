/**
 * Draws the cover picture for each note (public/notes/<slug>.webp, 1600 × 1000): a small designed
 * illustration of the note's topic, in the site's fonts. Drawn, not photographed, so there is nothing
 * to license. The title is not on the picture: the page sets it as real text.
 *
 *   node scripts/make-note-covers.mjs              (all)
 *   node scripts/make-note-covers.mjs <slug> ...   (only those)
 *
 * Needs Chrome or Edge installed (renders the HTML headless). Set CHROME_PATH to use another browser.
 */
import { spawn } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import sharp from "sharp";

const f = (p) => pathToFileURL(resolve(p)).href;

const tick = `<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>`;

/** Each cover: ground colours, a topic label, and the drawing. */
const covers = [
  {
    slug: "three-eras-of-being-found",
    bg: "#FF5A1F", fg: "#1A100B", label: "Three eras",
    art: `
      <div class="era e1"><div class="win"><i></i><i></i><i></i></div><div class="pad">
        <div class="ln w60 dark"></div><div class="ln w90"></div><div class="ln w80"></div><div class="box"></div><div class="ln w70"></div>
      </div><span class="yr">Online</span></div>
      <div class="era e2"><div class="win"><i></i><i></i><i></i></div><div class="pad">
        <div class="search"><b></b></div>
        ${[1, 2, 3].map(() => `<div class="res"><div class="ln w50 link"></div><div class="ln w90"></div><div class="ln w70"></div></div>`).join("")}
      </div><span class="yr">Search</span></div>
      <div class="era e3"><div class="win"><i></i><i></i><i></i></div><div class="pad">
        <div class="ask">Who can build a fast site for my firm?</div>
        <div class="ans"><div class="ln w90"></div><div class="ln w80"></div><div class="ln w60"></div>
          <div class="src"><span>1</span><span>2</span><span>3</span></div></div>
      </div><span class="yr">AI answers</span></div>
      <div class="arrow a1"></div><div class="arrow a2"></div>`,
  },
  {
    slug: "after-launch-checklist",
    bg: "#0F2E24", fg: "#F3F7F1", label: "After launch",
    art: `
      <div class="check">
        <p class="ck-h">Launch checklist</p>
        ${["Search Console verified", "Sitemap submitted", "GA4 receiving data", "Pages indexed", "Redirects checked"].map((t, i) => `<div class="ck ${i < 4 ? "on" : ""}"><span class="bx">${i < 4 ? tick : ""}</span>${t}</div>`).join("")}
      </div>
      <div class="chart">
        <p class="ck-h">Clicks from search</p>
        <svg viewBox="0 0 560 300" width="560" height="300"><defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFC83D" stop-opacity=".45"/><stop offset="1" stop-color="#FFC83D" stop-opacity="0"/></linearGradient></defs>
          <path d="M0 270 C80 265 120 260 170 250 S260 210 300 200 S400 120 450 95 S530 40 560 30 L560 300 L0 300Z" fill="url(#g)"/>
          <path d="M0 270 C80 265 120 260 170 250 S260 210 300 200 S400 120 450 95 S530 40 560 30" fill="none" stroke="#FFC83D" stroke-width="6" stroke-linecap="round"/>
          <circle cx="560" cy="30" r="12" fill="#FFC83D"/></svg>
        <div class="axis"><span>Launch</span><span>Week 4</span><span>Week 12</span></div>
      </div>`,
  },
  {
    slug: "how-search-engines-read-a-page",
    bg: "#101A33", fg: "#EEF2FF", label: "How pages are read",
    art: `
      <div class="wire">
        <div class="tag t-header"><em>&lt;header&gt;</em><span class="ln w30"></span><span class="ln w40 r"></span></div>
        <div class="tag t-main"><em>&lt;main&gt;</em>
          <div class="tag t-h1"><em>&lt;h1&gt;</em><span class="ln w70 big"></span></div>
          <div class="tag t-h2"><em>&lt;h2&gt;</em><span class="ln w50"></span></div>
          <div class="row"><div class="tag t-img"><em>&lt;img alt&gt;</em></div><div class="col"><span class="ln w90"></span><span class="ln w80"></span><span class="ln w70"></span></div></div>
        </div>
        <div class="tag t-footer"><em>&lt;footer&gt;</em><span class="ln w40"></span></div>
      </div>
      <div class="code">
        <p><i>1</i><s>&lt;title&gt;</s>Data recovery in London<s>&lt;/title&gt;</s></p>
        <p><i>2</i><s>&lt;meta</s> <u>name</u>="description" …<s>&gt;</s></p>
        <p><i>3</i><s>&lt;h1&gt;</s>Recover lost data<s>&lt;/h1&gt;</s></p>
        <p><i>4</i>&nbsp;&nbsp;<s>&lt;h2&gt;</s>How it works<s>&lt;/h2&gt;</s></p>
        <p><i>5</i>&nbsp;&nbsp;<s>&lt;h2&gt;</s>Prices<s>&lt;/h2&gt;</s></p>
        <p><i>6</i><s>&lt;img</s> <u>alt</u>="Engineer at a clean bench"<s>&gt;</s></p>
      </div>
      <div class="lens"></div>`,
  },
  {
    slug: "seo-and-performance-habits",
    bg: "#F3ECE2", fg: "#1D1A17", label: "Speed and search",
    art: `
      <div class="gauges">
        ${[["Performance", 92], ["Accessibility", 98], ["Best practices", 96], ["SEO", 100]].map(([n, v]) => `<div class="g"><div class="ring" style="--v:${v}"><span>${v}</span></div><p>${n}</p></div>`).join("")}
      </div>
      <div class="vitals">
        ${[["LCP", "under 2.5 s", 72], ["INP", "under 200 ms", 64], ["CLS", "under 0.1", 80]].map(([k, v, w]) => `<div class="v"><b>${k}</b><span class="bar"><span style="width:${w}%"></span></span><em>${v}</em></div>`).join("")}
      </div>`,
  },
  {
    slug: "analytics-with-consent",
    bg: "#1D1A17", fg: "#F3ECE2", label: "Consent first",
    art: `
      <div class="check">
        <p class="ck-h">Before any tracking</p>
        ${["Nothing loads before Yes", "Consent Mode v2 sent", "Ad signals stay off", "Every tag needs consent", "Withdraw deletes cookies"].map((t) => `<div class="ck on"><span class="bx">${tick}</span>${t}</div>`).join("")}
      </div>
      <div class="chart">
        <p class="ck-h">The order</p>
        <svg viewBox="0 0 560 300" width="560" height="300" font-family="O" font-weight="600" font-size="26">
          ${[["Yes", 0, "#FF5A1F", "#1A100B"], ["Consent Mode", 75, "#F3F7F1", "#0F2E24"], ["Tag Manager", 150, "#F3F7F1", "#0F2E24"], ["Analytics", 225, "#FFC83D", "#1A100B"]].map(([t, y, bg, c]) => `<rect x="60" y="${y}" width="440" height="56" rx="16" fill="${bg}"/><text x="280" y="${y + 37}" text-anchor="middle" fill="${c}">${t}</text>`).join("")}
        </svg>
      </div>`,
  },
  {
    slug: "fast-3d-hero",
    bg: "#F3ECE2", fg: "#1D1A17", label: "Fast 3D",
    art: `
      <div class="gauges two">
        <div class="g"><div class="ring" style="--v:76;--c:#E8590C"><span style="color:#C2410C">76</span></div><p>Before</p></div>
        <div class="g"><div class="ring" style="--v:100"><span>100</span></div><p>After</p></div>
      </div>
      <div class="vitals">
        ${[["TBT", "605 \u2192 27 ms", 96], ["LCP", "0.33 s", 88], ["CLS", "0", 100]].map(([k, v, w]) => `<div class="v"><b>${k}</b><span class="bar"><span style="width:${w}%"></span></span><em>${v}</em></div>`).join("")}
      </div>`,
  },
];

function page(c) {
  return `<!doctype html><html><head><meta charset="utf-8"><style>
@font-face { font-family: B; src: url('${f("src/app/fonts/bricolage-grotesque.woff2")}'); font-weight: 200 800; }
@font-face { font-family: O; src: url('${f("src/app/fonts/onest.woff2")}'); font-weight: 100 900; }
@font-face { font-family: M; src: url('${f("src/app/fonts/dm-mono-500.woff2")}'); }
* { box-sizing: border-box; margin: 0; }
html, body { width: 1600px; height: 1000px; overflow: hidden; }
body { background: ${c.bg}; color: ${c.fg}; font-family: O; position: relative; }
.grid { position: absolute; inset: 0; background-image: linear-gradient(color-mix(in srgb, ${c.fg} 8%, transparent) 1px, transparent 1px), linear-gradient(90deg, color-mix(in srgb, ${c.fg} 8%, transparent) 1px, transparent 1px); background-size: 80px 80px; -webkit-mask-image: radial-gradient(ellipse at 50% 50%, #000 20%, transparent 75%); }
.label { position: absolute; left: 72px; top: 64px; font: 500 22px/1 M; letter-spacing: .1em; text-transform: uppercase; display: flex; align-items: center; gap: 14px; }
.label b { width: 14px; height: 14px; border-radius: 50%; background: currentColor; }
.ln { display: block; height: 14px; border-radius: 8px; background: #D9D3CC; margin-top: 14px; }
.w30{width:30%}.w40{width:40%}.w50{width:50%}.w60{width:60%}.w70{width:70%}.w80{width:80%}.w90{width:90%}
.win { height: 40px; display: flex; gap: 9px; align-items: center; padding: 0 18px; background: #EFEAE4; }
.win i { width: 12px; height: 12px; border-radius: 50%; background: #CFC7BE; }

/* Eras */
.era { position: absolute; width: 400px; height: 500px; border-radius: 24px; background: #FFFDF9; overflow: hidden; box-shadow: 0 50px 90px -30px rgb(60 20 0 / .55); color: #1A100B; }
.era .pad { padding: 30px; }
.era .yr { position: absolute; left: 30px; bottom: 26px; font: 700 40px/1 B; letter-spacing: -.04em; }
.e1 { left: 110px; top: 270px; transform: rotate(-6deg); }
.e2 { left: 600px; top: 220px; transform: rotate(1deg); }
.e3 { left: 1090px; top: 250px; transform: rotate(6deg); }
.e1 .dark { background: #8C8279; height: 22px; } .e1 .box { height: 120px; border-radius: 10px; background: #ECE6DF; margin-top: 18px; }
.search { height: 52px; border-radius: 30px; border: 3px solid #E2DBD3; position: relative; margin-bottom: 10px; }
.search b { position: absolute; right: 16px; top: 12px; width: 20px; height: 20px; border-radius: 50%; border: 3px solid #FF5A1F; }
.res { margin-top: 18px; } .res .ln { margin-top: 8px; height: 11px; } .res .link { background: #3D6FE0; height: 14px; }
.ask { margin-left: auto; width: 82%; background: #1A100B; color: #fff; border-radius: 20px 20px 4px 20px; padding: 16px 20px; font: 500 20px/1.3 O; }
.ans { margin-top: 18px; width: 92%; background: #FFF0E8; border-radius: 20px 20px 20px 4px; padding: 6px 20px 20px; }
.ans .ln { background: #F2C4AE; }
.src { display: flex; gap: 8px; margin-top: 16px; } .src span { width: 34px; height: 34px; border-radius: 50%; background: #FF5A1F; color: #fff; display: grid; place-items: center; font: 600 16px/1 M; }
.arrow { position: absolute; top: 500px; width: 60px; height: 4px; background: #1A100B; border-radius: 4px; z-index: 5; }
.arrow::after { content: ""; position: absolute; right: -2px; top: -8px; width: 16px; height: 16px; border-right: 4px solid #1A100B; border-top: 4px solid #1A100B; transform: rotate(45deg); }
.a1 { left: 525px; } .a2 { left: 1015px; }

/* Checklist */
.check { position: absolute; left: 130px; top: 200px; width: 640px; padding: 44px; border-radius: 28px; background: #F3F7F1; color: #0F2E24; transform: rotate(-3deg); box-shadow: 0 50px 100px -30px rgb(0 0 0 / .6); }
.ck-h { font: 500 20px/1 M; letter-spacing: .08em; text-transform: uppercase; opacity: .6; margin-bottom: 16px; }
.ck { display: flex; align-items: center; gap: 20px; padding: 20px 0; border-top: 2px solid #DCE5DC; font: 600 30px/1.1 O; letter-spacing: -.01em; }
.bx { width: 46px; height: 46px; border-radius: 12px; border: 3px solid #B9C8BC; display: grid; place-items: center; flex: none; }
.ck.on .bx { background: #1F8A5B; border-color: #1F8A5B; color: #fff; }
.ck:not(.on) { opacity: .55; }
.chart { position: absolute; right: 120px; top: 300px; width: 660px; padding: 44px 50px 36px; border-radius: 28px; background: #163F31; transform: rotate(3deg); box-shadow: 0 50px 100px -30px rgb(0 0 0 / .6); }
.chart .ck-h { color: #F3F7F1; }
.axis { display: flex; justify-content: space-between; font: 500 18px/1 M; opacity: .6; margin-top: 14px; }

/* Read a page */
.wire { position: absolute; left: 110px; top: 170px; width: 700px; padding: 26px; border-radius: 26px; background: #F6F7FB; color: #101A33; transform: rotate(-3deg); box-shadow: 0 50px 100px -30px rgb(0 0 0 / .7); }
.tag { position: relative; border: 3px dashed #9AA8CC; border-radius: 14px; padding: 30px 20px 18px; margin-top: 18px; }
.tag:first-child { margin-top: 0; }
.tag em { position: absolute; left: 14px; top: -16px; font: 500 18px/1 M; font-style: normal; background: #3D5BD9; color: #fff; padding: 7px 10px; border-radius: 8px; }
.t-header { display: flex; justify-content: space-between; align-items: center; gap: 20px; } .t-header .ln { margin: 0; }
.t-h1 { border-color: #FF5A1F; } .t-h1 em { background: #FF5A1F; } .big { height: 30px !important; background: #101A33 !important; }
.row { display: flex; gap: 20px; margin-top: 18px; } .t-img { width: 220px; height: 150px; margin: 0; background: #DCE3F5; } .col { flex: 1; } .col .ln { background: #C9D1E6; }
.wire .ln { background: #C9D1E6; }
.code { position: absolute; right: 100px; top: 430px; width: 700px; padding: 34px 36px; border-radius: 24px; background: #0A1022; border: 2px solid #26345C; transform: rotate(3deg); box-shadow: 0 50px 100px -30px rgb(0 0 0 / .8); font: 500 24px/1.9 M; color: #DDE4FF; }
.code i { display: inline-block; width: 38px; color: #56628A; font-style: normal; } .code s { text-decoration: none; color: #FF8A5C; } .code u { text-decoration: none; color: #8FB1FF; }
.lens { position: absolute; left: 600px; top: 100px; width: 230px; height: 230px; border-radius: 50%; border: 14px solid #FF5A1F; background: rgb(255 255 255 / .08); backdrop-filter: blur(1px) saturate(1.4); }
.lens::after { content: ""; position: absolute; width: 120px; height: 22px; border-radius: 12px; background: #FF5A1F; right: -96px; bottom: -40px; transform: rotate(45deg); }

/* Performance */
.gauges { position: absolute; left: 90px; right: 90px; top: 210px; display: flex; justify-content: space-between; }
.gauges.two { left: 360px; right: 360px; }
.g { width: 320px; padding: 40px 0 34px; border-radius: 28px; background: #FFFDF9; text-align: center; box-shadow: 0 40px 80px -36px rgb(60 30 10 / .45); }
.g:nth-child(odd) { transform: rotate(-2deg); } .g:nth-child(even) { transform: rotate(2deg) translateY(20px); }
.ring { --c: #0C9D5B; width: 190px; height: 190px; margin: 0 auto; border-radius: 50%; display: grid; place-items: center; background: conic-gradient(var(--c) calc(var(--v) * 1%), #E3F4EA 0); }
.ring span { width: 150px; height: 150px; border-radius: 50%; background: #FFFDF9; display: grid; place-items: center; font: 700 64px/1 B; color: #0C7A47; letter-spacing: -.04em; }
.g p { margin-top: 22px; font: 600 26px/1 O; }
.vitals { position: absolute; left: 160px; right: 160px; bottom: 110px; padding: 34px 44px; border-radius: 26px; background: #1D1A17; color: #F3ECE2; display: grid; gap: 22px; box-shadow: 0 40px 80px -36px rgb(0 0 0 / .5); }
.v { display: grid; grid-template-columns: 90px 1fr 200px; align-items: center; gap: 26px; font: 500 24px/1 M; }
.v b { font: 700 30px/1 B; color: #FF5A1F; }
.v .bar { height: 16px; border-radius: 10px; background: #3A332D; overflow: hidden; } .v .bar span { display: block; height: 100%; border-radius: 10px; background: #0C9D5B; }
.v em { font-style: normal; text-align: right; opacity: .8; }
</style></head><body>
<div class="grid"></div>
<p class="label"><b></b>${c.label}</p>
${c.art}
</body></html>`;
}

const only = process.argv.slice(2);
const todo = only.length ? covers.filter((c) => only.includes(c.slug)) : covers;
const PORT = 9336;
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
const work = mkdtempSync(join(tmpdir(), "covers-"));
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
  mkdirSync("public/notes", { recursive: true });
  await send("Emulation.setDeviceMetricsOverride", { width: 1600, height: 1000, deviceScaleFactor: 1, mobile: false });
  for (const c of todo) {
    const file = join(work, `${c.slug}.html`);
    writeFileSync(file, page(c));
    await send("Page.navigate", { url: pathToFileURL(file).href });
    await sleep(400);
    await send("Runtime.evaluate", { expression: "document.fonts.ready.then(() => new Promise((r) => setTimeout(r, 300)))", awaitPromise: true });
    const s = await send("Page.captureScreenshot", { format: "png" });
    const out = `public/notes/${c.slug}.webp`;
    await sharp(Buffer.from(s.data, "base64")).webp({ quality: 84, effort: 5 }).toFile(out);
    console.log("ok", out);
  }
  ws.close();
} finally {
  proc.kill();
  await sleep(500);
  rmSync(work, { recursive: true, force: true });
}
