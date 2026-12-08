import { snap, STEP_MS, type Bounds } from './pick';

export function moveMark(time: number, delta: number, bounds: Bounds): number {
  return snap(time + delta * STEP_MS, bounds);
}

/** Décale seulement le dessin ; les heures et l'ordre de tabulation sont conservés. */
export function markOffsets(times: readonly number[]): number[] {
  const seen = new Map<number, number>();
  return times.map((time) => {
    const index = seen.get(time) ?? 0;
    seen.set(time, index + 1);
    return index === 0 ? 0 : (index % 2 ? 1 : -1) * Math.ceil(index / 2) * 12;
  });
}
