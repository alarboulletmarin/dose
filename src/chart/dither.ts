// Trame du graphique (DESIGN.md §4), portée de reference/prototype/App.dc.html. Pur.
// Coordonnées en cellules, y vers le bas ; la ligne 0 des données est en bas.
import { BAYER4 } from '../brand/bean.ts';

export type DitherOpts = {
  rows: number;
  yMax: number;
  density: number;
  fromCol?: number;
  toCol?: number; // exclu
  /** mg déjà dessinés par colonne : seules les cellules au-dessus de ce trait sont remplies (aperçu). */
  base?: readonly number[];
};

export function yMax(peakMg: number): number {
  return Math.max(200, Math.ceil((peakMg + 150) / 100) * 100);
}

export function cellIntensity(r: number, h: number, density: number): number {
  return (0.06 + 0.94 * ((r + 0.5) / h) ** 1.5) * density;
}

export function columnTimes(from: number, to: number, cols: number): number[] {
  return Array.from({ length: cols }, (_, i) => from + ((i + 0.5) * (to - from)) / cols);
}

export const pixel = (x: number, y: number) => `M${x} ${y}m.1 .1h.8v.8h-.8z`;

export function ditherPath(values: readonly number[], opts: DitherOpts): string {
  const { rows, density, base, fromCol = 0, toCol = values.length } = opts;
  let d = '';
  for (let i = Math.max(0, fromCol); i < Math.min(values.length, toCol); i++) {
    const h = (values[i]! / opts.yMax) * rows;
    const first = base ? Math.max(0, Math.floor((base[i]! / opts.yMax) * rows) + 1) : 0;
    for (let r = first; r < Math.min(Math.floor(h), rows); r++)
      if (cellIntensity(r, h, density) > (BAYER4[r % 4]![i % 4]! + 0.5) / 16) d += pixel(i, rows - 1 - r);
  }
  return d;
}

/** Trait du haut. `step` 2 : pointillé (colonnes paires). */
export function topLinePath(
  values: readonly number[],
  rows: number,
  max: number,
  fromCol = 0,
  toCol = values.length,
  step = 1,
): string {
  let d = '';
  for (let i = Math.max(0, fromCol); i < Math.min(values.length, toCol); i++) {
    const h = (values[i]! / max) * rows;
    // sous 0,3 cellule la courbe est au repos : pas de trait
    if (h > 0.3 && i % step === 0) d += pixel(i, rows - 1 - Math.min(Math.floor(h), rows - 1));
  }
  return d;
}

/** Graduations tous les 100 mg, une colonne sur deux. `y` est la ligne SVG. */
/** Graduations tous les 100 mg (DESIGN §4.3) ; au-delà, 200, 500 ou 1000 mg pour garder au moins 8 lignes entre deux. */
export function gridLines(rows: number, max: number): { mg: number; y: number }[] {
  const step = [100, 200, 500, 1000].find((s) => (s / max) * rows >= 8) ?? 1000;
  const lines = [];
  for (let mg = step; mg < max; mg += step) lines.push({ mg, y: rows - 1 - Math.round((mg / max) * rows) });
  return lines;
}

export function chartGrid(width: number): { cols: number; rows: number } {
  if (width >= 1024) return { cols: 200, rows: 70 };
  if (width >= 640) return { cols: 160, rows: 64 };
  return { cols: 96, rows: 46 };
}

/** Interpolation de l'affichage courant vers la cible, t dans [0 ; 1], sortie amortie. */
export function tween(from: readonly number[], to: readonly number[], t: number): number[] {
  const e = 1 - (1 - Math.min(1, Math.max(0, t))) ** 3;
  return to.map((v, i) => (e === 1 ? v : (from[i] ?? v) + (v - (from[i] ?? v)) * e));
}
