// Pixels du lancement (DESIGN §8.1), portée du prototype v4 (claude.ai/artifact/L2iZzcWx9Xcy4H7j4Bdiqn). Pur, déterministe.

export const GRAIN_END = 1040;
export const WORD_AT = 900;
export const TAG_AT = 1100;
export const WORD_OUT = 1420;
export const FLY_AT = 1480;
export const VEIL_AT = 1520;
export const LIVE_AT = 1700;
export const PIXELS_OUT = 2120;
export const END_AT = 2420;

const GATHER_MS = 620;
const FLY_MS = 560;

export type Pixel = {
  /** cellule du grain */
  tx: number;
  ty: number;
  /** départ dispersé, en cellules */
  sx: number;
  sy: number;
  delay: number;
  /** cible (px écran), décalage de vol (ms) : posés par `assignTargets` */
  gx: number;
  gy: number;
  fd: number;
};

export type Target = { x: number; y: number; col: number };

function mulberry32(seed: number) {
  let s = seed;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const clamp01 = (n: number) => Math.max(0, Math.min(1, n));
export const easeOut = (k: number) => 1 - (1 - clamp01(k)) ** 3;
export const easeInOut = (k: number) => {
  k = clamp01(k);
  return k < 0.5 ? 4 * k * k * k : 1 - (-2 * k + 2) ** 3 / 2;
};

/** Un pixel par cellule du grain, parti d'un point dispersé ; la cible reste à poser. */
export function makePixels(cells: readonly [number, number][], size: number, seed = 7): Pixel[] {
  const rnd = mulberry32(seed);
  const mid = size / 2;
  return cells.map(([x, y]) => {
    const ang = rnd() * Math.PI * 2;
    const rad = 9 + rnd() * 15;
    return {
      tx: x, ty: y,
      sx: x + Math.cos(ang) * rad, sy: y + Math.sin(ang) * rad,
      delay: rnd() * 290 + Math.hypot(x - mid, y - mid) * 7.5,
      gx: 0, gy: 0, fd: 0,
    };
  });
}

/**
 * Pose une cellule de la courbe à chaque pixel, de gauche à droite : le grain
 * se défait dans l'ordre de la courbe. `cells` : cellules de la courbe (col, ligne), tirées au hasard.
 */
export function assignTargets(pixels: Pixel[], cells: readonly Target[], cols: number, seed = 11): void {
  if (!pixels.length || !cells.length) return;
  const rnd = mulberry32(seed);
  const picked = pixels.map(() => cells[Math.floor(rnd() * cells.length)]!).sort((a, b) => a.x - b.x || a.y - b.y);
  [...pixels]
    .sort((a, b) => a.tx - b.tx || a.ty - b.ty)
    .forEach((p, k) => {
      p.gx = picked[k]!.x;
      p.gy = picked[k]!.y;
      p.fd = (picked[k]!.col / Math.max(1, cols - 1)) * 240 + rnd() * 60;
    });
}

/** Cellules remplies lues dans les `d` du graphique (`M<col> <ligne>m…`). */
export function cellsOfPath(d: string): { col: number; row: number }[] {
  return [...d.matchAll(/M(\d+) (\d+)m/g)].map((m) => ({ col: Number(m[1]), row: Number(m[2]) }));
}

export type Geometry = {
  /** coin haut gauche du grain et taille d'une de ses cellules, en px */
  ox: number;
  oy: number;
  cell: number;
  /** taille d'arrivée (0,8 cellule du graphique) */
  small: number;
};

/** Carré du pixel à l'instant t (ms), ou null s'il n'est pas encore là. */
export function pixelAt(p: Pixel, t: number, g: Geometry): { x: number; y: number; size: number } | null {
  const k = (t - p.delay) / GATHER_MS;
  if (k <= 0) return null;
  const e = easeOut(k);
  const size = (0.35 + 0.53 * e) * g.cell;
  let x = g.ox + g.cell * (p.sx + (p.tx - p.sx) * e) + (g.cell - size) / 2;
  let y = g.oy + g.cell * (p.sy + (p.ty - p.sy) * e) + (g.cell - size) / 2;
  let s = size;
  const f = easeInOut((t - FLY_AT - p.fd) / FLY_MS);
  if (f > 0) {
    x += (p.gx - x) * f;
    y += (p.gy - y) * f;
    s += (g.small - s) * f;
  }
  return { x, y, size: s };
}

export const squarePath = (x: number, y: number, s: number) =>
  `M${x.toFixed(1)} ${y.toFixed(1)}h${s.toFixed(2)}v${s.toFixed(2)}h-${s.toFixed(2)}z`;
