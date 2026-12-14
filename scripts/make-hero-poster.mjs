/**
 * Renders the hero desk once, in both themes, as a still: the poster that shows at first paint and
 * stands in for the live 3D on low-power devices. Run against a running build:
 *   npm run build && npm run start          (in one terminal)
 *   node scripts/make-hero-poster.mjs [url]  (default http://localhost:3000)
 *
 * Writes public/hero/desk-light.avif and public/hero/desk-dark.avif (4500 × 1500, transparent background).
 * The capture is extra wide (3:1) on purpose: the desk sits at 77% of the window's width, so with
 * background-size: cover and background-position: 77% 50% the still lines up with the live scene
 * on any desktop window (see .hero-poster in globals.css).
 *
 * Needs Chrome or Edge installed (it drives it headless over the DevTools protocol). Set CHROME_PATH to use another browser.
 */
import { spawn } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import sharp from "sharp";

const URL_ = process.argv[2] ?? "http://localhost:3000";
const W = 3000;
const H = 1000;
const PORT = 9333;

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
const profile = mkdtempSync(join(tmpdir(), "poster-"));
const proc = spawn(browser, [
  "--headless=new", `--remote-debugging-port=${PORT}`, `--user-data-dir=${profile}`,
  "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--hide-scrollbars", "about:blank",
], { stdio: "ignore" });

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
    waiting.set(n, (d) => (d.error ? j(new Error(`${method}: ${d.error.message}`)) : r(d.result)));
    ws.send(JSON.stringify({ id: n, method, params }));
  });

  mkdirSync("public/hero", { recursive: true });
  await send("Emulation.setDeviceMetricsOverride", { width: W, height: H, deviceScaleFactor: 1.5, mobile: false });
  await send("Emulation.setDefaultBackgroundColorOverride", { color: { r: 0, g: 0, b: 0, a: 0 } });

  for (const [name, scheme] of [["light", "light"], ["dark", "dark"]]) {
    await send("Emulation.setEmulatedMedia", { features: [{ name: "prefers-color-scheme", value: scheme }, { name: "prefers-reduced-motion", value: "no-preference" }] });
    await send("Page.navigate", { url: URL_ });
    // The scene waits for load + idle, then the intro (first visit) runs: give it all time to settle.
    await sleep(9000);
    const { result } = await send("Runtime.evaluate", {
      expression: `(() => {
        const s = document.createElement("style");
        s.textContent = "html,body{background:transparent!important} body *{visibility:hidden!important} #top canvas, [data-poster-off]{visibility:visible!important}";
        document.head.append(s);
        const c = document.querySelector("canvas");
        if (c) c.setAttribute("data-poster-off", "");
        return !!c;
      })()`,
      returnByValue: true,
    });
    if (!result.value) throw new Error("No hero canvas found: is the build running, and WebGL available?");
    await sleep(800);
    const shot = await send("Page.captureScreenshot", { format: "png" });
    const out = `public/hero/desk-${name}.avif`;
    await sharp(Buffer.from(shot.data, "base64")).avif({ quality: 50, effort: 7 }).toFile(out);
    console.log(out);
  }
  ws.close();
} finally {
  proc.kill();
  await sleep(500);
  rmSync(profile, { recursive: true, force: true });
}
