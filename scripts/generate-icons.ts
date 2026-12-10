/**
 * Icônes PWA et favicons depuis src/brand/bean.ts (DESIGN.md §1.6). On édite bean.ts, jamais les fichiers de public/.
 * Usage : node scripts/generate-icons.ts [--check]
 * --check : échoue si favicon.svg ou les pixels d'un PNG ne correspondent plus au générateur (pixels, pas octets : l'encodage varie selon sharp).
 */
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import sharp, { type Sharp } from 'sharp';
import { BEAN_GRID, beanCells, type BeanVersion } from '../src/brand/bean.ts';

const ESPRESSO = '#0D0A08';
const AMBER = '#F7A928';

// Pixels alignés sur des pixels entiers : cellule de `cell` px, gap arrondi au px.
function iconSvg(size: number, v: BeanVersion, cell: number, gap: number, bg: string | null): string {
  const n = BEAN_GRID[v];
  const off = Math.round((size - n * cell) / 2);
  const g = Math.round(gap * cell);
  const rects = beanCells(v)
    .map(([x, y]) => `<rect x="${off + x * cell + Math.floor(g / 2)}" y="${off + y * cell + Math.floor(g / 2)}" width="${cell - g}" height="${cell - g}"/>`)
    .join('');
  const back = bg ? `<rect width="${size}" height="${size}" fill="${bg}"/>` : '';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}" width="${size}" height="${size}" shape-rendering="crispEdges">${back}<g fill="${AMBER}">${rects}</g></svg>\n`;
}

// [fichier, côté, version, cellule px, gap, fond]. Maskable : grain ≤ 69 % du côté (grain ≈ 0,83 de sa grille).
const PNGS: [string, number, BeanVersion, number, number, string | null][] = [
  ['public/icon-192.png', 192, 'full', 7, 0.08, ESPRESSO],
  ['public/icon-512.png', 512, 'full', 18, 0.08, ESPRESSO],
  ['public/icon-maskable-512.png', 512, 'full', 17, 0.08, ESPRESSO],
  ['public/apple-touch-icon.png', 180, 'full', 6, 0.08, ESPRESSO],
  ['public/favicon-32.png', 32, 'minimal', 2, 0, null],
  ['public/favicon-16.png', 16, 'minimal', 1, 0, null],
];

const favicon = iconSvg(16, 'minimal', 1, 0, null);

function render([, size, v, cell, gap, bg]: (typeof PNGS)[number]) {
  const img = sharp(Buffer.from(iconSvg(size, v, cell, gap, bg)));
  // apple-touch et icônes d'app : sans transparence
  return bg ? img.flatten({ background: bg }) : img;
}

const pixels = async (img: Sharp) => (await img.ensureAlpha().raw().toBuffer()).toString('base64');

if (process.argv.includes('--check')) {
  const stale = existsSync('public/favicon.svg') && readFileSync('public/favicon.svg', 'utf-8') === favicon ? [] : ['public/favicon.svg'];
  for (const spec of PNGS) {
    if (!existsSync(spec[0]) || (await pixels(sharp(spec[0]))) !== (await pixels(render(spec)))) stale.push(spec[0]);
  }
  if (stale.length) {
    console.error(`périmées par rapport à src/brand/bean.ts : ${stale.join(', ')}\nnode scripts/generate-icons.ts`);
    process.exit(1);
  }
  console.log('icônes à jour');
} else {
  writeFileSync('public/favicon.svg', favicon);
  for (const spec of PNGS) writeFileSync(spec[0], await render(spec).png({ compressionLevel: 9 }).toBuffer());
  console.log(`${PNGS.length + 1} icônes écrites`);
}
