import type { TFunction } from 'i18next';
import { LANGUAGES, type Lang } from './languages';

const pad = (n: number) => String(n).padStart(2, '0');

// hourCycle h12 et non hour12 : certains ICU écrivent sinon « 0:05 am ».
function english(date: Date | number, opts: Intl.DateTimeFormatOptions): string {
  const format = new Intl.DateTimeFormat(LANGUAGES.en.locale, { ...opts, hourCycle: 'h12' });
  return format.format(date).replace(/\s/g, ' ');
}

export function formatTime(date: Date | number, lang: Lang): string {
  if (lang === 'en') return english(date, { hour: 'numeric', minute: '2-digit' });
  const d = new Date(date);
  return `${d.getHours()}h${pad(d.getMinutes())}`;
}

/** Graduations d'axe : l'heure seule. */
export function formatHour(date: Date | number, lang: Lang): string {
  if (lang === 'en') return english(date, { hour: 'numeric' });
  return `${new Date(date).getHours()}h`;
}

export function formatNumber(n: number, lang: Lang, opts?: Intl.NumberFormatOptions): string {
  return new Intl.NumberFormat(LANGUAGES[lang].locale, opts).format(n);
}

export function formatMg(mg: number): string {
  return mg < 1 ? '< 1' : String(Math.round(mg));
}

/** « ≈ 77 mg », mais « < 1 mg » sans « ≈ » : « < 1 » dit déjà l'à-peu-près. */
export function formatApproxMg(mg: number, t: TFunction): string {
  return mg < 1 ? `${formatMg(mg)} ${t('read.unit')}` : t('bed.value', { mg: formatMg(mg) });
}
