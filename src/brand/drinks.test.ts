import { describe, expect, it } from 'vitest';
import data from './pictograms.json';
import { PICTOGRAMS, pictogramPath } from './drinks';

const IDS = ['esp', 'dbl', 'ris', 'lun', 'fil', 'cap', 'lat', 'dec', 'noi', 'ver', 'mat', 'mte', 'ene', 'enl', 'col', 'perso'];
const count = (d: string) => d.split('M').length - 1;

describe('pictogrammes', () => {
  it('les 16 ids', () => expect(Object.keys(PICTOGRAMS)).toEqual(IDS));

  it.each(IDS)('%s : 16 × 16, symboles connus, non vide', (id) => {
    const rows = data.drinks[id as keyof typeof data.drinks];
    expect(rows).toHaveLength(16);
    for (const row of rows) {
      expect(row).toHaveLength(16);
      for (const ch of row) expect(Object.keys(data.legend)).toContain(ch);
    }
    expect(count(pictogramPath(id))).toBeGreaterThan(0);
  });

  it('niveaux tramés : le déca allume moins de pixels que l’espresso', () => {
    expect(count(pictogramPath('dec'))).toBeLessThan(count(pictogramPath('esp')));
  });

  it('size met à l’échelle ; id inconnu → perso', () => {
    expect(pictogramPath('esp', 32)).toContain('h2v2h-2z');
    expect(pictogramPath('toString')).toBe(pictogramPath('perso'));
    expect(pictogramPath('')).toBe(pictogramPath('perso'));
  });
});
