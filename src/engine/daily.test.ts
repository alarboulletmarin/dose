import { afterAll, describe, expect, it, vi } from 'vitest';
import { bedtimeOn, chartWindow, dailyIntake, doseDayOf, doseDayStart, isToday } from './daily';
import { amountAt } from './model';

vi.stubEnv('TZ', 'Europe/Paris');
afterAll(() => vi.unstubAllEnvs());

const H = 3_600_000;
const at = (month: number, day: number, h = 0, m = 0) => new Date(2026, month - 1, day, h, m).getTime();
const day = (month: number, d: number) => new Date(2026, month - 1, d);

describe('journée dose', () => {
  it('commence à 06:00 : avant, c’est la veille', () => {
    expect(doseDayOf(at(12, 4, 0))).toEqual(day(12, 3));
    expect(doseDayOf(at(12, 4, 5, 59))).toEqual(day(12, 3));
    expect(doseDayOf(at(12, 4, 6))).toEqual(day(12, 4));
    expect(doseDayOf(at(1, 1, 1))).toEqual(new Date(2025, 11, 31));
    expect(doseDayStart(at(12, 4, 2))).toBe(at(12, 3, 6));
    expect(doseDayStart(at(12, 4, 23))).toBe(at(12, 4, 6));
  });

  it('isToday suit la journée dose', () => {
    expect(isToday(day(12, 3), at(12, 4, 1))).toBe(true);
    expect(isToday(day(12, 4), at(12, 4, 1))).toBe(false);
  });

  it('graphique de 06:00 à 02:00', () => {
    expect(chartWindow(day(12, 31))).toEqual({ from: at(12, 31, 6), to: new Date(2027, 0, 1, 2).getTime() });
  });

  it('coucher de 12:00 à 11:30 le lendemain', () => {
    const d = day(12, 4);
    expect(bedtimeOn(d, '12:00')).toBe(at(12, 4, 12));
    expect(bedtimeOn(d, '23:30')).toBe(at(12, 4, 23, 30));
    expect(bedtimeOn(d, '00:00')).toBe(at(12, 5, 0));
    expect(bedtimeOn(d, '11:30')).toBe(at(12, 5, 11, 30));
  });

  it('somme les mg bus dans [06:00 ; 06:00 J+1)', () => {
    const intakes = [
      { mg: 1, takenAt: at(12, 4, 6) - 1 },
      { mg: 10, takenAt: at(12, 4, 6) },
      { mg: 100, takenAt: at(12, 5, 6) - 1 },
      { mg: 1000, takenAt: at(12, 5, 6) },
    ];
    expect(dailyIntake(intakes, day(12, 4))).toBe(110);
    expect(dailyIntake([], day(12, 4))).toBe(0);
  });

  it('minuit ne remet rien à zéro', () => {
    const intakes = [{ mg: 100, takenAt: at(12, 3, 23, 30) }];
    const t = at(12, 4, 0, 30);
    expect(doseDayOf(t)).toEqual(doseDayOf(intakes[0]!.takenAt));
    expect(amountAt(intakes, t, { halfLifeH: 5 })).toBeCloseTo(88.2832, 2);
  });
});

describe.each([
  ['mars', 3, 29, 23, 1],
  ['octobre', 10, 25, 25, 3],
])('changement d’heure de %s 2026', (_, month, sunday, length, elapsed) => {
  const saturday = day(month, sunday - 1);

  it(`la journée du samedi dure ${length} h`, () => {
    const from = doseDayStart(at(month, sunday - 1, 12));
    const to = doseDayStart(at(month, sunday, 12));
    expect((to - from) / H).toBe(length);
    expect(dailyIntake([{ mg: 5, takenAt: to - 1 }, { mg: 7, takenAt: to }], saturday)).toBe(5);
    expect(doseDayOf(at(month, sunday, 5, 59))).toEqual(saturday);
    expect(bedtimeOn(saturday, '07:00')).toBe(at(month, sunday, 7));
    expect(chartWindow(saturday).from).toBe(from);
  });

  it('une prise à 01:30 est décalée du temps réellement écoulé', () => {
    const takenAt = at(month, sunday, 1, 30);
    const later = at(month, sunday, 3, 30);
    expect((later - takenAt) / H).toBe(elapsed);
    expect(amountAt([{ mg: 100, takenAt }], later, { halfLifeH: 5 })).toBeCloseTo(
      amountAt([{ mg: 100, takenAt: 0 }], elapsed * H, { halfLifeH: 5 }),
      10,
    );
  });
});
