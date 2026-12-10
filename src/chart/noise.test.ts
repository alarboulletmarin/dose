import { describe, expect, it } from 'vitest';
import { nz, vnz } from './noise';

describe('nz', () => {
  it('valeurs de contrôle de V4.md §4', () => {
    expect(nz(0, 0)).toBe(0);
    expect(nz(1, 0)).toBeCloseTo(0.92169, 5);
    expect(nz(0, 1)).toBeCloseTo(0.18292, 5);
    expect(nz(3, 7, 11)).toBeCloseTo(0.63384, 5);
  });
  it('déterministe et dans [0, 1)', () => {
    for (let x = -20; x < 120; x += 7) for (let y = -5; y < 60; y += 3) {
      const v = nz(x, y, 4);
      expect(v).toBe(nz(x, y, 4));
      expect(v).toBeGreaterThanOrEqual(0);
      expect(v).toBeLessThan(1);
    }
  });
  it('la graine change le tirage', () => {
    expect(nz(5, 5, 1)).not.toBe(nz(5, 5, 2));
  });
  it('sans motif : environ la moitié des cellules sous 0,5', () => {
    let low = 0;
    for (let x = 0; x < 96; x++) for (let y = 0; y < 46; y++) if (nz(x, y) < 0.5) low++;
    expect(low / (96 * 46)).toBeGreaterThan(0.45);
    expect(low / (96 * 46)).toBeLessThan(0.55);
  });
});

describe('vnz', () => {
  it('vaut nz aux coins entiers', () => {
    expect(vnz(3, 7, 11)).toBe(nz(3, 7, 11));
    expect(vnz(0, 0)).toBe(0);
  });
  it('interpole au milieu et reste dans [0, 1)', () => {
    const m = vnz(0.5, 0.5, 2);
    expect(m).toBeCloseTo((nz(0, 0, 2) + nz(1, 0, 2) + nz(0, 1, 2) + nz(1, 1, 2)) / 4, 10);
    for (let x = 0; x < 30; x += 0.37) {
      const v = vnz(x, x / 3, 4);
      expect(v).toBeGreaterThanOrEqual(0);
      expect(v).toBeLessThan(1);
    }
  });
  it('continue : un petit pas donne un petit écart', () => {
    expect(Math.abs(vnz(2.999, 1.5) - vnz(3.001, 1.5))).toBeLessThan(0.01);
  });
});
