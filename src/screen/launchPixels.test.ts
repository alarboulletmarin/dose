import { describe, expect, it } from 'vitest';
import { BEAN_GRID, beanCells } from '@/brand/bean';
import { assignTargets, cellsOfPath, makePixels, pixelAt, type Geometry } from './launchPixels';

// le lancement dessine la version Diffusion (DESIGN §1.3)
const GRID = BEAN_GRID.diffusion;
const cells = beanCells('diffusion');
const g: Geometry = { ox: 111, oy: 285, cell: 7, small: 2.8 };
const targets = Array.from({ length: 96 }, (_, col) => ({ x: 28 + col * 3.5, y: 300 + (col % 5) * 3.5, col }));

describe('launchPixels', () => {
  it('un pixel par cellule du grain, déterministe', () => {
    expect(makePixels(cells, GRID)).toHaveLength(cells.length);
    expect(makePixels(cells, GRID)).toEqual(makePixels(cells, GRID));
  });

  it('le dernier pixel est posé avant 1 040 ms', () => {
    const last = Math.max(...makePixels(cells, GRID).map((p) => p.delay + 620));
    expect(last).toBeLessThanOrEqual(1040);
  });

  it('les pixels vont de gauche à droite vers la courbe, décalage de 0 à 300 ms', () => {
    const px = makePixels(cells, GRID);
    assignTargets(px, targets, 96);
    const sorted = [...px].sort((a, b) => a.tx - b.tx || a.ty - b.ty);
    for (let i = 1; i < sorted.length; i++) expect(sorted[i]!.gx).toBeGreaterThanOrEqual(sorted[i - 1]!.gx);
    for (const p of px) {
      expect(p.fd).toBeGreaterThanOrEqual(0);
      expect(p.fd).toBeLessThan(300);
    }
  });

  it('avant son départ un pixel est absent ; au repos il est sur sa cellule ; à la fin il est sur la courbe à 0,8 cellule', () => {
    const px = makePixels(cells, GRID);
    assignTargets(px, targets, 96);
    const p = px[0]!;
    expect(pixelAt(p, p.delay - 1, g)).toBeNull();
    const rest = pixelAt(p, 1040, g)!;
    expect(rest.x).toBeCloseTo(g.ox + p.tx * g.cell + (g.cell - rest.size) / 2, 5);
    expect(rest.size).toBeCloseTo(0.88 * g.cell, 5);
    const end = pixelAt(p, 2340, g)!;
    expect(end).toEqual({ x: p.gx, y: p.gy, size: 2.8 });
  });

  it('lit les cellules d\'un chemin du graphique', () => {
    expect(cellsOfPath('M3 45m.1 .1h.8v.8h-.8zM10 2m.1 .1h.8v.8h-.8z')).toEqual([{ col: 3, row: 45 }, { col: 10, row: 2 }]);
    expect(cellsOfPath('')).toEqual([]);
  });
});
