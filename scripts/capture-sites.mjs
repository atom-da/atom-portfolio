/**
 * Takes fresh screenshots of the live sites I built, for the work section and the intro reel.
 *   node scripts/capture-sites.mjs            (all sites)
 *   node scripts/capture-sites.mjs cakeco     (only the slugs you name)
 *
 * For each site it writes, in public/work/:
 *   <slug>.webp     desktop, 1600 × 1000 (a 1440 × 900 window)
 *   <slug>-m.webp   phone, 780 × 1688 (a 390 × 844 window at 2×)
 * Cookie banners and chat bubbles are hidden before the capture. It also builds storefronts.webp, a
 * collage of the shop screenshots, for the Storefronts card.
 *
 * Needs Chrome or Edge installed (driven headless over the DevTools protocol). Set CHROME_PATH to use another.
 */
import { spawn } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import sharp from "sharp";

export const sites = [
  ["fields-data-recovery", "https://www.fields-data-recovery.co.uk/"],
  ["fields-data-recovery-us", "https://www.fields-data-recovery.com/"],
  ["fields-partner", "https://partner.fields-data-recovery.co.uk/"],
  ["quickie-divorce", "https://www.quickie-divorce.com/"],
  ["prenup-online", "https://www.prenup-online.com/"],
  ["endeavour-law", "https://www.endeavour-law.co.uk/"],
  ["endeavour-tracker", "https://tracker.endeavour-law.co.uk/"],
  ["fields-associates", "https://fieldsassociates.co.uk/"],
  ["fields-analytics", "https://www.fieldsanalytics.com/"],
  ["time4diamonds", "https://time4diamonds.com/"],
  ["cakeco", "https://cakeco.co.uk/"],
  ["repair-parts-usa", "https://repairpartsusa.com/"],
  ["supply-life", "https://supplylife.com/"],
  ["familia-studio", "https://www.familiastudio.in/"],
  ["clean-break", "https://www.clean-break.co.uk/"],
  // Sites that are offline or block headless browsers: captured from their Wayback Machine copy
  // ("if_" hides the archive's toolbar).
  ["tiles-universe", "https://web.archive.org/web/20260607124746if_/https://tilesuniverse.co.uk/"],
  ["butlon", "https://web.archive.org/web/20260731090254if_/https://butlon.com/"],
];
const SHOPS = ["time4diamonds", "cakeco", "supply-life", "repair-parts-usa"];

const only = process.argv.slice(2);
const todo = only.length ? sites.filter(([s]) => only.includes(s)) : sites;
const PORT = 9334;
const OUT = "public/work";

const browser = [
  process.env.CHROME_PATH,
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/usr/bin/google-chrome",
  "/usr/bin/chromium",
].find((p) => p && existsSync(p));
if (!browser) throw new Error("No Chrome or Edge found. Set CHROME_PATH to a Chromium-based browser.");

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// Hides the usual overlays: cookie banners, chat widgets, newsletter pop-ups.
const CLEAN = `(() => {
  const words = /cookie|consent|gdpr|onetrust|cky-|cc-window|chat|intercom|tawk|livechat|crisp|klaviyo|popup|modal|newsletter|drift|zendesk|hubspot-messages|trustpilot-widget-popup/i;
  for (const b of document.querySelectorAll("button, a")) {
    const t = (b.textContent || "").trim().toLowerCase();
    if (/^(accept( all)?( cookies)?|allow all|i agree|agree|ok|got it|reject all|decline)$/.test(t)) { try { b.click(); } catch {} }
  }
  for (const el of document.querySelectorAll("body *")) {
    const cs = getComputedStyle(el);
    if (cs.position !== "fixed" && cs.position !== "sticky") continue;
    const id = (el.id || "") + " " + (typeof el.className === "string" ? el.className : "");
    const r = el.getBoundingClientRect();
    const isHeader = r.top <= 1 && r.height < 160 && r.width > innerWidth * 0.8;
    if (words.test(id) || (!isHeader && r.top > innerHeight * 0.4)) el.style.setProperty("display", "none", "important");
  }
  for (const f of document.querySelectorAll("iframe")) {
    const r = f.getBoundingClientRect();
    if (r.width < 500 || /chat|widget|messenger/i.test(f.src + f.title + f.id)) f.style.setProperty("display", "none", "important");
  }
  document.documentElement.style.scrollBehavior = "auto";
  scrollTo(0, 0);
  return true;
})()`;

