import { describe, expect, it } from 'vitest';
import { dayModel, stepDay } from './dayModel';
import type { Intake } from '@/engine/types';

const at = (d: number, h: number, m = 0) => new Date(2026, 11, d, h, m).getTime();
const intake = (mg: number, takenAt: number, id = String(takenAt)): Intake => ({ id, drinkId: 'esp', name: 'Espresso', mg, takenAt });
const day4 = new Date(2026, 11, 4);
const scenario = [intake(60, at(4, 8)), intake(120, at(4, 10, 30))];

describe('dayModel', () => {
  it('scénario maquette : 99 mg à 14h20, 30 mg au coucher', () => {
    const m = dayModel(scenario, { halfLifeH: 5 }, day4, '23:00', at(4, 14, 20), 96);
    expect(Math.round(m.readMg)).toBe(99);
    expect(Math.round(m.bedMg)).toBe(30);
    expect(m.isToday).toBe(true);
    expect(m.trend).toBe('falling');
    expect(m.nowCol).toBeCloseTo((8 + 20 / 60) / 20 * 96, 6);
    expect(m.bedCol).toBeCloseTo((17 / 20) * 96, 6);
    expect(m.values).toHaveLength(96);
    expect(m.dayIntakes.map((i) => i.mg)).toEqual([120, 60]);
  });

  it('jour passé : lecture au coucher, pas de « maintenant »', () => {
    const m = dayModel(scenario, { halfLifeH: 5 }, day4, '23:00', at(6, 12), 96);
    expect(m.isToday).toBe(false);
    expect(m.nowCol).toBeNull();
    expect(m.readAt).toBe(m.bedAt);
  });

  it('entre 0h et 6h, aujourd’hui est encore la veille ; une prise à 1h30 compte pour la veille', () => {
    const m = dayModel([intake(60, at(5, 1, 30))], { halfLifeH: 5 }, day4, '23:00', at(5, 2), 96);
    expect(m.isToday).toBe(true);
    expect(m.dayIntakes).toHaveLength(1);
  });

  it('coucher après minuit (1h00) : sur la courbe ; 3h00 : hors de la fenêtre', () => {
    expect(dayModel([], { halfLifeH: 5 }, day4, '01:00', at(4, 12), 96).bedCol).toBeCloseTo(91.2, 6);
    expect(dayModel([], { halfLifeH: 5 }, day4, '03:00', at(4, 12), 96).bedCol).toBeNull();
  });

  it('résidu de la veille visible le matin', () => {
    const m = dayModel([intake(120, at(3, 20))], { halfLifeH: 5 }, day4, '23:00', at(4, 7), 96);
    expect(m.dayIntakes).toHaveLength(0);
    expect(m.values[0]).toBeGreaterThan(30);
  });

  it('nowCol borné à la fenêtre (1h50 la nuit, fenêtre jusqu’à 2h)', () => {
    const m = dayModel([], { halfLifeH: 5 }, day4, '23:00', at(5, 5, 59), 96);
    expect(m.nowCol).toBe(96);
  });
});

describe('readTrend', () => {
  it('fin de courbe (≈ 3 mg, pente faible) : en baisse, pas « pic »', async () => {
    const { readTrend } = await import('./dayModel');
    const { trendAt } = await import('@/engine/model');
    const doses = [intake(60, at(4, 8))];
    const late = at(4, 8) + 21 * 3600_000; // ≈ 3 mg restants
    expect(trendAt(doses, late, { halfLifeH: 5 })).toBe('stable');
    expect(readTrend(doses, late, { halfLifeH: 5 })).toBe('falling');
  });
  it('au sommet de la courbe : stable (pic)', async () => {
    const { readTrend } = await import('./dayModel');
    const { tMax } = await import('@/engine/model');
    const { KA } = await import('@/engine/types');
    const doses = [intake(100, at(4, 8))];
    const peak = at(4, 8) + tMax(KA, Math.LN2 / 5) * 3600_000;
    expect(readTrend(doses, peak, { halfLifeH: 5 })).toBe('stable');
  });
  it('montée et repos inchangés', async () => {
    const { readTrend } = await import('./dayModel');
    expect(readTrend([intake(100, at(4, 8))], at(4, 8, 10), { halfLifeH: 5 })).toBe('rising');
    expect(readTrend([], at(4, 8), { halfLifeH: 5 })).toBe('rest');
  });
});

describe('stepDay', () => {
  it('recule, avance, jamais après aujourd’hui', () => {
    const now = at(4, 12);
    expect(stepDay(day4, -1, now)).toEqual(new Date(2026, 11, 3));
    expect(stepDay(new Date(2026, 11, 3), 1, now)).toEqual(day4);
    expect(stepDay(day4, 1, now)).toEqual(day4);
  });
  it('changement d’heure : le 25 octobre 2026 recule au 24 sans décalage', () => {
    expect(stepDay(new Date(2026, 9, 26), -1, at(4, 12))).toEqual(new Date(2026, 9, 25));
  });
});
