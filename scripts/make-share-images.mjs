/**
 * Draws the two link-preview images from one template, in the site's light and dark theme colours,
 * with the site's own font. Run: node scripts/make-share-images.mjs
 *
 * Writes:
 *   public/og/share-light.png   1200 × 630, the Open Graph image (LinkedIn, WhatsApp, Slack, Facebook)
 *   public/og/share-dark.png    1200 × 630, the Twitter / X image
 * Which file goes where is set in src/lib/site.ts.
 *
 * Needs Chrome or Edge installed (it renders the HTML headless). Set CHROME_PATH to use another browser.
 */
import { execFileSync } from "node:child_process";
import { existsSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import sharp from "sharp";

const W = 1200;
const H = 630;

const themes = {
  light: { ground: "#FFFFFF", ink: "#1C130D", dim: "#5F5249", accent: "#CC3600", pop: "#FF5A1F", onPop: "#1C130D", sage: "#4A6B5A", stone: "#75685E", orbit: "rgba(28,19,13,.26)" },
  dark: { ground: "#0E0B09", ink: "#F8F1EA", dim: "#B9AA9D", accent: "#FF5A1F", pop: "#FF5A1F", onPop: "#0A0807", sage: "#9DBFAA", stone: "#B3A79D", orbit: "rgba(248,241,234,.24)" },
};

const font = pathToFileURL(resolve("src/app/fonts/onest.woff2")).href;
const display = pathToFileURL(resolve("src/app/fonts/bricolage-grotesque.woff2")).href;

/** The atom: three orbits, the orange nucleus and three electrons in the site's three colours. */
const atom = (t) => `
<svg width="420" height="420" viewBox="-210 -210 420 420" aria-hidden="true">
  <g fill="none" stroke="${t.orbit}" stroke-width="6">
    <ellipse rx="175" ry="66"/>
    <ellipse rx="175" ry="66" transform="rotate(60)"/>
    <ellipse rx="175" ry="66" transform="rotate(-60)"/>
  </g>
  <circle r="40" fill="${t.pop}"/>
  <circle cx="175" cy="0" r="10" fill="${t.pop}"/>
  <circle cx="-87.5" cy="-151.6" r="10" fill="${t.stone}"/>
  <circle cx="-87.5" cy="151.6" r="10" fill="${t.sage}"/>
</svg>`;

const page = (t) => `<!doctype html><html><head><meta charset="utf-8"><style>
@font-face { font-family: Onest; src: url("${font}") format("woff2"); font-weight: 100 900; }
@font-face { font-family: Bricolage; src: url("${display}") format("woff2"); font-weight: 200 800; }
* { margin: 0; box-sizing: border-box; }
html, body { width: ${W}px; height: ${H}px; overflow: hidden; }
body { font-family: Onest, Arial, sans-serif; background: ${t.ground}; color: ${t.ink}; -webkit-font-smoothing: antialiased; }
.card { position: relative; width: 100%; height: 100%; padding: 70px 78px 64px; display: flex; flex-direction: column; }
.brand { font-size: 36px; font-weight: 650; letter-spacing: -0.03em; }
.brand b { color: ${t.pop}; font-weight: inherit; }
.main { margin-top: auto; }
.lead { font-size: 30px; color: ${t.dim}; display: flex; align-items: center; gap: 12px; white-space: nowrap; }
.chip { background: ${t.pop}; color: ${t.onPop}; border-radius: 8px; padding: 3px 11px 5px; font-size: 26px; }
.sw { display: inline-flex; gap: 5px; } .sw i { width: 20px; height: 20px; border-radius: 4px; display: block; }
h1 { margin-top: 22px; font-family: Bricolage, Onest, sans-serif; font-size: 112px; line-height: 1.0; font-weight: 700; letter-spacing: -0.045em; }
h1 u { text-decoration: none; background: linear-gradient(${t.pop}, ${t.pop}) 0 92% / 100% 8px no-repeat; }
h1 span { color: ${t.dim}; }
.foot { margin-top: 56px; font-size: 22px; line-height: 1.5; color: ${t.dim}; }
.foot strong { color: ${t.ink}; font-weight: 600; }
.atom { position: absolute; right: 16px; top: 108px; }
</style></head><body><div class="card">
  <div class="brand">atom<b>.</b>ark</div>
  <div class="main">
    <p class="lead">A website isn’t just <span class="chip">buttons</span> and <span class="sw"><i style="background:${t.pop}"></i><i style="background:${t.sage}"></i><i style="background:${t.stone}"></i></span> colours.</p>
    <h1>It’s where your<br><u>story</u> <span>begins.</span></h1>
    <p class="foot"><strong>Dhanamoorthi T</strong> · Senior Frontend Engineer, Chennai<br>7+ years of React &amp; Next.js · Full-time roles and freelance projects</p>
  </div>
  <div class="atom">${atom(t)}</div>
</div></body></html>`;

const browser = [
  process.env.CHROME_PATH,
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/usr/bin/google-chrome",
  "/usr/bin/chromium",
].find((p) => p && existsSync(p));
if (!browser) throw new Error("No Chrome or Edge found. Set CHROME_PATH to a Chromium-based browser.");

const dir = mkdtempSync(join(tmpdir(), "share-"));
try {
  for (const [name, t] of Object.entries(themes)) {
    const html = join(dir, `${name}.html`);
    const shot = join(dir, `${name}.png`);
    writeFileSync(html, page(t));
    execFileSync(browser, [
      "--headless=new", "--disable-gpu", "--hide-scrollbars", "--force-device-scale-factor=1",
      `--window-size=${W},${H}`, "--virtual-time-budget=2000", `--screenshot=${shot}`, pathToFileURL(html).href,
    ], { stdio: "ignore" });
    // Crop to exactly 1200 × 630, whatever the browser's window chrome added.
    await sharp(shot).extract({ left: 0, top: 0, width: W, height: H }).png({ compressionLevel: 9 }).toFile(`public/og/share-${name}.png`);
    console.log(`public/og/share-${name}.png`);
  }
} finally {
  rmSync(dir, { recursive: true, force: true });
}
