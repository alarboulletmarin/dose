import { describe, expect, it } from 'vitest';
import { dockPlume } from './dockPlume';
import { nz, vnz } from '@/chart/noise';

describe('dockPlume', () => {
  it('matches the prototype grid and seeded density for every cell', () => {
    const { cols, rows, d } = dockPlume(390);
    expect([cols, rows]).toEqual([130, 19]);
    const cells = new Set(d.match(/M\d+ \d+h1v1h-1z/g));
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      expect(cells.has(`M${x} ${y}h1v1h-1z`)).toBe(
        nz(x, y, 11) < 0.5 * (y / 18) ** 1.7 * (0.35 + 1.1 * vnz(x / 9, y / 6, 4)),
      );
    }
    expect(cells.size).toBeGreaterThan(200);
    expect(dockPlume(390).d).toBe(d);
    expect(dockPlume(320).cols).toBe(107);
  });
  it('returns no pixels for empty or invalid widths', () => {
    for (const width of [0, -3, NaN, Infinity]) expect(dockPlume(width).d).toBe('');
  });
});
