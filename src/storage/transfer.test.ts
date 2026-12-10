import { describe, expect, it } from 'vitest';
import { buildExport, exportFileName, parseImport } from './transfer';
import type { Intake, Settings } from './types';

const intake = (i: number): Intake => ({
  id: `id-${i}`,
  drinkId: 'esp',
  name: 'Espresso',
  mg: 60,
  takenAt: 1_790_000_000_000 + i * 60_000,
});
const current: Settings = { tourDone: true, halfLifeH: 7, bedtime: '00:30', theme: 'dark', lang: 'en', shortcuts: ['col', 'mat', 'fil'] };
const file = (over: object = {}) =>
  JSON.stringify({ app: 'dose', format: 1, settings: current, intakes: [intake(1)], ...over });
const one = (over: object) => parseImport(file({ intakes: [{ ...intake(1), ...over }] }));
const first = (over: object) => {
  const r = one(over);
  if (!r.ok) throw new Error('rejected');
  return r.intakes[0]!;
};

describe('export', () => {
  it.each([0, 1, 1000])('round-trips %i intakes', (n) => {
    const intakes = Array.from({ length: n }, (_, i) => intake(i));
    const out = buildExport(current, intakes, new Date('2026-12-08T10:00:00Z'));
    expect(out.exportedAt).toBe('2026-12-08T10:00:00.000Z');
    expect(parseImport(JSON.stringify(out))).toEqual({ ok: true, settings: current, intakes });
  });

  it('marks the file tadose and still reads files exported as dose', () => {
    expect(buildExport(current, [], new Date()).app).toBe('tadose');
    expect(parseImport(file({ app: 'tadose' })).ok).toBe(true);
    expect(parseImport(file({ app: 'dose' })).ok).toBe(true);
    expect(parseImport(file({ app: 'autre' })).ok).toBe(false);
  });

  it('names the file after the local date', () => {
    expect(exportFileName(new Date(2026, 0, 5, 0, 0))).toBe('tadose-2026-01-05.json');
    expect(exportFileName(new Date(2026, 11, 31, 23, 59))).toBe('tadose-2026-12-31.json');
  });
});

describe('import', () => {
  it.each([
    ['empty file', ''],
    ['invalid JSON', '{'],
    ['null', 'null'],
    ['array', '[]'],
    ['wrong app', file({ app: 'other' })],
    ['wrong format', file({ format: 2 })],
    ['format as string', file({ format: '1' })],
    ['missing intakes', file({ intakes: undefined })],
    ['intakes not an array', file({ intakes: {} })],
    ['null intake', file({ intakes: [intake(1), null] })],
    // JSON n'a ni NaN ni Infinity : voici les formes qu'ils prennent dans un fichier
    ['NaN literal', file().replace('"mg":60', '"mg":NaN')],
    ['NaN written as null', file({ intakes: [{ ...intake(1), mg: NaN }] })],
    ['infinite mg', file().replace('"mg":60', '"mg":1e999')],
    ['missing mg', file({ intakes: [{ ...intake(1), mg: undefined }] })],
    ['takenAt as string', file({ intakes: [{ ...intake(1), takenAt: '2026-12-08' }] })],
    ['takenAt out of Date range', file({ intakes: [{ ...intake(1), takenAt: 1e300 }] })],
  ])('rejects %s', (_, text) => {
    expect(parseImport(text)).toEqual({ ok: false });
  });

  it('clamps mg to 0..1000', () => {
    expect(first({ mg: -5 }).mg).toBe(0);
    expect(first({ mg: 0 }).mg).toBe(0);
    expect(first({ mg: 1000 }).mg).toBe(1000);
    expect(first({ mg: 5000 }).mg).toBe(1000);
  });

  it('truncates names to 40 characters without splitting an emoji', () => {
    const name = 'é'.repeat(39) + '\u{1F375}x'; // 41 caractères
    expect(first({ name }).name).toBe('é'.repeat(39) + '\u{1F375}');
    expect(first({ name: 12 }).name).toBe('');
  });

  it('keeps unknown drinks, and fills a missing id or drinkId', () => {
    expect(first({ drinkId: 'americano' }).drinkId).toBe('americano');
    expect(first({ drinkId: undefined }).drinkId).toBe('perso');
    expect(first({ id: undefined }).id).toMatch(/^[0-9a-f-]{36}$/);
  });

  it('gives duplicated ids a new one', () => {
    const r = parseImport(file({ intakes: [intake(1), intake(1)] }));
    expect(r.ok && new Set(r.intakes.map((i) => i.id)).size).toBe(2);
  });

  it('keeps the current value of each invalid or missing setting', () => {
    const settings = { halfLifeH: 4, bedtime: '22:15', theme: 'light', shortcuts: ['esp', 'esp', 'noi'], extra: 1 };
    const r = parseImport(file({ settings }), current);
    expect(r.ok && r.settings).toEqual({ ...current, theme: 'light' });
    const none = parseImport(file({ settings: undefined }), current);
    expect(none.ok && none.settings).toEqual(current);
  });
});
