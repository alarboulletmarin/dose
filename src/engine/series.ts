import { chartWindow, doseDayOf } from './daily';
import { amountAt } from './model';
import type { Dose, Params } from './types';

export type Sample = { t: number; mg: number };

/** `steps` échantillons, pris au centre de chaque colonne de [from ; to]. */
export function series(
  intakes: readonly Dose[],
  from: number,
  to: number,
  steps: number,
  params: Params,
): Sample[] {
  return Array.from({ length: steps }, (_, i) => {
    const t = from + ((i + 0.5) * (to - from)) / steps;
    return { t, mg: amountAt(intakes, t, params) };
  });
}

export function residualAt(intakes: readonly Dose[], bedtime: number, params: Params): number {
  return amountAt(intakes, bedtime, params);
}

/** Les séries couvrent la fenêtre du graphique du jour de la prise hypothétique. */
export function simulate(
  intakes: readonly Dose[],
  hypothetical: Dose,
  bedtime: number,
  params: Params,
  steps = 200,
) {
  const all = [...intakes, hypothetical];
  const { from, to } = chartWindow(doseDayOf(hypothetical.takenAt));
  const without = residualAt(intakes, bedtime, params);
  const withIt = residualAt(all, bedtime, params);
  return {
    without,
    with: withIt,
    delta: withIt - without,
    seriesWithout: series(intakes, from, to, steps, params),
    seriesWith: series(all, from, to, steps, params),
  };
}
