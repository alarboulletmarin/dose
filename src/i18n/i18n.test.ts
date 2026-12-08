import { IntlMessageFormat } from 'intl-messageformat';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { checkParity } from '../../scripts/check-i18n-parity';
import en from './en.json';
import { formatHour, formatMg, formatNumber, formatTime } from './format';
import fr from './fr.json';
import i18n, { currentLang, setLanguage } from './index';
import { parseLanguage } from './languages';

const at = (h: number, m = 0) => new Date(2026, 0, 15, h, m);

describe('catalogs', () => {
  it('have the same keys and parameters', () => {
    expect(checkParity(fr, en)).toEqual([]);
  });

  it('report missing, empty and mismatched messages', () => {
    const errors = checkParity(
      { a: 'x', b: ' ', c: '{n, plural, one {# {who}} other {#}}', d: '{time}' },
      { b: 'y', c: '{n, plural, one {#} other {#}}', d: '{hour}' },
    );
    expect(errors.map((e) => e.split(':')[0])).toEqual(['a', 'b', 'c', 'd']);
  });

  it.each([['fr', fr], ['en', en]])('compile every %s message', (lang, catalog) => {
    for (const message of Object.values(catalog)) {
      expect(() => new IntlMessageFormat(message, lang)).not.toThrow();
    }
  });
});

describe('t', () => {
  it.each([
    ['fr', '1 prise', '2 prises', 'Espresso ajouté'],
    ['en', '1 intake', '2 intakes', 'Espresso added'],
  ])('formats ICU messages in %s', (lng, one, two, added) => {
    const t = i18n.getFixedT(lng);
    expect(t('intakes.count', { n: 1 })).toBe(one);
    expect(t('intakes.count', { n: 2 })).toBe(two);
    expect(t('toast.added', { drink: 'Espresso' })).toBe(added);
  });
});

describe('language choice', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('maps fr prefixes to fr, anything else to en', () => {
    expect(['fr', 'FR-ca', 'en-US', 'de', '', undefined].map(parseLanguage)).toEqual(['fr', 'fr', 'en', 'en', 'en', 'en']);
  });

  it('stores an explicit choice, forgets it on auto and syncs <html lang>', async () => {
    const store = new Map<string, string>();
    const html = { lang: '' };
    vi.stubGlobal('document', { documentElement: html });
    vi.stubGlobal('navigator', { language: 'de-DE' });
    vi.stubGlobal('localStorage', {
      setItem: (k: string, v: string) => store.set(k, v),
      removeItem: (k: string) => store.delete(k),
    });
    await setLanguage('fr');
    expect([currentLang(), html.lang, store.get('dose-language')]).toEqual(['fr', 'fr', 'fr']);
    await setLanguage('auto');
    expect([currentLang(), html.lang, store.size]).toEqual(['en', 'en', 0]);
  });

  it('still switches when storage throws', async () => {
    const deny = () => {
      throw new Error('denied');
    };
    vi.stubGlobal('localStorage', { setItem: deny, removeItem: deny });
    await setLanguage('en');
    await setLanguage('fr');
    expect(currentLang()).toBe('fr');
  });
});

describe('formats', () => {
  it.each([
    [14, 20, '14h20', '2:20 pm'],
    [8, 0, '8h00', '8:00 am'],
    [0, 5, '0h05', '12:05 am'],
    [12, 0, '12h00', '12:00 pm'],
  ])('time %i:%i', (h, m, frText, enText) => {
    expect(formatTime(at(h, m), 'fr')).toBe(frText);
    expect(formatTime(at(h, m).getTime(), 'en')).toBe(enText);
  });

  it('axis hours', () => {
    expect([6, 14, 2, 0].map((h) => formatHour(at(h), 'fr'))).toEqual(['6h', '14h', '2h', '0h']);
    expect([6, 14, 0, 12].map((h) => formatHour(at(h), 'en'))).toEqual(['6 am', '2 pm', '12 am', '12 pm']);
  });

  it('numbers and mg', () => {
    expect(formatNumber(3.5, 'fr')).toBe('3,5');
    expect(formatNumber(3.5, 'en')).toBe('3.5');
    expect([-1, 0, 0.4, 0.99, 1, 98.9, 1000].map(formatMg)).toEqual(['< 1', '< 1', '< 1', '< 1', '1', '99', '1000']);
  });
});
