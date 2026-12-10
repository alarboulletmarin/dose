import { nz, vnz } from '@/chart/noise';

export const FRAME_MS = 110;

export function diagramAt(t: number) {
  const W = 96, H = 30, mid = 15, P = 6400, N = 120, step = FRAME_MS;
  const tq = Math.floor(t / step) * step, fr = Math.floor(t / step);
  const px = (x: number, y: number) => 'M' + x + ' ' + y + 'h1v1h-1z';
  let cup = '', blood = '', fade = '';
  // tasse en pixels
  for (let x = 1; x <= 9; x++) cup += px(x, mid + 5);
  for (let y = mid - 4; y <= mid + 4; y++) { cup += px(1, y); cup += px(9, y); }
  for (let x = 2; x <= 8; x++) for (let y = mid - 1; y <= mid + 4; y++) if (nz(x, y, 31) < 0.55) cup += px(x, y);
  cup += px(10, mid - 2) + px(11, mid - 1) + px(11, mid) + px(11, mid + 1) + px(10, mid + 2);
  for (let j = 0; j < N; j++) {
    const ph = (tq / P + nz(j, 0, 32)) % 1;
    // sortie rapide de la tasse, longue présence dans le sang, puis lente disparition
    const xf = ph < 0.12 ? 13 + ph / 0.12 * 15 : ph < 0.62 ? 28 + (ph - 0.12) / 0.5 * 30 : 58 + (ph - 0.62) / 0.38 * 37;
    const x = Math.round(xf + (nz(j, fr, 33) - 0.5) * 2);
    const spread = Math.min(1, ph * 3.2);
    const y = Math.round(mid + (vnz(ph * 7, j, 34) - 0.5) * 24 * spread + (nz(j, fr, 35) - 0.5) * 1.4);
    if (y < 0 || y >= H || x >= W) continue;
    if (x < 58) { blood += px(x, y); continue; }
    if (nz(j, Math.floor(ph * 40), 36) > (x - 58) / (W - 58)) fade += px(x, y);
  }
  return { cup, blood, fade };
}

export function phaseBars(index: number) {
  let path = '';
  for (let row = 0; row < 12; row++) {
    const g = (index * 12 + row + 0.5) / 36;
    const v = g < 1 / 3 ? 0.12 + 0.88 * (1 - (1 - g * 3) ** 2)
      : g < 2 / 3 ? 1 - 0.18 * (g * 3 - 1) : 0.82 * Math.exp(-(g * 3 - 2) * 1.5);
    path += `M0 ${row + 0.2}h${Math.max(1, Math.round(v * 6))}v.55H0z`;
  }
  return path;
}
