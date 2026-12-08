export const LANGUAGES = {
  fr: { locale: 'fr-FR' },
  en: { locale: 'en-GB' },
} as const;

export type Lang = keyof typeof LANGUAGES;

export function parseLanguage(raw: string | null | undefined): Lang {
  return raw?.toLowerCase().startsWith('fr') ? 'fr' : 'en';
}
