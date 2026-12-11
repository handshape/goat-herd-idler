import { readFile, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { Resvg } from "@resvg/resvg-js";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const goatSvg = await readFile(join(root, "public", "sprites", "goat.svg"), "utf8");

const W = 1200;
const H = 630;
const GW = 420;
const gx = W - GW - 64;
const gy = 140;

// Nest the goat sprite into the card: drop the XML prologue/comments (invalid
// mid-document) and re-root its <svg> tag at the target spot, keeping every
// namespace the inner content relies on.
const nestedGoat = goatSvg
  .slice(goatSvg.indexOf("<svg"))
  .replace(
    /<svg[^>]*>/,
    `<svg x="${gx}" y="${gy}" width="${GW}" height="${GW}" viewBox="0 0 180 180" ` +
      `xmlns="http://www.w3.org/2000/svg" xmlns:svg="http://www.w3.org/2000/svg" ` +
      `xmlns:inkscape="http://www.inkscape.org/namespaces/inkscape" ` +
      `xmlns:sodipodi="http://sodipodi.sourceforge.net/DTD/sodipodi-0.dtd">`
  );

const card = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
  <defs>
    <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#fff3d6"/>
      <stop offset="0.6" stop-color="#ffd98e"/>
      <stop offset="1" stop-color="#ffb877"/>
    </linearGradient>
    <radialGradient id="sunGlow" cx="0.5" cy="0.5" r="0.5">
      <stop offset="0" stop-color="#fffbe8" stop-opacity="0.95"/>
      <stop offset="1" stop-color="#fffbe8" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="${W}" height="${H}" fill="url(#sky)"/>
  <circle cx="185" cy="125" r="150" fill="url(#sunGlow)"/>
  <circle cx="185" cy="125" r="44" fill="#ffe9a0"/>
  <path d="M0 500 Q 320 452 640 494 T 1200 478 L 1200 630 L 0 630 Z" fill="#7cb56b"/>
  <path d="M0 556 Q 400 516 800 560 T 1200 538 L 1200 630 L 0 630 Z" fill="#8fc878"/>
  ${nestedGoat}
  <text x="72" y="235" font-family="DejaVu Sans" font-weight="bold" font-size="66" fill="#2c2c3a">Goat Herd Idler</text>
  <text x="76" y="300" font-family="DejaVu Sans" font-size="27" fill="#2c2c3a" opacity="0.75">Herd goats. Collect Zen. Ascend.</text>
</svg>
`;

const resvg = new Resvg(card, {
  fitTo: { mode: "width", value: W },
  font: { loadSystemFonts: true }
});
const png = resvg.render().asPng();
const out = join(root, "public", "og-image.png");
await writeFile(out, png);
console.log(`wrote ${out} (${png.length} bytes, ${W}x${H})`);