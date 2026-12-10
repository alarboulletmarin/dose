import { describe, expect, it } from 'vitest';
import { nz } from '@/chart/noise';
import { PICTOGRAMS } from '@/brand/drinks';
import { addedCells, flightEnd, flightPath, flightPixel, flightSources, flightTargets, makeFlight, shiverSeed, FLIGHT_MS } from './flight';

const icon = { x: 100, y: 700, size: 16 };

describe('flightSources', () => {
  const src = flightSources('esp', icon);
  it('est déterministe et reste dans le pictogramme, à la place exacte', () => {
    expect(flightSources('esp', icon)).toEqual(src);
    expect(src.length).toBeGreaterThan(10);
    for (const s of src) {
      expect(s.x).toBeGreaterThan(100);
      expect(s.x).toBeLessThan(116);
      expect(s.y).toBeGreaterThan(700);
      expect(s.y).toBeLessThan(716);
    }
  });
  it('part de pixels `#` toujours, `+` une fois sur deux environ, jamais du vide', () => {
    const map = PICTOGRAMS.esp;
    const full = map.join('').split('').filter((c) => c === '#').length;
    expect(src.length).toBeGreaterThanOrEqual(full);
    expect(src.length).toBeLessThan(map.join('').replace(/ /g, '').length);
    for (const s of src) expect(map[Math.floor(s.y - 700)]![Math.floor(s.x - 100)]).not.toBe(' ');
  });
  it('départ = 60 ms · nz + 5 ms · (15 − ligne) : le bas part en premier', () => {
    for (const s of src) {
      const x = Math.floor(s.x - 100);
      const y = Math.floor(s.y - 700);
      expect(s.delay).toBe(Math.round(nz(x, y, 64) * 60 + (15 - y) * 5));
    }
    expect(Math.min(...src.map((s) => s.delay))).toBeGreaterThanOrEqual(0);
    expect(Math.max(...src.map((s) => s.delay))).toBeLessThanOrEqual(135);
  });
  it('suit l’échelle du pictogramme et un id inconnu prend « perso »', () => {
    const big = flightSources('esp', { ...icon, size: 32 });
    expect(big.map((s) => s.x)).toEqual(src.map((s) => 100 + (s.x - 100) * 2));
    expect(flightSources('inconnu', icon)).toEqual(flightSources('perso', icon));
  });
});

describe('cibles', () => {
  const geom = { from: [0, 0, 100, 100], to: [0, 50, 100, 200], yMax: 200, rows: 20, x: 0, y: 0, cell: 4 };
  it('addedCells : seulement entre l’ancienne et la nouvelle courbe', () => {
    const cells = addedCells(geom);
    expect(cells.filter(([c]) => c === 1)).toHaveLength(5); // 0 → 50 mg sur 200 : 5 lignes
    expect(cells.filter(([c]) => c === 3)).toHaveLength(10); // 100 → 200 mg
    expect(cells.filter(([c]) => c === 0 || c === 2)).toHaveLength(0);
    expect(addedCells({ ...geom, to: geom.from })).toEqual([]);
    expect(addedCells({ ...geom, to: [0, 0, 50, 100] })).toEqual([]); // courbe qui baisse
    for (const [c, y] of cells) {
      expect(c).toBeGreaterThanOrEqual(1);
      expect(y).toBeGreaterThanOrEqual(0);
      expect(y).toBeLessThan(20);
    }
  });
  it('flightTargets : graine fixe, une cible par pixel dans la zone, vide si aucune cellule', () => {
    const cells = addedCells(geom);
    const t = flightTargets(30, cells);
    expect(t).toHaveLength(30);
    expect(flightTargets(30, cells)).toEqual(t);
    for (const c of t) expect(cells).toContainEqual(c);
    expect(flightTargets(5, [])).toEqual([]);
    expect(makeFlight('esp', icon, { ...geom, to: geom.from })).toBeNull();
  });
});

describe('trajet', () => {
  const g = { from: [0], to: [100], yMax: 100, rows: 40, x: 10, y: 20, cell: 5 };
  const f = makeFlight('esp', icon, g)!;
  it('part du pictogramme, arrive dans sa cellule à 0,8 cellule, puis disparaît', () => {
    const j = 0;
    const s = f.sources[j]!;
    const start = flightPixel(f, j, s.delay)!;
    expect(start.x).toBeCloseTo(s.x);
    expect(start.y).toBeCloseTo(s.y);
    expect(start.z).toBeCloseTo(1);
    const late = flightPixel(f, j, s.delay + FLIGHT_MS - 1)!;
    const [c, r] = f.targets[j]!;
    expect(Math.abs(late.x - (10 + (c + 0.4) * 5))).toBeLessThan(1);
    expect(Math.abs(late.y - (20 + (r + 0.4) * 5))).toBeLessThan(1);
    expect(late.z).toBeGreaterThan(3.9);
    expect(late.z).toBeLessThanOrEqual(4);
    expect(flightPixel(f, j, s.delay + FLIGHT_MS)).toBeNull();
  });
  it('avant son départ le pixel reste en place ; l’arc monte de 30 à 140 px au-dessus', () => {
    const s = f.sources[1]!;
    expect(flightPixel(f, 1, -50)).toMatchObject({ x: s.x, y: s.y, z: 1 });
    let top = Infinity;
    for (let e = s.delay; e < s.delay + FLIGHT_MS; e += 4) top = Math.min(top, flightPixel(f, 1, e)!.y);
    expect(top).toBeLessThan(Math.min(s.y, 20 + (f.targets[1]![1] + 0.4) * 5));
  });
  it('flightPath : un seul `d`, vide quand tout est arrivé', () => {
    expect(flightPath(f, 0)).toMatch(/^M/);
    expect(flightPath(f, flightEnd(f))).toBe('');
    expect(flightEnd(f)).toBeLessThanOrEqual(135 + FLIGHT_MS);
  });
});

describe('frisson', () => {
  const cells = Array.from({ length: 2000 }, (_, i) => [i % 96, Math.floor(i / 96)] as const);
  const moving = (t: number) => cells.filter(([x, y]) => shiverSeed(x, y, t) !== 0).length;
  it('part décroissante de 100 % à 0 en 900 ms', () => {
    expect(moving(0)).toBe(2000);
    expect(moving(450) / 2000).toBeGreaterThan(0.4);
    expect(moving(450) / 2000).toBeLessThan(0.6);
    expect(moving(899)).toBeLessThan(20);
    expect(moving(900)).toBe(0);
    expect(moving(5000)).toBe(0);
    expect(moving(-10)).toBe(2000);
  });
  it('graine 40 + ⌊t / 70⌋ ; une cellule qui a rejoint la graine 0 n’en repart pas', () => {
    expect(shiverSeed(0, 0, 0)).toBe(40);
    const s = cells.find(([x, y]) => shiverSeed(x, y, 100) !== 0)!;
    expect(shiverSeed(s[0], s[1], 100)).toBe(41);
    expect(shiverSeed(s[0], s[1], 139)).toBe(41);
    expect(shiverSeed(s[0], s[1], 140)).toBe(42);
    for (const [x, y] of cells) {
      let was0 = false;
      for (let t = 0; t <= 900; t += 70) {
        const z = shiverSeed(x, y, t) === 0;
        if (was0) expect(z).toBe(true);
        was0 = z;
      }
    }
  });
});
