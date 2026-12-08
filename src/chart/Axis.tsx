import { useTranslation } from '../i18n';
import { formatHour } from '../i18n/format';
import { parseLanguage } from '../i18n/languages';
import './Axis.css';

// fenêtre 6h → 2h ; des heures locales d'un jour quelconque, seul le libellé compte
const HOURS = [6, 10, 14, 18, 22, 2];

export function Axis() {
  const { i18n } = useTranslation();
  const lang = parseLanguage(i18n.resolvedLanguage ?? i18n.language);
  return (
    <div className="chart-axis" aria-hidden="true">
      {HOURS.map((h) => (
        <span key={h}>{formatHour(new Date(2026, 0, 15, h), lang)}</span>
      ))}
    </div>
  );
}
