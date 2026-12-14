/**
 * Builds every icon from one drawing: the AD mark (atom.ark's A and Dhanamoorthi's D share one stem;
 * the orange crossbar is the brand orange). Run: node scripts/make-icons.mjs
 *
 * Writes:
 *   public/icon.svg             modern browsers (sharp at any size)
 *   public/favicon.ico          16, 32 and 48 px, for older browsers and tools that ask for /favicon.ico
 *   public/apple-icon.png       180 px, iPhone/iPad home screen (square: iOS rounds the corners itself)
 *   public/icon-192.png, public/icon-512.png       Android / installed app (manifest)
 *   public/icon-maskable-512.png                   Android adaptive icon: mark inside the safe zone
 */
import { writeFileSync } from "node:fs";
import sharp from "sharp";

const ground = "#0E0B09";
const ink = "#F8F1EA";
const orange = "#FF5A1F";

/** The mark alone, drawn in a 64-unit box. The crossbar goes first, so the A's strokes cover its ends. */
const mark = `
  <path d="M14 41 H29" stroke="${orange}" stroke-width="7"/>
  <path d="M10 51 L29 13 V51 M29 13 H35 A19 19 0 0 1 35 51 H29" fill="none" stroke="${ink}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>`;

/** `radius`: corner rounding of the tile (0 = square). `scale`: size of the mark inside the tile. */
const svg = ({ radius = 14, scale = 1 } = {}) => {
  const t = 32 - 32 * scale;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="${radius}" fill="${ground}"/><g transform="translate(${t} ${t}) scale(${scale})">${mark}</g></svg>`;
};

const png = (source, size) => sharp(Buffer.from(source), { density: 72 * (size / 64) * 2 }).resize(size, size).png().toBuffer();

/** An .ico that holds PNG images (supported by every browser since IE Vista era). */
function ico(images) {
  const head = Buffer.alloc(6);
  head.writeUInt16LE(0, 0); head.writeUInt16LE(1, 2); head.writeUInt16LE(images.length, 4);
  let offset = 6 + 16 * images.length;
  const dir = images.map(({ size, data }) => {
    const e = Buffer.alloc(16);
    e.writeUInt8(size >= 256 ? 0 : size, 0); e.writeUInt8(size >= 256 ? 0 : size, 1);
    e.writeUInt16LE(1, 4); e.writeUInt16LE(32, 6);
    e.writeUInt32LE(data.length, 8); e.writeUInt32LE(offset, 12);
    offset += data.length;
    return e;
  });
  return Buffer.concat([head, ...dir, ...images.map((i) => i.data)]);
}

const tile = svg();
writeFileSync("public/icon.svg", tile + "\n");
writeFileSync("public/favicon.ico", ico(await Promise.all([16, 32, 48].map(async (size) => ({ size, data: await png(tile, size) })))));
writeFileSync("public/apple-icon.png", await png(svg({ radius: 0, scale: 0.82 }), 180));
writeFileSync("public/icon-192.png", await png(tile, 192));
writeFileSync("public/icon-512.png", await png(tile, 512));
// Maskable: Android may crop to a circle, so the mark sits inside the central 60%.
writeFileSync("public/icon-maskable-512.png", await png(svg({ radius: 0, scale: 0.62 }), 512));
console.log("Icons written.");
