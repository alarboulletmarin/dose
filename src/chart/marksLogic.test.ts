import { describe, expect, it } from 'vitest';
import { markOffsets, moveMark } from './marksLogic';
import { pickBounds } from './pick';
const at = (h: number, m = 0) => new Date(2026, 11, 4, h, m).getTime();
const bounds = pickBounds(new Date(2026, 11, 4), at(14, 20));
describe('moveMark', () => {
  it('déplace par quart d’heure et borne au présent et au début', () => {
    expect(moveMark(at(10), 4, bounds)).toBe(at(11));
    expect(moveMark(at(14), 4, bounds)).toBe(at(14, 15));
    expect(moveMark(at(6), -1, bounds)).toBe(at(6));
  });
});
describe('markOffsets', () => {
  it('rend les prises superposées distinctes, sans décaler les autres', () => {
    expect(markOffsets([1, 1, 2, 1, 1])).toEqual([0, 12, 0, -12, 24]);
    expect(markOffsets([])).toEqual([]);
  });
});
