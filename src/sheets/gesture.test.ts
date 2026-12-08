import { describe, expect, it } from 'vitest';
import { isDrag, shouldClose } from './gesture';

describe('isDrag', () => {
  it.each([[-100, false], [-6, false], [0, false], [5, false], [5.9, false], [6, true], [7, true]])('%s px → %s', (dy, out) => {
    expect(isDrag(dy)).toBe(out);
  });
});

describe('shouldClose', () => {
  it.each([[249, false], [250, false], [251, true]])('distance lente %s px sur 1000', (dy, out) => {
    expect(shouldClose({ dy, height: 1000, velocity: 0.1 })).toBe(out);
  });

  it.each([
    [40, 0.6, false],
    [40, 0.61, false],
    [41, 0.6, false],
    [41, 0.61, true],
  ])('%s px à %s px/ms → %s', (dy, velocity, out) => {
    expect(shouldClose({ dy, height: 800, velocity })).toBe(out);
  });

  it('ne ferme pas vers le haut', () => {
    expect(shouldClose({ dy: -300, height: 800, velocity: -2 })).toBe(false);
  });
});
