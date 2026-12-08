import { currentLang, useTranslation } from '@/i18n';
import { formatTime } from '@/i18n/format';
import { pickBounds, STEP_MS } from '@/chart/pick';
import { useDose } from '@/state/store';
import { useDeleteIntakes } from '@/state/useDeleteIntakes';
import { Trash } from '@/ui/icons';
import { Group, Note } from './ui/Group';
import './EditSheet.css';

export function EditSheet() {
  const { t } = useTranslation();
  const dose = useDose();
  const remove = useDeleteIntakes();
  const intake = dose.intakes.find((i) => i.id === dose.sheetArg);
  if (!intake) return null;
  const bounds = pickBounds(dose.day, dose.now);
  const earlier = Math.max(bounds.from, Math.min(bounds.max, intake.takenAt - STEP_MS));
  const later = Math.min(bounds.max, intake.takenAt + STEP_MS);
  return <>
    <Group>
      <label className="edit__row">
        <span>{t('edit.amount')}</span>
        <span className="edit__amount"><input type="number" min="0" max="1000" step="5" inputMode="decimal" value={intake.mg} onChange={(e) => {
          const mg = e.currentTarget.valueAsNumber;
          if (Number.isFinite(mg)) dose.updateIntake(intake.id, { mg: Math.max(0, Math.min(1000, mg)) });
        }} />{t('read.unit')}</span>
      </label>
      <div className="edit__row">
        <span>{t('edit.time')}</span>
        <div className="edit__stepper">
          <button type="button" aria-label={t('add.minus15')} disabled={earlier === intake.takenAt} onClick={() => dose.updateIntake(intake.id, { takenAt: earlier })}>−</button>
          <span aria-live="polite">{formatTime(intake.takenAt, currentLang())}</span>
          <button type="button" aria-label={t('add.plus15')} disabled={intake.takenAt >= bounds.max} onClick={() => dose.updateIntake(intake.id, { takenAt: later })}>+</button>
        </div>
      </div>
    </Group>
    <Note>{t('edit.hint')}</Note>
    <button type="button" className="edit__delete" onClick={() => remove([intake.id])}><Trash />{t('edit.delete')}</button>
    <button type="button" className="edit__done" onClick={dose.sheets.length > 1 ? dose.backSheet : dose.closeSheets}>{t('edit.done')}</button>
  </>;
}
