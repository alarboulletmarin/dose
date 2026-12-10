import type { Dose } from './types';

// Une « journée » est un Date à 00:00 local ; elle court de 06:00 à 06:00 le lendemain.
// Tout passe par le constructeur Date : jamais de +24 h (changements d'heure).
const at = (day: Date, offsetDays: number, hours: number, minutes = 0) =>
  new Date(day.getFullYear(), day.getMonth(), day.getDate() + offsetDays, hours, minutes).getTime();

export function doseDayOf(t: number): Date {
  const d = new Date(t);
  return new Date(at(d, d.getHours() < 6 ? -1 : 0, 0));
}

export function doseDayStart(t: number): number {
  return at(doseDayOf(t), 0, 6);
}

export function chartWindow(day: Date): { from: number; to: number } {
  return { from: at(day, 0, 6), to: at(day, 1, 2) };
}

/** `bedtime` en 'HH:MM' ; avant 12:00, il tombe le lendemain. */
export function bedtimeOn(day: Date, bedtime: string): number {
  const [h, m] = bedtime.split(':').map(Number) as [number, number];
  return at(day, h < 12 ? 1 : 0, h, m);
}

/** Bornes de la journée dose : [06:00 ; 06:00 J+1). */
export function dayBounds(day: Date): { from: number; to: number } {
  return { from: at(day, 0, 6), to: at(day, 1, 6) };
}

export function dailyIntake(intakes: readonly Dose[], day: Date): number {
  const { from, to } = dayBounds(day);
  return intakes.reduce((sum, i) => (i.takenAt >= from && i.takenAt < to ? sum + i.mg : sum), 0);
}

export function isToday(day: Date, now: number): boolean {
  return day.getTime() === doseDayOf(now).getTime();
}
