import { afterAll, describe, expect, it, vi } from 'vitest';
import { amountAt } from './model';
import { residualAt, series, simulate } from './series';
import type { Params } from './types';

vi.stubEnv('TZ', 'Europe/Paris');
afterAll(() => vi.unstubAllEnvs());

const P5: Params = { halfLifeH: 5 };
const on = (day: number, h: number, m = 0) => new Date(2026, 11, day, h, m).getTime();
const today = [
  { mg: 60, takenAt: on(4, 8) },
  { mg: 120, takenAt: on(4, 10, 30) },
];
const yesterday = [
  { mg: 120, takenAt: on(3, 8, 30) },
  { mg: 60, takenAt: on(3, 13) },
  { mg: 40, takenAt: on(3, 16, 30) },
];
const bed = on(4, 23);
const extra = { mg: 120, takenAt: on(4, 16) };

describe('scénario de la maquette', () => {
  it('donne 98,9 / 29,7 / 76,85 mg, delta 47,1', () => {
    expect(amountAt(today, on(4, 14, 20), P5)).toBeCloseTo(98.9, 1);
    expect(residualAt(today, bed, P5)).toBeCloseTo(29.7, 1);
    const sim = simulate(today, extra, bed, P5);
    expect(sim.without).toBeCloseTo(29.7, 1);
    // SCIENCE écrit 76,9 ; le modèle (et model.py) donne 76,848
    expect(sim.with).toBeCloseTo(76.85, 2);
    expect(sim.delta).toBeCloseTo(47.1, 1);
    expect([amountAt(today, on(4, 14, 20), P5), sim.without, sim.with].map(Math.round)).toEqual([99, 30, 77]);
  });

  it('garde le résidu de la veille : 18,6 mg à 06:00, ≈ 31,5 au coucher', () => {
    expect(amountAt(yesterday, on(4, 6), P5)).toBeCloseTo(18.6, 1);
    expect(residualAt([...yesterday, ...today], bed, P5)).toBeCloseTo(31.5, 1);
  });
});

describe('series', () => {
  it('échantillonne le centre de chaque colonne', () => {
    const s = series(today, on(4, 6), on(4, 10), 4, P5);
    expect(s.map((p) => p.t)).toEqual([on(4, 6, 30), on(4, 7, 30), on(4, 8, 30), on(4, 9, 30)]);
    expect(s.map((p) => p.mg)).toEqual(s.map((p) => amountAt(today, p.t, P5)));
  });

  it('est vide sans colonne', () => {
    expect(series(today, 0, 1, 0, P5)).toEqual([]);
  });

  it('simulate couvre 06:00 → 02:00, 200 colonnes par défaut', () => {
    const sim = simulate(today, extra, bed, P5);
    expect(sim.seriesWith).toHaveLength(200);
    expect(sim.seriesWithout).toEqual(series(today, on(4, 6), on(5, 2), 200, P5));
    expect(sim.seriesWith).toEqual(series([...today, extra], on(4, 6), on(5, 2), 200, P5));
    expect(simulate(today, extra, bed, P5, 10).seriesWith).toHaveLength(10);
  });
});
