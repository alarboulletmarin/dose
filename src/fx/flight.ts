// Arrivée d'une boisson (DESIGN §4.2 frisson, §8.2 vol des pixels). Calculs purs, déterministes.
import { nz } from '@/chart/noise';
import { PICTOGRAMS } from '@/brand/drinks';

export const FLIGHT_MS = 320;
export const CURVE_DELAY_MS = 150;
export const ICON_HIDE_MS = 380;
export const SHIVER_MS = 900;
export const SHIVER_STEP_MS = 70;

/** Part des pixels du pictogramme qui partent, par niveau de trame. */
const KEEP: Readonly<Record<string, number>> = { '#': 1, '+': 0.5, ':': 0.25, '.': 0.125 };

export type Icon = { x: number; y: number; size: number };
export type Source = { x: number; y: number; delay: number };
export type Geometry = {
  from: readonly number[];
  to: readonly number[];
  yMax: number;
  rows: number;
  /** Cellule (0, 0) du graphique et sa taille, en px de la fenêtre. */
  x: number;
  y: number;
  cell: number;
};
export type Flight = { size: number; sources: Source[]; targets: [number, number][]; geom: Geometry };

/** Graine d'une cellule pendant le frisson `t` ms après l'arrivée : 0 = grain d'origine. */
export const shiverSeed = (col: number, row: number, t: number): number => {
  const s = Math.max(0, t);
  return s >= SHIVER_MS || nz(col, row, 99) < s / SHIVER_MS ? 0 : 40 + Math.floor(s / SHIVER_STEP_MS);
};

/** Pixels du pictogramme qui partent, à leur place exacte (px de la fenêtre). */
export function flightSources(drinkId: string, icon: Icon): Source[] {
  const map = PICTOGRAMS[drinkId as keyof typeof PICTOGRAMS] ?? PICTOGRAMS.perso;
  const k = icon.size / 16;
  const out: Source[] = [];
  map.forEach((row, y) => {
    for (let x = 0; x < row.length; x++) {
      if (nz(x, y, 60) < (KEEP[row[x]!] ?? 0))
        out.push({ x: icon.x + (x + 0.5) * k, y: icon.y + (y + 0.5) * k, delay: Math.round(nz(x, y, 64) * 60 + (15 - y) * 5) });
    }
  });
  return out;
}

/** Cellules (colonne, ligne SVG) entre l'ancienne et la nouvelle courbe. */
export function addedCells({ from, to, yMax, rows }: Pick<Geometry, 'from' | 'to' | 'yMax' | 'rows'>): [number, number][] {
  const cells: [number, number][] = [];
  to.forEach((v, i) => {
    const a = Math.floor(((from[i] ?? v) / yMax) * rows);
    const b = Math.min(rows, Math.floor((v / yMax) * rows));
    for (let r = Math.max(0, a); r < b; r++) cells.push([i, rows - 1 - r]);
  });
  return cells;
}

/** Une cellule tirée (graine fixe) par pixel ; vide si la courbe n'a pas grandi. */
export function flightTargets(n: number, cells: readonly [number, number][]): [number, number][] {
  if (!cells.length) return [];
  return Array.from({ length: n }, (_, j) => cells[Math.floor(nz(j, 1, 61) * cells.length)]!);
}

export function makeFlight(drinkId: string, icon: Icon, geom: Geometry): Flight | null {
  const sources = flightSources(drinkId, icon);
  const targets = flightTargets(sources.length, addedCells(geom));
  return targets.length ? { size: icon.size / 16, sources, targets, geom } : null;
}

export const flightEnd = (f: Flight): number => Math.max(...f.sources.map((s) => s.delay)) + FLIGHT_MS;

const easeInOutCubic = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);

/** Position et taille du pixel `j`, `elapsed` ms après le toucher ; null une fois arrivé. */
export function flightPixel(f: Flight, j: number, elapsed: number): { x: number; y: number; z: number } | null {
  const s = f.sources[j]!;
  const t = Math.min(1, Math.max(0, (elapsed - s.delay) / FLIGHT_MS));
  if (t >= 1) return null;
  const e = easeInOutCubic(t);
  const { x: gx, y: gy, cell } = f.geom;
  const tx = gx + (f.targets[j]![0] + 0.4) * cell;
  const ty = gy + (f.targets[j]![1] + 0.4) * cell;
  // point de contrôle : ±60 px à l'horizontale, 30 à 140 px au-dessus du plus haut des deux points
  const cx = (s.x + tx) / 2 + (nz(j, 2, 62) - 0.5) * 120;
  const cy = Math.min(s.y, ty) - 30 - nz(j, 3, 63) * 110;
  const u = 1 - e;
  return {
    x: u * u * s.x + 2 * u * e * cx + e * e * tx,
    y: u * u * s.y + 2 * u * e * cy + e * e * ty,
    z: f.size + (cell * 0.8 - f.size) * e,
  };
}

/** Attribut `d` unique de toute la volée. */
export function flightPath(f: Flight, elapsed: number): string {
  let d = '';
  for (let j = 0; j < f.sources.length; j++) {
    const p = flightPixel(f, j, elapsed);
    if (p) d += `M${(p.x - p.z / 2).toFixed(1)} ${(p.y - p.z / 2).toFixed(1)}h${p.z.toFixed(2)}v${p.z.toFixed(2)}h-${p.z.toFixed(2)}z`;
  }
  return d;
}
