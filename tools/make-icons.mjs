// Generates app icons from the pet drawing. Run: node tools/make-icons.mjs
import { writeFileSync } from 'node:fs';
import { execSync } from 'node:child_process';
import { petSVG } from '../js/pet.js';

const pw = await import(execSync('npm root -g').toString().trim() + '/playwright/index.mjs');
const pet = petSVG({ species: 'robot', stage: 'adult', mood: 'happy' })
  .replace('<svg viewBox="0 0 200 200" class="pet-svg" aria-hidden="true">', '').replace(/<\/svg>$/, '');

const k = pad => 2.5 - pad / 60;
const icon = (pad, rounded) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
  <defs><linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#7c3aed"/><stop offset="1" stop-color="#f472b6"/></linearGradient></defs>
  <rect width="512" height="512" rx="${rounded ? 112 : 0}" fill="url(#bg)"/>
  <circle cx="256" cy="300" r="${190 - pad}" fill="#fff" opacity=".22"/>
  <g transform="translate(${256 - 100 * k(pad)} ${276 - 110 * k(pad)}) scale(${k(pad)})">${pet}</g>
</svg>`;

writeFileSync('icons/icon.svg', icon(0, true));
const b = await pw.chromium.launch();
const p = await b.newPage();
for (const [name, size, pad, rounded] of [['icon-192', 192, 0, false], ['icon-512', 512, 0, false], ['icon-maskable-512', 512, 50, false], ['apple-touch-icon', 180, 10, false]]) {
  await p.setViewportSize({ width: size, height: size });
  await p.setContent(`<body style="margin:0">${icon(pad, rounded).replace('<svg ', `<svg width="${size}" height="${size}" `)}</body>`);
  await p.screenshot({ path: `icons/${name}.png`, omitBackground: true });
}
await b.close();
console.log('icons done');
