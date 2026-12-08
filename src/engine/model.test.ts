import { describe, expect, it } from 'vitest';
import { amountAt, bateman, peakOf, tMax, trendAt } from './model';
import { KA, type Params } from './types';

const H = 3_600_000;
const P5: Params = { halfLifeH: 5 };
const one = (mg: number) => [{ mg, takenAt: 0 }];
const near = (actual: number, expected: number, tol = 0.01) =>
  expect(Math.abs(actual - expected), `${actual} ≠ ${expected}`).toBeLessThanOrEqual(tol);

describe('SCIENCE §4 : 100 mg, t½ 5 h', () => {
  it.each([
    [0, 0], [0.25, 61.9528], [0.5, 82.6336], [0.871, 88.6291], [1, 88.2832], [2, 78.4719],
    [5, 51.7951], [10, 25.8975], [15, 12.9488], [20, 6.4744], [24, 3.7186], [48, 0.1335],
  ])('t = %s h', (h, mg) => near(amountAt(one(100), h * H, P5), mg));

  it.each([
    [3, 45.4, 83.96], [5, 52.2, 88.63], [7, 56.9, 91.04],
  ] as const)('pic, t½ %s h', (halfLifeH, minutes, amount) => {
    const peak = peakOf(100, { halfLifeH });
    near(peak.tMaxH * 60, minutes, 0.05);
    near(peak.amount, amount);
  });
});

describe('propriétés', () => {
  it('est linéaire', () => {
    const two = [...one(60), ...one(60)];
    expect(amountAt(two, 3 * H, P5)).toBeCloseTo(2 * amountAt(one(60), 3 * H, P5), 10);
  });

  it('est nul avant la prise, pour une dose nulle ou sans prise, jamais négatif', () => {
    expect(amountAt(one(100), -H, P5)).toBe(0);
    expect(amountAt(one(100), 0, P5)).toBe(0);
    expect(amountAt(one(0), H, P5)).toBe(0);
    expect(amountAt([], H, P5)).toBe(0);
    expect(bateman(100, -1, KA, 0.1)).toBe(0);
    for (let m = -60; m <= 80 * 60; m++) {
      expect(amountAt(one(100), (m * H) / 60, P5)).toBeGreaterThanOrEqual(0);
    }
  });

  it.each([5, 8, 20, 40])('Q(t + t½) / Q(t) ≈ 0,5 à %s h', (h) => {
    near(amountAt(one(100), (h + 5) * H, P5) / amountAt(one(100), h * H, P5), 0.5, 1e-6);
  });

  it.each([3, 5, 7] as const)('oublie une prise après 10 demi-vies (t½ %s h)', (halfLifeH) => {
    const end = 10 * halfLifeH * H;
    expect(amountAt(one(1000), end - 1, { halfLifeH })).toBeGreaterThan(0);
    expect(amountAt(one(1000), end, { halfLifeH })).toBe(0);
  });

  it('gère ka ≈ ke sans NaN ni Infinity', () => {
    for (const ke of [1, 1 + 1e-12]) {
      near(bateman(100, 2, 1, ke), 200 * Math.exp(-2), 1e-6);
      expect(tMax(1, ke)).toBe(1);
    }
    expect(Number.isFinite(bateman(100, 2, 1, 1 + 1e-8))).toBe(true);
  });
});

describe('tendance', () => {
  it('au repos sous 1 mg', () => {
    expect(trendAt([], 0, P5)).toBe('rest');
    expect(trendAt(one(100), 0, P5)).toBe('rest');
    expect(trendAt(one(2), 40 * H, P5)).toBe('rest');
  });
  it('en hausse puis en baisse', () => {
    expect(trendAt(one(100), 0.25 * H, P5)).toBe('rising');
    expect(trendAt(one(100), 3 * H, P5)).toBe('falling');
  });
  it('stable au pic', () => {
    expect(trendAt(one(100), peakOf(100, P5).tMaxH * H, P5)).toBe('stable');
  });
  it('ignore une prise à venir', () => {
    expect(trendAt([...one(100), { mg: 500, takenAt: 4 * H }], 3 * H, P5)).toBe('falling');
  });
});
