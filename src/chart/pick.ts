// Placement des prises : pas de 15 min, jamais après maintenant. Pur.
import { chartWindow, isToday } from '../engine/daily.ts';

export const STEP_MS = 15 * 60_000;
/** Marge verticale autour du graphique où un lâcher compte encore (prototype). */
export const DROP_SLACK = 40;

export type Bounds = { from: number; to: number; max: number };

const floorStep = (t: number, from: number) => from + Math.floor((t - from) / STEP_MS) * STEP_MS;

export function pickBounds(day: Date, now: number): Bounds {
  const { from, to } = chartWindow(day);
  const last = to - STEP_MS;
  const max = isToday(day, now) ? Math.max(from, Math.min(last, floorStep(now, from))) : last;
  return { from, to, max };
}

export function snap(t: number, { from, max }: Bounds): number {
  return Math.max(from, Math.min(max, from + Math.round((t - from) / STEP_MS) * STEP_MS));
}

type Rect = { left: number; right: number; top: number; bottom: number; width: number };

/** Heure visée par le doigt, ou null hors du graphique. */
export function dropTime(x: number, y: number, rect: Rect, bounds: Bounds): number | null {
  if (rect.width <= 0 || x < rect.left || x > rect.right) return null;
  if (y < rect.top - DROP_SLACK || y > rect.bottom + DROP_SLACK) return null;
  return snap(bounds.from + ((x - rect.left) / rect.width) * (bounds.to - bounds.from), bounds);
}

/** ±15 min dans la feuille Ajouter : le futur est permis (prévoir), dans la fenêtre du graphique. */
export function stepTime(time: number, delta: -1 | 1, { from, to }: Bounds): number | null {
  const last = to - STEP_MS;
  if (delta < 0 ? time <= from : time >= last) return null;
  return Math.max(from, Math.min(last, time + delta * STEP_MS));
}

/** Exploration : toute la fenêtre, y compris les heures futures. */
export function exploreBounds(day: Date): Bounds {
  const { from, to } = chartWindow(day);
  return { from, to, max: to - STEP_MS };
}
