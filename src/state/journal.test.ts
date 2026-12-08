import { describe, expect, it } from 'vitest';
import { weekIntakes } from './journal';
import type { Intake } from '@/storage/types';
describe('weekIntakes', () => {
  it('somme sept journées de 6h à 6h sans plafond ni objectif', () => {
    const intake = (day: number, hour: number, mg: number): Intake => ({ id: `${day}-${hour}`, name: 'Espresso', drinkId: 'esp', takenAt: new Date(2026, 11, day, hour).getTime(), mg });
    const week = weekIntakes([intake(4, 5, 60), intake(4, 6, 500), intake(5, 5, 80), intake(5, 6, 200)], new Date(2026, 11, 4));
    expect(week.map((d) => d.mg)).toEqual([0, 0, 0, 0, 0, 60, 580]);
    expect(week[0]!.date.getMonth()).toBe(10);
  });
});
