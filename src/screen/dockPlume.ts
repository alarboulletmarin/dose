import { nz, vnz } from '@/chart/noise';

export const PLUME_HEIGHT = 57;
export const PLUME_CELL = 3;

export function dockPlume(width: number) {
  const cols = Number.isFinite(width) ? Math.max(0, Math.round(width / PLUME_CELL)) : 0;
  const rows = PLUME_HEIGHT / PLUME_CELL;
  let d = '';
  for (let y = 0; y < rows; y++) {
    const t = y / (rows - 1);
    for (let x = 0; x < cols; x++) {
      const density = 0.5 * t ** 1.7 * (0.35 + 1.1 * vnz(x / 9, y / 6, 4));
      if (nz(x, y, 11) < density) d += `M${x} ${y}h1v1h-1z`;
    }
  }
  return { cols, rows, d };
}
