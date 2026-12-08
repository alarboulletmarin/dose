import { describe, expect, it } from 'vitest';
import { BAYER4 } from '../brand/bean';
import {
  cellIntensity, chartGrid, columnTimes, ditherPath, gridLines, pixel, topLinePath, tween, yMax,
} from './dither';

const cells = (d: string) =>
  [...d.matchAll(/M([\d.]+) ([\d.]+)m/g)].map((m) => [Number(m[1]), Number(m[2])] as const);
const base = { rows: 46, yMax: 200, density: 1 };
const full = Array<number>(8).fill(200);

describe('yMax', () => {
  it.each([[0, 200], [49, 200], [50, 200], [51, 300], [250, 400], [251, 500], [100_000, 100_200]])(
    'pic %d → %d', (peak, max) => expect(yMax(peak)).toBe(max),
  );
});

describe('ditherPath', () => {
  it('intensité de DESIGN §4.2', () => {
    expect(cellIntensity(0, 1, 1)).toBeCloseTo(0.06 + 0.94 * 0.5 ** 1.5);
    expect(cellIntensity(9, 10, 0.5)).toBeCloseTo((0.06 + 0.94 * 0.95 ** 1.5) * 0.5);
  });

  it('allume exactement les cellules au-dessus du seuil Bayer, ligne 0 en bas', () => {
    const lit = new Set(cells(ditherPath(full, base)).map(String));
    for (let i = 0; i < full.length; i++)
      for (let r = 0; r < 46; r++)
        expect(lit.has(String([i, 45 - r]))).toBe(cellIntensity(r, 46, 1) > (BAYER4[r % 4]![i % 4]! + 0.5) / 16);
  });

  it('colonne pleine à densité 1 : la cellule du haut est toujours allumée', () => {
    const top = cells(ditherPath(full, base)).filter(([, y]) => y === 0);
    expect(top).toHaveLength(full.length);
  });

  it('colonnes vides, négatives, sous une cellule, ou aucune colonne : rien', () => {
    expect(ditherPath([0, -5, 4], base)).toBe('');
    expect(ditherPath([], base)).toBe('');
  });

  it('densités 0,5 et 0,34 : de moins en moins de pixels', () => {
    const [a, b, c] = [1, 0.5, 0.34].map((density) => cells(ditherPath(full, { ...base, density })).length);
    expect(a).toBeGreaterThan(b!);
    expect(b).toBeGreaterThan(c!);
    expect(c).toBeGreaterThan(0);
  });

  it('borne les colonnes (toCol exclu) et coupe au haut du graphique', () => {
    const d = ditherPath(Array<number>(8).fill(250), { ...base, fromCol: 2, toCol: 5 });
    expect(new Set(cells(d).map(([x]) => x))).toEqual(new Set([2, 3, 4]));
    expect(cells(d).every(([, y]) => y >= 0 && y < 46)).toBe(true);
    expect(ditherPath(full, { ...base, fromCol: -3, toCol: 99 })).toBe(ditherPath(full, base));
  });

  it('base : ne remplit qu’au-dessus du trait existant', () => {
    const under = Array<number>(8).fill(100); // 23 cellules, trait en ligne 23
    expect(cells(ditherPath(full, { ...base, base: under })).every(([, y]) => 45 - y > 23)).toBe(true);
    expect(ditherPath(under, { ...base, base: under })).toBe('');
  });

  it('est déterministe', () => {
    expect(ditherPath(full, base)).toBe(ditherPath([...full], base));
  });
});

describe('topLinePath', () => {
  it('trait continu, pointillé, bornes et repos', () => {
    const v = [100, 100, 100, 100, 0, 1];
    expect(cells(topLinePath(v, 46, 200)).map(([x]) => x)).toEqual([0, 1, 2, 3]);
    expect(cells(topLinePath(v, 46, 200, 1, 6, 2)).map(([x]) => x)).toEqual([2]);
    expect(topLinePath([100], 46, 200)).toBe(pixel(0, 22));
    expect(topLinePath([9999], 46, 200)).toBe(pixel(0, 0));
  });
});

describe('géométrie', () => {
  it('centres de colonne', () => expect(columnTimes(0, 100, 4)).toEqual([12.5, 37.5, 62.5, 87.5]));
  it('graduations tous les 100 mg, sans le plafond', () => {
    expect(gridLines(46, 200)).toEqual([{ mg: 100, y: 22 }]);
    expect(gridLines(46, 400).map((l) => l.mg)).toEqual([100, 200, 300]);
  });
  it.each([[320, 96], [639, 96], [640, 160], [1023, 160], [1024, 200], [1440, 200]])(
    'largeur %d → %d colonnes', (w, cols) => expect(chartGrid(w).cols).toBe(cols),
  );
  it('tween : départ, arrivée exacte, bornes', () => {
    expect(tween([0], [10], 0)).toEqual([0]);
    expect(tween([0], [10], 0.5)).toEqual([8.75]);
    expect(tween([0.1], [0.3], 1)).toEqual([0.3]);
    expect(tween([0], [10], 7)).toEqual([10]);
    expect(tween([], [10], 0)).toEqual([10]);
  });
});
