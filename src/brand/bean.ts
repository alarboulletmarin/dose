// Grain de café en pixels (DESIGN.md §1.2), portée du prototype v4 (claude.ai/artifact/L2iZzcWx9Xcy4H7j4Bdiqn). Pur.

export type BeanVersion = 'full' | 'diffusion' | 'minimal';

export const BAYER4 = [
  [0, 8, 2, 10],
  [12, 4, 14, 6],
  [3, 11, 1, 9],
  [15, 7, 13, 5],
] as const;

export const BEAN_GRID: Record<BeanVersion, number> = { full: 24, diffusion: 28, minimal: 16 };

const clamp01 = (n: number) => Math.max(0, Math.min(1, n));

function geo(x: number, y: number, a: number, b: number) {
  const th = (-38 * Math.PI) / 180;
  const dx = x - 0.5;
  const dy = y - 0.5;
  const u = dx * Math.cos(th) - dy * Math.sin(th);
  const w = dx * Math.sin(th) + dy * Math.cos(th);
  const wc = 0.075 * Math.sin((Math.PI * u) / a);
  return { u, w, wc, re: Math.hypot(u / a, w / b) };
}

// intensité 0..1, comparée ensuite au seuil Bayer
function field(v: BeanVersion, x: number, y: number, n: number): number {
  if (v === 'minimal') {
    const g = geo(x, y, 0.47, 0.33);
    const crease = Math.abs(g.w - g.wc) < 0.525 / n && Math.abs(g.u) < 0.376;
    return crease || g.re > 1 ? 0 : 1;
  }
  if (v === 'diffusion') {
    const g = geo(x, y, 0.34, 0.235);
    const crease = Math.abs(g.w - g.wc) < 0.034 && Math.abs(g.u) < 0.29;
    if (crease && g.re < 1) return 0;
    if (g.re <= 0.85) return 1;
    const drift = clamp01(0.5 - (g.u / 0.34) * 0.5);
    return Math.pow(clamp01((1.9 - g.re) / 1.05), 1.9 - 0.7 * drift);
  }
  const g = geo(x, y, 0.46, 0.32);
  const crease = Math.abs(g.w - g.wc) < 0.034 && Math.abs(g.u) < 0.396;
  if (crease || g.re > 1) return 0;
  if (g.w < g.wc) return 1;
  return 1 - 0.55 * Math.pow(clamp01((g.w - g.wc) / (0.32 - g.wc)), 1.2);
}

/** Cellules allumées [x, y], ligne par ligne. */
export function beanCells(v: BeanVersion): [number, number][] {
  const n = BEAN_GRID[v];
  const on: [number, number][] = [];
  for (let y = 0; y < n; y++)
    for (let x = 0; x < n; x++)
      if (field(v, (x + 0.5) / n, (y + 0.5) / n, n) > (BAYER4[y % 4]![x % 4]! + 0.5) / 16) on.push([x, y]);
  return on;
}

/** Chemin SVG en unités de cellule (viewBox 0 0 n n). gap : 0,12 grand, 0,08 icône, 0 à 32 px et moins. */
export function beanPath(v: BeanVersion, gap = 0): string {
  const s = 1 - gap;
  return beanCells(v)
    .map(([x, y]) => `M${x + gap / 2} ${y + gap / 2}h${s}v${s}h-${s}z`)
    .join('');
}
