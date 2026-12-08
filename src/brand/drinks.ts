// Pictogrammes des boissons (DESIGN.md §6) : cartes 16 × 16 tramées. Pur.
import data from './pictograms.json' with { type: 'json' };
import { BAYER4 } from './bean.ts';

export type DrinkId = keyof typeof data.drinks;

export const PICTOGRAMS: Readonly<Record<DrinkId, readonly string[]>> = data.drinks;

const LEVELS: Readonly<Record<string, number>> = data.legend;

const isDrinkId = (id: string): id is DrinkId => Object.hasOwn(PICTOGRAMS, id);

/** Chemin en unités de `size` (viewBox 0 0 size size). Un id inconnu prend « perso ». */
export function pictogramPath(id: string, size: number = data.size): string {
  const map = PICTOGRAMS[isDrinkId(id) ? id : 'perso'];
  const k = size / data.size;
  let d = '';
  map.forEach((row, y) => {
    for (let x = 0; x < row.length; x++)
      if ((LEVELS[row[x]!] ?? 0) > (BAYER4[y % 4]![x % 4]! + 0.5) / 16)
        d += `M${x * k} ${y * k}h${k}v${k}h-${k}z`;
  });
  return d;
}
