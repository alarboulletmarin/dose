import { describe, expect, it } from 'vitest';
import { MORPH_MS, morph } from './useAnimatedValues';

describe('morph', () => {
  it('dure 350 ms et part de l’affichage courant', () => {
    expect(MORPH_MS).toBe(350);
    expect(morph([10, 50], [30, 0], 0)).toEqual([10, 50]);
    expect(morph([10, 50], [30, 0], 350)).toEqual([30, 0]);
    expect(morph([10, 50], [30, 0], 9999)).toEqual([30, 0]);
  });

  it('sortie amortie : plus de la moitié du chemin à mi-parcours, monotone', () => {
    expect(morph([0], [100], 175)[0]).toBeGreaterThan(50);
    const xs = [0, 50, 100, 200, 350].map((t) => morph([0], [100], t)[0]!);
    expect(xs).toEqual([...xs].sort((a, b) => a - b));
  });

  it('une interruption repart de la valeur affichée', () => {
    const mid = morph([0], [100], 100);
    expect(morph(mid, [0], 0)).toEqual(mid);
    expect(morph(mid, [0], 350)).toEqual([0]);
  });
});
