// Thème Auto / Clair / Sombre (DESIGN.md §2.4). La préférence est copiée dans localStorage
// pour que le script de index.html l'applique avant le premier rendu.
export type ThemePref = 'auto' | 'light' | 'dark';

export const THEME_STORAGE_KEY = 'dose-theme';
// Recopié dans index.html, qui ne peut rien importer : changer l'un, changer l'autre.
export const THEME_COLOR = { light: '#F7EEDC', dark: '#0D0A08' } as const;

export function resolveTheme(pref: ThemePref, systemDark: boolean): 'light' | 'dark' {
  return pref === 'auto' ? (systemDark ? 'dark' : 'light') : pref;
}

const media = () => window.matchMedia('(prefers-color-scheme: dark)');

export function parseThemePref(raw: unknown): ThemePref {
  return raw === 'light' || raw === 'dark' ? raw : 'auto';
}

function storedPref(): ThemePref {
  try {
    return parseThemePref(localStorage.getItem(THEME_STORAGE_KEY));
  } catch {
    return 'auto';
  }
}

// lu au chargement : index.html a déjà appliqué cette préférence
let current: ThemePref = typeof localStorage === 'undefined' ? 'auto' : storedPref();

function paint(): void {
  const root = document.documentElement;
  if (current === 'auto') delete root.dataset.theme;
  else root.dataset.theme = current;
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', THEME_COLOR[resolveTheme(current, media().matches)]);
}

export function applyTheme(pref: ThemePref): void {
  current = pref;
  try {
    localStorage.setItem(THEME_STORAGE_KEY, pref);
  } catch {
    // stockage refusé : le thème vaut pour cette visite
  }
  paint();
}

/** Suit le système tant que le thème est Auto. */
export function watchSystemTheme(): () => void {
  const m = media();
  const onChange = () => current === 'auto' && paint();
  m.addEventListener('change', onChange);
  return () => m.removeEventListener('change', onChange);
}
