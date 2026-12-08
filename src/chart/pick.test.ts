import { describe, expect, it } from 'vitest';
import { dropTime, exploreBounds, pickBounds, snap, stepTime, STEP_MS } from './pick';

const at = (h: number, m = 0, d = 4) => new Date(2026, 11, d, h, m).getTime();
const day = new Date(2026, 11, 4);
const today = pickBounds(day, at(14, 20));
const past = pickBounds(new Date(2026, 11, 3), at(14, 20));

describe('pickBounds', () => {
  it('aujourd’hui : jamais après maintenant, au quart d’heure inférieur', () => expect(today.max).toBe(at(14, 15)));
  it('jour passé : toute la journée', () => expect(past.max).toBe(at(1, 45, 4)));
  it('à 6h00 pile, une seule heure', () => expect(pickBounds(day, at(6)).max).toBe(at(6)));
  it('après 2h (veille encore en cours) : dernier pas de la fenêtre', () =>
    expect(pickBounds(day, at(3, 0, 5)).max).toBe(at(1, 45, 5)));
});

describe('snap', () => {
  it('arrondit à 15 min', () => expect(snap(at(10, 8), today)).toBe(at(10, 15)));
  it('borne à 6h et à maintenant', () => {
    expect(snap(at(2), today)).toBe(at(6));
    expect(snap(at(14, 19), today)).toBe(at(14, 15));
    expect(snap(at(23), today)).toBe(at(14, 15));
  });
});

describe('dropTime', () => {
  const rect = { left: 100, right: 300, top: 100, bottom: 200, width: 200 };
  it('x → heure', () => expect(dropTime(140, 150, rect, today)).toBe(at(10)));
  it('à droite de maintenant : ramené à maintenant', () => expect(dropTime(299, 150, rect, today)).toBe(at(14, 15)));
  it('hors du graphique : annulé', () => {
    expect(dropTime(99, 150, rect, today)).toBeNull();
    expect(dropTime(301, 150, rect, today)).toBeNull();
    expect(dropTime(150, 59, rect, today)).toBeNull();
    expect(dropTime(150, 241, rect, today)).toBeNull();
    expect(dropTime(150, 240, rect, today)).not.toBeNull();
  });
});

describe('stepTime', () => {
  it('±15 min, futur compris', () => {
    expect(stepTime(at(14, 20), 1, today)).toBe(at(14, 35));
    expect(stepTime(at(14, 20), -1, today)).toBe(at(14, 5));
  });
  it('butées de la fenêtre', () => {
    expect(stepTime(at(6), -1, today)).toBeNull();
    expect(stepTime(at(6, 5), -1, today)).toBe(at(6));
    expect(stepTime(today.to - STEP_MS, 1, today)).toBeNull();
    expect(stepTime(at(3, 0, 5), 1, today)).toBeNull();
    expect(stepTime(at(3, 0, 5), -1, today)).toBe(today.to - STEP_MS);
  });
});

describe('exploreBounds', () => {
  it('explore le futur sans changer les bornes du dépôt', () => {
    const bounds = exploreBounds(day);
    expect(snap(at(23), bounds)).toBe(at(23));
    expect(snap(bounds.to, bounds)).toBe(at(1, 45, 5));
    expect(today.max).toBe(at(14, 15));
  });
});
