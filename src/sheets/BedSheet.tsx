import { Pictogram } from '@/brand/Pictogram';
import { getBeverage } from '@/data/beverages';
import { bedtimeOn, isToday } from '@/engine/daily';
import { amountAt } from '@/engine/model';
import { currentLang, useTranslation } from '@/i18n';
import { formatMg, formatTime, formatApproxMg } from '@/i18n/format';
import { useDose } from '@/state/store';
import { BedtimeStepper } from './ui/BedtimeStepper';
import { Group, Note } from './ui/Group';
import { BED_THRESHOLD_MG, equivalent, GAUGE_MAX_MG, latestFor, type Latest } from './ui/logic';
import './BedSheet.css';
import { CursorDown } from '@/ui/icons';

const CELLS = 30;
const CELL_MG = GAUGE_MAX_MG / CELLS;
const ONE_MORE = [
  ['esp', 'drink.esp'],
  ['dbl', 'drink.dblShort'],
] as const;

export function BedSheet() {
  const { t } = useTranslation();
  const lang = currentLang();
  const { settings, intakes, day, now } = useDose();
  const params = { halfLifeH: settings.halfLifeH };
  const bedAt = bedtimeOn(day, settings.bedtime);
  const exact = amountAt(intakes, bedAt, params);
  const mg = Math.round(exact);
  const zone = t(mg >= BED_THRESHOLD_MG ? 'bed.zone.high' : 'bed.zone.low');
  const { key, n } = equivalent(exact);
  const sentence = key === 'bed.equiv.none' ? t(key) : t('bed.equiv', { equiv: t(key, { n }) });
  // « encore un café » n'a de sens qu'aujourd'hui, avant le coucher
  const ahead = isToday(day, now) && now < bedAt;
  const label = (l: Latest) =>
    l.kind === 'before' ? t('bed.before', { time: formatTime(l.at, lang) }) : t(l.kind === 'anytime' ? 'bed.anytime' : 'bed.tooLate');
  // « < 1 » dit déjà l'à-peu-près : pas de « ≈ < 1 »
  const value = formatApproxMg(exact, t);
  const gaugeMg = exact < 1 ? formatMg(exact) : `≈ ${formatMg(exact)}`;

  return (
    <>
      <p className="bed-sheet__value">{value}</p>
      <p className="bed-sheet__text">
        {sentence} {t('bed.youAre', { zone })}
      </p>
      <div className="gauge" role="img" aria-label={t('bed.gauge', { mg: gaugeMg, zone })}>
        <span className="gauge__cursor" style={{ left: `${Math.min(99, (mg / GAUGE_MAX_MG) * 100)}%` }}>
          <CursorDown />
        </span>
        <span className="gauge__cells">
          {Array.from({ length: CELLS }, (_, i) => (
            <span key={i} data-on={i * CELL_MG < mg || undefined} data-over={i * CELL_MG >= BED_THRESHOLD_MG || undefined} />
          ))}
        </span>
        <span className="gauge__mark" />
        <span className="gauge__scale">
          <span>0</span>
          <span className="gauge__marker">{t('bed.gaugeMarker')}</span>
          <span>{GAUGE_MAX_MG}</span>
        </span>
      </div>
      {ahead && (
        <Group>
          <p className="bed-sheet__lead">{t('bed.oneMore')}</p>
          {ONE_MORE.map(([id, name]) => (
            <div key={id} className="bed-sheet__drink">
              <Pictogram id={id} size={18} />
              <span>{t(name)}</span>
              <strong>{label(latestFor(intakes, getBeverage(id)!.mg, now, bedAt, params))}</strong>
            </div>
          ))}
        </Group>
      )}
      <Group>
        <BedtimeStepper />
      </Group>
      <Note>{t('bed.efsaNote')}</Note>
    </>
  );
}
