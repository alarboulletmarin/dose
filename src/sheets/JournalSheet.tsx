import { useState } from 'react';
import { Pictogram } from '@/brand/Pictogram';
import { currentLang, useTranslation } from '@/i18n';
import { formatTime } from '@/i18n/format';
import { dayModel } from '@/state/dayModel';
import { weekIntakes } from '@/state/journal';
import { useDose } from '@/state/store';
import { useDeleteIntakes } from '@/state/useDeleteIntakes';
import { Group, Heading, Note } from './ui/Group';
import './JournalSheet.css';

export function JournalSheet() {
  const { t } = useTranslation();
  const dose = useDose();
  const remove = useDeleteIntakes();
  const [selecting, setSelecting] = useState(false);
  const [selected, setSelected] = useState<string[]>([]);
  const intakes = dayModel(dose.intakes, { halfLifeH: dose.settings.halfLifeH }, dose.day, dose.settings.bedtime, dose.now, 1).dayIntakes;
  const ids = intakes.map((i) => i.id);
  const chosen = selected.filter((id) => ids.includes(id));
  const all = ids.length > 0 && chosen.length === ids.length;
  const week = weekIntakes(dose.intakes, dose.day);
  const max = Math.max(1, ...week.map((d) => d.mg));
  return <>
    <div className="journal__head">
      <span>{t(selecting ? 'journal.tapToDelete' : 'journal.day')}</span>
      <button type="button" className="link-button" onClick={() => { setSelecting(!selecting); setSelected([]); }}>{t(selecting ? 'journal.done' : 'journal.select')}</button>
    </div>
    <Group>
      <div role="group" aria-label={t('journal.day')}>
        {intakes.length === 0 && <Note>{t('intakes.empty')}</Note>}
        {intakes.map((i) => <button key={i.id} type="button" className="journal__row"
          role={selecting ? 'checkbox' : undefined} aria-checked={selecting ? chosen.includes(i.id) : undefined}
          aria-label={t('intakes.rowAria', { drink: i.name, mg: Math.round(i.mg), time: formatTime(i.takenAt, currentLang()) })}
          onClick={() => selecting ? setSelected(chosen.includes(i.id) ? chosen.filter((id) => id !== i.id) : [...chosen, i.id]) : dose.pushSheet('edit', i.id)}>
          {selecting && <span className="journal__check" aria-hidden="true">{chosen.includes(i.id) ? '✓' : ''}</span>}
          <time>{formatTime(i.takenAt, currentLang())}</time><Pictogram id={i.drinkId} size={18} />
          <span className="journal__name">{i.name}</span><span>{i.mg} {t('read.unit')}</span>
        </button>)}
      </div>
    </Group>
    {selecting && <div className="journal__actions">
      <button type="button" onClick={() => setSelected(all ? [] : ids)}>{t(all ? 'journal.deselectAll' : 'journal.selectAll')}</button>
      <button type="button" disabled={!chosen.length} onClick={() => remove(chosen)}>{t('journal.deleteN', { n: chosen.length })}</button>
    </div>}
    <Heading>{t('journal.week')}</Heading>
    <div className="journal__week" role="img" aria-label={t('journal.weekAria', { mg: Math.round(week.reduce((sum, d) => sum + d.mg, 0) / 7) })}>
      {week.map(({ date, mg }) => <div key={date.getTime()} className="journal__day" aria-hidden="true">
        <div className="journal__pixels">{Array.from({ length: Math.round(mg / max * 20) }, (_, index) => <span key={index} />)}</div>
        <span>{new Intl.DateTimeFormat(currentLang(), { weekday: 'narrow' }).format(date)}</span>
      </div>)}
    </div>
    <button type="button" className="journal__done" onClick={dose.closeSheets}>{t('journal.done')}</button>
  </>;
}
