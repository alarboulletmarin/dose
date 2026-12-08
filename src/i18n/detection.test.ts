import { afterEach, expect, it, vi } from 'vitest';

// Fichier à part : le détecteur mémorise la disponibilité de localStorage à son premier appel.
const store = new Map<string, string>();
const setItem = vi.fn();
const storage = { getItem: (k: string) => store.get(k) ?? null, setItem, removeItem: () => {} };

afterEach(() => vi.unstubAllGlobals());

it.each([
  [null, 'en-US', 'en'],
  [null, 'fr-BE', 'fr'],
  ['fr', 'en-US', 'fr'],
  ['en', 'fr-FR', 'en'],
])('detects at init (stored %s, browser %s) without writing', async (stored, browser, expected) => {
  store.clear();
  if (stored) store.set('dose-language', stored);
  const html = { lang: '' };
  vi.stubGlobal('window', { localStorage: storage });
  vi.stubGlobal('localStorage', storage);
  vi.stubGlobal('navigator', { language: browser, languages: [browser] });
  vi.stubGlobal('document', { documentElement: html });
  vi.resetModules();
  const { currentLang } = await import('./index');
  expect([currentLang(), html.lang]).toEqual([expected, expected]);
  // La sonde du détecteur écrit sa propre clé, jamais la nôtre.
  expect(setItem.mock.calls.filter(([k]) => k === 'dose-language')).toEqual([]);
});
