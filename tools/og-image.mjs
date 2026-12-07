// =====================================================================
// The link-preview picture (og-image, 1200x630), drawn at build time.
// Every word is turned into SVG paths with opentype.js from the font files
// bundled in node_modules (@fontsource), then rasterised by sharp. No system
// fonts are involved, so the picture is the same on every machine.
//
// ogImage({ read, brand, tagline, sub, mascot }) -> JPEG Buffer
// =====================================================================
import fs from 'node:fs';
import opentype from 'opentype.js';
import sharp from 'sharp';

const W = 1200, H = 630;
const TEXT_X = 460, TEXT_MAX = W - TEXT_X - 64;   // the text column, right of the mascot

function loadFont(file) {
  const buf = fs.readFileSync(file);
  return opentype.parse(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength));
}

/* one line of text as an SVG path, shrunk to fit maxWidth if needed */
function line(font, text, { x, y, size, maxWidth = TEXT_MAX, tracking = 0, fill }) {
  const opts = { kerning: true, letterSpacing: tracking };
  let s = size;
  while (font.getAdvanceWidth(text, s, opts) > maxWidth && s > 8) s -= 1;
  return `<path fill="${fill}" d="${font.getPath(text, x, y, s, opts).toPathData(2)}"/>`;
}

/* words wrapped into lines no wider than maxWidth */
function wrap(font, text, size, maxWidth) {
  const lines = [];
  let cur = '';
  for (const word of text.split(/\s+/)) {
    const next = cur ? cur + ' ' + word : word;
    if (cur && font.getAdvanceWidth(next, size, { kerning: true }) > maxWidth) { lines.push(cur); cur = word; } else cur = next;
  }
  if (cur) lines.push(cur);
  return lines;
}

export async function ogImage({ fontDir, brand, tagline, sub, mascot }) {
  const black = loadFont(`${fontDir}/inter-tight/files/inter-tight-latin-800-normal.woff`);
  const body = loadFont(`${fontDir}/inter-tight/files/inter-tight-latin-500-normal.woff`);
  const hand = loadFont(`${fontDir}/caveat/files/caveat-latin-700-normal.woff`);

  const rules = Array.from({ length: Math.ceil(H / 48) }, (_, i) => `<rect x="0" y="${i * 48 + 47}" width="${W}" height="1" fill="#fff" fill-opacity=".14"/>`).join('');
  const subLines = wrap(body, sub, 30, TEXT_MAX);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
  <defs>
    <radialGradient id="bg" cx="12%" cy="0%" r="120%"><stop offset="0" stop-color="#f40000"/><stop offset=".45" stop-color="#f40000"/><stop offset=".8" stop-color="#bc0808"/><stop offset="1" stop-color="#800404"/></radialGradient>
    <filter id="sh" x="-30%" y="-30%" width="160%" height="160%"><feDropShadow dx="0" dy="22" stdDeviation="22" flood-color="#000" flood-opacity=".35"/></filter>
  </defs>
  <rect width="${W}" height="${H}" fill="url(#bg)"/>
  ${rules}
  <circle cx="240" cy="315" r="160" fill="#fff" filter="url(#sh)"/>
  <circle cx="240" cy="315" r="138" fill="#f3f3f3"/>
  <g transform="rotate(-3 ${TEXT_X} 170)">${line(hand, 'Hi, future you!', { x: TEXT_X, y: 170, size: 58, fill: '#fff' })}</g>
  ${line(black, brand, { x: TEXT_X - 4, y: 290, size: 124, tracking: -0.045, fill: '#fff' })}
  ${line(black, tagline, { x: TEXT_X, y: 372, size: 60, tracking: -0.03, fill: '#000' })}
  ${subLines.map((l, i) => line(body, l, { x: TEXT_X, y: 446 + i * 40, size: 30, fill: '#fff' })).join('\n  ')}
</svg>`;

  const D = 256;   // the mascot, cut to a circle
  const circle = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${D}" height="${D}"><circle cx="${D / 2}" cy="${D / 2}" r="${D / 2}"/></svg>`);
  const face = await sharp(mascot).resize(D, D).composite([{ input: circle, blend: 'dest-in' }]).png().toBuffer();

  return sharp(Buffer.from(svg))
    .composite([{ input: face, left: 240 - D / 2, top: 315 - D / 2 }])
    .flatten({ background: '#ffffff' })
    .jpeg({ quality: 88, mozjpeg: true })
    .toBuffer();
}
