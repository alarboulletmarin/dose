import { describe, expect, it } from 'vitest';
import { BEAN_GRID, beanCells, beanPath } from './bean';

describe('bean', () => {
  it.each(['full', 'diffusion', 'minimal'] as const)('%s : cellules dans la grille, sans doublon', (v) => {
    const n = BEAN_GRID[v];
    const cells = beanCells(v);
    expect(cells.length).toBeGreaterThan(n * 2);
    expect(cells.every(([x, y]) => x >= 0 && y >= 0 && x < n && y < n)).toBe(true);
    expect(new Set(cells.map((c) => c.join())).size).toBe(cells.length);
  });

  it('le sillon éteint le centre du grain plein', () => {
    expect(beanCells('full').some(([x, y]) => x === 12 && y === 12)).toBe(false);
  });

  it('gap 0 : carrés d’une cellule entière', () => {
    expect(beanPath('minimal')).toMatch(/^M\d+ \d+h1v1h-1z/);
    expect(beanPath('full', 0.12)).toContain('h0.88v0.88h-0.88z');
  });

  it('rendu stable (instantané du minimal)', () => {
    expect(beanCells('minimal').length).toMatchInlineSnapshot(`116`);
  });
});
