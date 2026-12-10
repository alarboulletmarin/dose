import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

// Les 9 paires de DESIGN.md §2.3, lues dans tokens.css : [premier plan, fond, ratio sombre, ratio clair, seuil]
const PAIRS: [string, string, number, number, number][] = [
  ['fg', 'bg', 17.1, 16.8, 4.5],
  ['fg', 's1', 15.8, 14.9, 4.5],
  ['muted', 's1', 7.8, 6.9, 4.5],
  ['muted', 's2', 6.8, 6.0, 4.5],
  ['on-accent', 'accent', 10.0, 5.4, 4.5],
  ['accent', 's1', 9.3, 4.8, 3],
  ['line', 's1', 13.2, 14.9, 3],
  ['past', 's1', 9.3, 3.8, 3],
  // DESIGN §2.3 annonce 2,1 en clair ; le calcul WCAG donne 2,6 (écart de doc, signalé). Projection : densité et pointillé portent l'information.
  ['fut', 's1', 4.3, 2.6, 0],
];

const css = readFileSync('src/styles/tokens.css', 'utf-8');
const token = (name: string, theme: 0 | 1): string => {
  const m = css.match(new RegExp(`--${name}: light-dark\\((#[0-9A-Fa-f]{6}), (#[0-9A-Fa-f]{6})\\)`));
  if (!m) throw new Error(`token --${name} introuvable`);
  return m[theme === 0 ? 2 : 1]!; // light-dark(clair, sombre)
};

const lum = (hex: string) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
};
const ratio = (a: string, b: string) => {
  const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x);
  return (hi! + 0.05) / (lo! + 0.05);
};

describe('contrastes DESIGN §2.3', () => {
  for (const [theme, label] of [[0, 'sombre'], [1, 'clair']] as const) {
    for (const [fg, bg, dark, light, min] of PAIRS) {
      it(`--${fg} sur --${bg}, ${label}`, () => {
        const r = ratio(token(fg, theme), token(bg, theme));
        expect(r).toBeCloseTo(theme === 0 ? dark : light, 1); // documenté à 0,1 près
        expect(r).toBeGreaterThanOrEqual(min);
      });
    }
  }
  // Paires réellement composées à l'écran (toast inversé, étiquettes sur s2, état choisi, focus) : le seuil seul, sans ratio documenté.
  const COMPOSED: [string, string, number, string][] = [
    ['bg', 'fg', 4.5, 'texte du toast inversé'],
    ['fg', 'bg', 4.5, 'pastille d’action du toast'],
    ['fg', 's2', 4.5, 'texte sur s2'],
    ['fg', 'sheet', 4.5, 'texte de feuille'],
    ['muted', 'sheet', 4.5, 'libellé secondaire de feuille'],
    ['muted', 'bg', 4.5, 'libellé secondaire du fond'],
    ['fg', 'seg-on', 4.5, 'option de segment choisie'],
    ['muted', 's2', 4.5, 'option de segment non choisie, CTA désactivé'],
    ['accent', 'bg', 3, 'anneau de focus sur le fond'],
    ['accent', 'sheet', 3, 'anneau de focus en feuille'],
    ['accent', 's2', 3, 'anneau de focus sur s2'],
  ];
  for (const [theme, label] of [[0, 'sombre'], [1, 'clair']] as const) {
    for (const [fg, bg, min, what] of COMPOSED) {
      it(`composé : ${what} (--${fg} sur --${bg}), ${label}`, () => {
        expect(ratio(token(fg, theme), token(bg, theme))).toBeGreaterThanOrEqual(min);
      });
    }
  }
  it('voiles en espresso rgba(13,10,8)', () => {
    expect(css).toMatch(/--scrim-light: rgba\(13, 10, 8, 0\.25\)/);
    expect(css).toMatch(/--scrim: rgba\(13, 10, 8, 0\.55\)/);
  });
});
