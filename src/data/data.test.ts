import { describe, expect, it } from 'vitest';
import pictograms from '../brand/pictograms.json';
import en from '../i18n/en.json';
import fr from '../i18n/fr.json';
import { BEVERAGES, drinkName, getBeverage } from './beverages';
import { REFERENCES, getReference } from './references';

describe('beverages', () => {
  it('has 15 unique drinks, each with a pictogram and a name in both languages', () => {
    const ids = BEVERAGES.map((b) => b.id);
    expect(new Set(ids).size).toBe(15);
    for (const id of ids) {
      expect(pictograms.drinks).toHaveProperty(id);
      expect(fr).toHaveProperty([`drink.${id}`]);
      expect(en).toHaveProperty([`drink.${id}`]);
    }
  });

  it('groups them like the prototype', () => {
    const of = (c: string) => BEVERAGES.filter((b) => b.category === c).map((b) => b.id).join(' ');
    expect(of('coffee')).toBe('esp dbl fil cap lun ris lat dec');
    expect(of('tea')).toBe('noi ver mat mte');
    expect(of('energy')).toBe('ene enl col');
  });

  it('matches SCIENCE §7 amounts', () => {
    expect(BEVERAGES.map((b) => b.mg)).toEqual([60, 120, 90, 60, 80, 50, 60, 2, 50, 22, 60, 70, 80, 160, 40]);
  });

  it('only points to existing sources', () => {
    for (const b of BEVERAGES) if (b.sourceId) expect(getReference(b.sourceId)).toBeDefined();
  });

  it('names unknown ids as a generic drink', () => {
    const t = (key: string) => key;
    expect(getBeverage('americano')).toBeUndefined();
    expect(drinkName('esp', t)).toBe('drink.esp');
    expect(drinkName('americano', t)).toBe('drink.perso');
  });
});

describe('references', () => {
  it('lists the 16 sources of SCIENCE §9 with https links', () => {
    expect(REFERENCES).toHaveLength(16);
    expect(new Set(REFERENCES.map((r) => r.id)).size).toBe(16);
    for (const r of REFERENCES) expect(r.url).toMatch(/^https:\/\//);
  });
});
