import i18n from 'i18next';
import LanguageDetector from 'i18next-browser-languagedetector';
import ICU from 'i18next-icu';
import { initReactI18next } from 'react-i18next';
import en from './en.json';
import fr from './fr.json';
import { LANGUAGES, parseLanguage, type Lang } from './languages';

export { useTranslation } from 'react-i18next';

const STORAGE_KEY = 'dose-language';

i18n.on('languageChanged', (lng) => {
  if (typeof document !== 'undefined') document.documentElement.lang = parseLanguage(lng);
});

void i18n
  .use(ICU)
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    initAsync: false,
    resources: { fr: { translation: fr }, en: { translation: en } },
    supportedLngs: Object.keys(LANGUAGES),
    fallbackLng: 'fr',
    keySeparator: false,
    nsSeparator: false,
    interpolation: { escapeValue: false },
    react: { useSuspense: false },
    detection: {
      order: ['localStorage', 'navigator'],
      lookupLocalStorage: STORAGE_KEY,
      convertDetectedLanguage: parseLanguage,
      // Rien n'est mis en cache : seul setLanguage écrit.
      caches: [],
    },
  });

export function currentLang(): Lang {
  return parseLanguage(i18n.resolvedLanguage ?? i18n.language);
}

export async function setLanguage(pref: 'auto' | Lang): Promise<void> {
  try {
    if (pref === 'auto') localStorage.removeItem(STORAGE_KEY);
    else localStorage.setItem(STORAGE_KEY, pref);
  } catch {
    // Stockage refusé ou plein : la langue s'applique quand même à cette visite.
  }
  await i18n.changeLanguage(pref === 'auto' ? parseLanguage(navigator.language) : pref);
}

export default i18n;
