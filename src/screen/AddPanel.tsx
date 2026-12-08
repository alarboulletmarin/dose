import type { ReactNode } from 'react';
import { useTranslation } from '@/i18n';
import { AddForm } from '@/sheets/AddSheet';
import './AddPanel.css';

export function AddPanel({ children }: { children: ReactNode }) {
  const { t } = useTranslation();
  return (
    <aside className="add-panel card" aria-labelledby="add-panel-title">
      <h2 id="add-panel-title">{t('sheet.title.add')}</h2>
      {children}
      <AddForm />
    </aside>
  );
}
