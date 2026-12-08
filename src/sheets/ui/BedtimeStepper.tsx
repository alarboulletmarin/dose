import { currentLang, useTranslation } from '@/i18n';
import { formatTime } from '@/i18n/format';
import { useDose } from '@/state/store';
import { shiftBedtime } from './logic';
import './BedtimeStepper.css';

/** Heure du coucher, par pas de 30 min : la même dans Coucher et Réglages. */
export function BedtimeStepper() {
  const { t } = useTranslation();
  const { settings, updateSettings } = useDose();
  const [h, m] = settings.bedtime.split(':').map(Number) as [number, number];
  const step = (minutes: number) => updateSettings({ bedtime: shiftBedtime(settings.bedtime, minutes) });
  return (
    <div className="stepper">
      <span className="stepper__label">{t('settings.bedtime')}</span>
      <button type="button" aria-label={t('settings.bedMinus')} onClick={() => step(-30)}>
        −
      </button>
      <span className="stepper__value" aria-live="polite">
        {formatTime(new Date(2026, 0, 1, h, m), currentLang())}
      </span>
      <button type="button" aria-label={t('settings.bedPlus')} onClick={() => step(30)}>
        +
      </button>
    </div>
  );
}
