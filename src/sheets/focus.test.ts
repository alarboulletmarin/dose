import { describe, expect, it } from 'vitest';
import { trapTarget } from './focus';

describe('trapTarget', () => {
  it.each([
    [0, -1, false, 'panel'],
    [0, -1, true, 'panel'],
    [1, 0, false, 'first'],
    [1, 0, true, 'last'],
    [3, -1, false, 'first'],
    [3, -1, true, 'last'],
    [3, 0, false, null],
    [3, 0, true, 'last'],
    [3, 1, false, null],
    [3, 1, true, null],
    [3, 2, false, 'first'],
    [3, 2, true, null],
  ] as const)('%s éléments, index %s, maj %s → %s', (count, index, shift, out) => {
    expect(trapTarget(count, index, shift)).toBe(out);
  });
});
