import { expect, it } from 'vitest';
import { parseThemePref, resolveTheme } from './theme';

it('resolveTheme', () => {
  expect(resolveTheme('auto', true)).toBe('dark');
  expect(resolveTheme('auto', false)).toBe('light');
  expect(resolveTheme('light', true)).toBe('light');
  expect(resolveTheme('dark', false)).toBe('dark');
});

it('parseThemePref : inconnu, absent ou ancien → auto', () => {
  expect(parseThemePref('light')).toBe('light');
  expect(parseThemePref('dark')).toBe('dark');
  for (const v of [null, '', 'system', 'DARK', 42]) expect(parseThemePref(v)).toBe('auto');
});
