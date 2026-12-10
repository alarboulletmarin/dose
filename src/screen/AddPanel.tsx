import { useEffect, type ReactNode } from 'react';
import { useTranslation } from '@/i18n';
import { AddForm } from '@/sheets/AddSheet';
import { setDraft, useAddDraft } from '@/state/addDraft';
import { useDose } from '@/state/store';
import './AddPanel.css';

export function AddPanel({ children }: { children: ReactNode }) {
  const { t } = useTranslation();
  const dose = useDose();
  const { at, drinkId } = useAddDraft();
  // le panneau ne se ferme jamais : Annuler et Échap ramènent à la simple lecture de la courbe
  const active = at !== null || drinkId !== null;
  const reset = () => setDraft({ at: null, drinkId: null });
  const idle = dose.sheets.length === 0 && dose.tourStep === null && dose.selectedIntakeId === null;

  useEffect(() => {
    if (!active || !idle) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape' || e.defaultPrevented) return;
      e.preventDefault();
      reset();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [active, idle]);

  return (
    <aside className="add-panel card" aria-labelledby="add-panel-title">
      <div className="add-panel__head">
        <h2 id="add-panel-title">{t('sheet.title.add')}</h2>
        {active && (
          <button type="button" className="text-action text-action--small" onClick={reset}>
            {t('add.reset')}
          </button>
        )}
      </div>
      {children}
      <AddForm />
    </aside>
  );
}
