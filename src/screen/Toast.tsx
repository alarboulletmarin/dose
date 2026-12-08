import { useEffect, useState } from 'react';
import { useTranslation } from '@/i18n';
import { Pictogram } from '@/brand/Pictogram';
import type { ToastState } from '@/state/store';
import { useAddDraft } from '@/state/addDraft';
import './Toast.css';

type Props = { toast: ToastState | null; hidden: boolean; raised: boolean; onDismiss: () => void };

// Un seul toast à la fois, au-dessus du dock, caché tant qu'une feuille est ouverte (SPEC §9.1).
export function Toast({ toast, hidden, raised, onDismiss }: Props) {
  const { t } = useTranslation();
  // le bandeau d'heure du dock est sous le toast : il monte d'autant
  const { at } = useAddDraft();

  useEffect(() => {
    if (!toast) return;
    const id = setTimeout(onDismiss, toast.ms);
    return () => clearTimeout(id);
  }, [toast, onDismiss]);

  // le contenu reste affiché pendant le fondu de sortie
  const [shown, setShown] = useState(toast);
  if (toast && toast !== shown) setShown(toast);
  const visible = !!toast && !hidden;
  const content = toast ?? shown;
  return (
    <div className={`toast${visible ? ' toast--on' : ''}${raised || at !== null ? ' toast--raised' : ''}`} role="status" aria-live="polite">
      {content && (
        <>
          <span className="toast__body">
            {content.drinkId && <Pictogram id={content.drinkId} size={18} />}
            <span className="toast__text">{content.text}</span>
          </span>
          <button
            type="button"
            className="toast__action"
            tabIndex={visible ? 0 : -1}
            onClick={() => {
              toast?.undo?.();
              onDismiss();
            }}
          >
            {content.action === 'undo' ? t('toast.undo') : t('toast.ok')}
          </button>
        </>
      )}
    </div>
  );
}
