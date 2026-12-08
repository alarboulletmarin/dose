import { KA, type Dose, type Params, type Trend } from './types';

const HOUR_MS = 3_600_000;

const keOf = ({ halfLifeH }: Params) => Math.LN2 / halfLifeH;

/** Bateman : mg présents `dtH` heures après une prise de `mg`. */
export function bateman(mg: number, dtH: number, ka: number, ke: number): number {
  if (dtH <= 0) return 0;
  if (Math.abs(ka - ke) < 1e-9) return mg * ka * dtH * Math.exp(-ke * dtH);
  return ((mg * ka) / (ka - ke)) * (Math.exp(-ke * dtH) - Math.exp(-ka * dtH));
}

export function tMax(ka: number, ke: number): number {
  return Math.abs(ka - ke) < 1e-9 ? 1 / ka : Math.log(ka / ke) / (ka - ke);
}

// Prises déjà bues et plus jeunes que 10 demi-vies, avec leur âge en heures.
function active(intakes: readonly Dose[], t: number, params: Params) {
  return intakes
    .map(({ mg, takenAt }) => ({ mg, dtH: (t - takenAt) / HOUR_MS }))
    .filter(({ dtH }) => dtH > 0 && dtH < 10 * params.halfLifeH);
}

export function amountAt(intakes: readonly Dose[], t: number, params: Params): number {
  const ke = keOf(params);
  return active(intakes, t, params).reduce((sum, { mg, dtH }) => sum + bateman(mg, dtH, KA, ke), 0);
}

export function trendAt(intakes: readonly Dose[], t: number, params: Params): Trend {
  if (amountAt(intakes, t, params) < 1) return 'rest';
  const ke = keOf(params);
  // dQ/dt analytique, en mg/h (ke reste loin de KA avec les préréglages)
  const slope = active(intakes, t, params).reduce(
    (sum, { mg, dtH }) =>
      sum + ((mg * KA) / (KA - ke)) * (KA * Math.exp(-KA * dtH) - ke * Math.exp(-ke * dtH)),
    0,
  );
  if (slope > 0.5) return 'rising';
  if (slope < -0.5) return 'falling';
  return 'stable';
}

export function peakOf(dose: number, params: Params): { tMaxH: number; amount: number } {
  const ke = keOf(params);
  const tMaxH = tMax(KA, ke);
  return { tMaxH, amount: bateman(dose, tMaxH, KA, ke) };
}