const profile = mkdtempSync(join(tmpdir(), "sites-"));
const proc = spawn(browser, ["--headless=new", `--remote-debugging-port=${PORT}`, `--user-data-dir=${profile}`, "--hide-scrollbars", "--mute-audio", "about:blank"], { stdio: "ignore" });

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
    const t = setTimeout(() => { waiting.delete(n); j(new Error(`${method}: timed out`)); }, 45000);
    waiting.set(n, (d) => { clearTimeout(t); if (d.error) j(new Error(`${method}: ${d.error.message}`)); else r(d.result); });
    ws.send(JSON.stringify({ id: n, method, params }));
  });
  await send("Page.enable");
  await send("Network.enable");
  await send("Network.setUserAgentOverride", { userAgent: "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0 Safari/537.36" });
  mkdirSync(OUT, { recursive: true });

  const views = [
    ["", { width: 1440, height: 900, deviceScaleFactor: 1600 / 1440, mobile: false }, [1600, 1000]],
    ["-m", { width: 390, height: 844, deviceScaleFactor: 2, mobile: true }, [780, 1688]],
  ];
  for (const [slug, url] of todo) {
    for (const [suffix, metrics, [w, h]] of views) {
      try {
        await send("Emulation.setDeviceMetricsOverride", metrics);
        await send("Emulation.setTouchEmulationEnabled", { enabled: metrics.mobile });
        await send("Page.navigate", { url });
        await sleep(url.includes("web.archive.org") ? 14000 : 7000);
        await send("Runtime.evaluate", { expression: CLEAN });
        await sleep(1200);
        await send("Runtime.evaluate", { expression: CLEAN });
        await sleep(600);
        const shot = await send("Page.captureScreenshot", { format: "png", captureBeyondViewport: false });
        const out = `${OUT}/${slug}${suffix}.webp`;
        await sharp(Buffer.from(shot.data, "base64")).resize(w, h, { fit: "cover", position: "top" }).webp({ quality: 78, effort: 5 }).toFile(out);
        console.log("ok", out);
      } catch (e) {
        console.log("FAILED", slug + suffix, e.message);
      }
    }
  }
  ws.close();

  // The Storefronts card: four shop screenshots, tiled 2 × 2 on a dark field.
  const tiles = SHOPS.map((s) => `${OUT}/${s}.webp`);
  if (tiles.every(existsSync)) {
    const tw = 760, th = 475, gap = 26, pad = 27;
    const parts = await Promise.all(tiles.map(async (t, i) => ({
      input: await sharp(t).resize(tw, th, { fit: "cover", position: "top" })
        .composite([{ input: Buffer.from(`<svg width="${tw}" height="${th}"><rect width="${tw}" height="${th}" rx="18" fill="#fff"/></svg>`), blend: "dest-in" }]).png().toBuffer(),
      left: pad + (i % 2) * (tw + gap), top: pad + Math.floor(i / 2) * (th + gap),
    })));
    await sharp({ create: { width: 1600, height: 1030, channels: 3, background: "#16120f" } }).composite(parts).resize(1600, 1000, { fit: "cover" }).webp({ quality: 80 }).toFile(`${OUT}/storefronts.webp`);
    console.log("ok", `${OUT}/storefronts.webp`);
  }
} finally {
  proc.kill();
  await sleep(500);
  rmSync(profile, { recursive: true, force: true });
}
