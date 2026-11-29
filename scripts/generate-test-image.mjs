#!/usr/bin/env node
/**
 * Erzeugt ein Testbild (Retro-Fernseh-Testbild) als PNG, um den Bildfilter
 * zu prüfen. Aufruf:  node scripts/generate-test-image.mjs [ausgabe.png]
 */
import { mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import sharp from 'sharp';

const out = resolve(process.argv[2] ?? 'src/content/stories/bilder/testbild.png');
const W = 1600;
const H = 1200;

const bars = ['#c0c0c0', '#c0c000', '#00c0c0', '#00c000', '#c000c0', '#c00000', '#0000c0'];
const barW = W / bars.length;
const greys = Array.from({ length: 11 }, (_, i) => Math.round((i / 10) * 255));

// Feine Linienmuster (Auflösungskeile) mit 1, 2 und 4 px Abstand
const wedge = (x, step) =>
  Array.from({ length: Math.floor(160 / (step * 2)) }, (_, i) =>
    `<rect x="${x + i * step * 2}" y="840" width="${step}" height="120" fill="#000"/>`,
  ).join('');

const grid = [
  ...Array.from({ length: 17 }, (_, i) => `<line x1="${i * 100}" y1="0" x2="${i * 100}" y2="${H}"/>`),
  ...Array.from({ length: 13 }, (_, i) => `<line x1="0" y1="${i * 100}" x2="${W}" y2="${i * 100}"/>`),
].join('');

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
  <defs>
    <linearGradient id="verlauf" x1="0" x2="1">
      <stop offset="0" stop-color="#ff0000"/><stop offset="0.2" stop-color="#ffff00"/>
      <stop offset="0.4" stop-color="#00ff00"/><stop offset="0.6" stop-color="#00ffff"/>
      <stop offset="0.8" stop-color="#0000ff"/><stop offset="1" stop-color="#ff00ff"/>
    </linearGradient>
    <radialGradient id="kugel" cx="0.35" cy="0.35" r="0.7">
      <stop offset="0" stop-color="#ffffff"/><stop offset="0.5" stop-color="#e08020"/><stop offset="1" stop-color="#402000"/>
    </radialGradient>
  </defs>
  <rect width="${W}" height="${H}" fill="#707070"/>
  <g stroke="#ffffff" stroke-width="2" opacity="0.6">${grid}</g>
  ${bars.map((c, i) => `<rect x="${i * barW}" y="100" width="${barW}" height="300" fill="${c}"/>`).join('')}
  ${greys.map((g, i) => `<rect x="${100 + i * 127}" y="420" width="127" height="80" fill="rgb(${g},${g},${g})"/>`).join('')}
  <rect x="100" y="520" width="1400" height="80" fill="url(#verlauf)"/>
  <circle cx="800" cy="600" r="420" fill="none" stroke="#ffffff" stroke-width="6"/>
  <circle cx="1250" cy="760" r="110" fill="url(#kugel)"/>
  <rect x="100" y="820" width="700" height="160" fill="#ffffff"/>
  ${wedge(120, 1)}${wedge(320, 2)}${wedge(520, 4)}
  <text x="800" y="70" font-family="Verdana, DejaVu Sans, sans-serif" font-size="48" font-weight="bold" fill="#ffffff" text-anchor="middle">RETRO-PROJEKTBLOG · TESTBILD</text>
  <text x="120" y="1010" font-family="monospace" font-size="22" fill="#000">1px      2px      4px  Linienabstand</text>
  <rect x="100" y="1040" width="1400" height="110" fill="#000000"/>
  <text x="800" y="1090" font-family="Verdana, DejaVu Sans, sans-serif" font-size="30" fill="#ffffff" text-anchor="middle">Kleine Schrift bleibt lesbar? Zahlen: 0123456789</text>
  <text x="800" y="1130" font-family="monospace" font-size="16" fill="#ffff00" text-anchor="middle">Sehr feine Schrift zum Testen der JPEG-Kompression und des Dithering-Filters (16px)</text>
</svg>`;

mkdirSync(dirname(out), { recursive: true });
await sharp(Buffer.from(svg)).png().toFile(out);
console.log(`Testbild geschrieben: ${out} (${W}×${H})`);
