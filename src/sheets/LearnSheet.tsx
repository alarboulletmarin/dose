import { amountAt, trendAt } from '@/engine/model';
import { useTranslation } from '@/i18n';
import { useDose } from '@/state/store';
import { ChevronSmall } from '@/ui/icons';
import { Group, Heading, Note, Row } from './ui/Group';
import { phaseOf } from './ui/logic';
import './LearnSheet.css';

const CURRENT = {
  rising: ['learn.phase.rising', 'learn.rising'],
  peak: ['read.trend.peak', 'learn.peakBelow'],
  falling: ['learn.phase.falling', 'learn.falling'],
  rest: ['read.trend.rest', 'learn.rest'],
} as const;

const PHASES = [
  ['rising', 'learn.phase.rising', 'learn.phase.risingText'],
  ['peak', 'read.trend.peak', 'learn.peakBelow'],
  ['falling', 'learn.phase.falling', 'learn.phase.fallingText'],
] as const;

export const LIMITS = ['sources.limit1', 'sources.limit2', 'sources.limit3', 'sources.limit4'] as const;

export function LearnSheet() {
  const { t } = useTranslation();
  const { settings, intakes, now, pushSheet } = useDose();
  const params = { halfLifeH: settings.halfLifeH };
  // sous 1 mg, trendAt répond déjà « rest »
  const phase = phaseOf(amountAt(intakes, now, params) < 1 ? 'rest' : trendAt(intakes, now, params), intakes, now);
  const [title, text] = CURRENT[phase];

  return (
    <>
      <Group>
        <div className="learn__now">
          <span className="learn__kicker">{t('learn.now')}</span>
          <strong>{t(title)}</strong>
          <span>{t(text, { h: settings.halfLifeH })}</span>
        </div>
      </Group>
      <p className="learn__text">{t('learn.mechanism')}</p>
      <ol className="group learn__phases">
        {PHASES.map(([id, name, body], i) => (
          <li key={id} aria-current={id === phase ? 'step' : undefined}>
            <span className="learn__num" aria-hidden="true">
              {i + 1}
            </span>
            <span>
              <strong>{id === phase ? t('learn.phase.current', { phase: t(name) }) : t(name)}</strong>
              <span>{t(body)}</span>
            </span>
          </li>
        ))}
      </ol>
      <Heading>{t('settings.halfLife')}</Heading>
      <p className="learn__text">{t(`settings.hl${settings.halfLifeH}`)}</p>
      <p className="learn__text">{t('learn.halfLife')}</p>
      <Note>{t('learn.efsa')}</Note>
      <Heading>{t('sources.limits')}</Heading>
      <ul className="learn__limits">
        {LIMITS.map((k) => (
          <li key={k}>{t(k)}</li>
        ))}
      </ul>
      <Group>
        <Row label={t('settings.method')} meta={<ChevronSmall />} onClick={() => pushSheet('sources')} />
      </Group>
    </>
  );
}
