/**
 * Règles absolues (CLAUDE.md, DESIGN.md §0) : ni dégradé, ni ombre, ni flou, ni monospace, ni capitales forcées.
 * Usage : node scripts/check-forbidden.ts — échoue en listant chaque occurrence.
 */
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

export const RULES: [string, RegExp][] = [
  ['dégradé', /gradient/i],
  ['ombre', /box-shadow|text-shadow|drop-shadow/i],
  ['flou', /blur\(|backdrop-filter/i],
  ['police monospace', /monospace|ui-monospace/i],
  ['police retirée', /Instrument Sans/],
  ['glyphe à la place d’une icône (src/ui/icons.tsx)', /[▲△▼▽○●✓✔↗]/],
  ['capitales forcées', /text-transform\s*:\s*uppercase|textTransform\s*:\s*['"]uppercase/i],
];

const EXT = /\.(css|tsx?|html|json)$/;
const SKIP = /\.test\.tsx?$/;

function walk(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? walk(join(dir, e.name)) : EXT.test(e.name) && !SKIP.test(e.name) ? [join(dir, e.name)] : [],
  );
}

export function findViolations(path: string, text: string): string[] {
  return text.split('\n').flatMap((line, i) =>
    RULES.filter(([, re]) => re.test(line)).map(([rule]) => `${path}:${i + 1} ${rule} : ${line.trim()}`),
  );
}

if (import.meta.main) {
  const found = [...walk('src'), 'index.html'].flatMap((p) => findViolations(p, readFileSync(p, 'utf-8')));
  if (found.length) {
    console.error(found.join('\n'));
    process.exit(1);
  }
  console.log('règles absolues : ok');
}
