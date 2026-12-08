import { amountAt, trendAt } from '@/engine/model';
import { bedtimeOn, chartWindow, doseDayOf, isToday } from '@/engine/daily';
import { series } from '@/engine/series';
import type { Intake, Params, Trend } from '@/engine/types';

export type DayModel = {
  from: number;
  to: number;
  values: number[];
  isToday: boolean;
  nowCol: number | null;
  bedAt: number;
  bedCol: number | null;
  bedMg: number;
  readAt: number;
  readMg: number;
  trend: Trend;
  dayIntakes: Intake[]; // de la journée dose, plus récentes d'abord
};

const TEN_MIN = 10 * 60_000;

/**
 * « stable » (|dQ/dt| ≤ 0,5 mg/h) arrive au pic, mais aussi en fin de courbe, sous ~3,6 mg.
 * On ne garde « stable » (affiché « Pic ») qu'au sommet ; ailleurs, c'est une baisse.
 */
export function readTrend(intakes: readonly Intake[], t: number, params: Params): Trend {
  const trend = trendAt(intakes, t, params);
  if (trend !== 'stable') return trend;
  const q = amountAt(intakes, t, params);
  const atPeak = amountAt(intakes, t - TEN_MIN, params) <= q && amountAt(intakes, t + TEN_MIN, params) <= q;
  return atPeak ? 'stable' : 'falling';
}

export const colOf = (t: number, from: number, to: number, cols: number) => ((t - from) / (to - from)) * cols;

/** Tout ce que l'écran affiche pour une journée, dérivé du moteur. Pur. */
export function dayModel(intakes: readonly Intake[], params: Params, day: Date, bedtime: string, now: number, cols: number): DayModel {
  const { from, to } = chartWindow(day);
  const values = series(intakes, from, to, cols, params).map((s) => s.mg);
  const today = isToday(day, now);
  const bedAt = bedtimeOn(day, bedtime);
  const bc = colOf(bedAt, from, to, cols);
  // aujourd'hui : lecture à maintenant ; jour passé : lecture au coucher
  const readAt = today ? now : bedAt;
  const dayStart = from;
  const dayEnd = chartWindow(new Date(day.getFullYear(), day.getMonth(), day.getDate() + 1)).from;
  return {
    from,
    to,
    values,
    isToday: today,
    nowCol: today ? Math.max(0, Math.min(cols, colOf(now, from, to, cols))) : null,
    bedAt,
    bedCol: bc >= 0 && bc <= cols ? bc : null,
    bedMg: amountAt(intakes, bedAt, params),
    readAt,
    readMg: amountAt(intakes, readAt, params),
    trend: readTrend(intakes, readAt, params),
    dayIntakes: intakes.filter((i) => i.takenAt >= dayStart && i.takenAt < dayEnd).sort((a, b) => b.takenAt - a.takenAt),
  };
}

/** Journée affichée après un pas de ±1 jour ; jamais au-delà d'aujourd'hui. */
export function stepDay(day: Date, delta: number, now: number): Date {
  const next = new Date(day.getFullYear(), day.getMonth(), day.getDate() + delta);
  const today = doseDayOf(now);
  return next.getTime() > today.getTime() ? today : next;
}
