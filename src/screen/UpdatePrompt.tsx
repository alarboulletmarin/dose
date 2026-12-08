import { useEffect, useRef, useState } from 'react';
import { Trans } from 'react-i18next';
import { useRegisterSW } from 'virtual:pwa-register/react';
import { useTranslation } from '@/i18n';
import { applyWaitingUpdate, watchForegroundUpdates } from '@/lib/swUpdate';
import { askVersion, setPendingUpdate, shortVersion, usePendingUpdate } from '@/lib/updateState';
import { useDose } from '@/state/store';
import { Close } from '@/ui/icons';
import './UpdatePrompt.css';

// Toast de nouvelle version (SPEC §9.4). Seul chemin de l'app qui recharge.
export function UpdatePrompt() {
  const { t } = useTranslation();
  const dose = useDose();
  const registration = useRef<ServiceWorkerRegistration | null>(null);
  const [later, setLater] = useState(false);
  // un worker encore plus neuf peut remplacer celui en attente : on redemande sa version
  const [found, setFound] = useState(0);
  const {
    needRefresh: [needRefresh],
    updateServiceWorker,
  } = useRegisterSW({
    immediate: true,
    onRegisteredSW(_url, r) {
      registration.current = r ?? null;
    },
    onNeedRefresh() {
      setFound((n) => n + 1);
    },
    // Sans ce rappel, le plugin recharge TOUT onglet dès qu'un autre a accepté la mise à jour.
    // Ici, seul l'onglet qui a touché « Recharger » recharge (applyWaitingUpdate) ; les autres gardent le toast.
    onNeedReload() {},
  });

  // getter : la registration n'existe pas encore quand l'effet s'abonne
  useEffect(() => watchForegroundUpdates(() => registration.current), []);

  const update = useRef(updateServiceWorker);
  useEffect(() => {
    update.current = updateServiceWorker;
  }, [updateServiceWorker]);

  useEffect(() => {
    if (!needRefresh) return;
    let alive = true;
    void (async () => {
      // la registration du plugin peut arriver après needRefresh
      const r = registration.current ?? (await navigator.serviceWorker?.getRegistration());
      const info = r?.waiting ? await askVersion(r.waiting) : null;
      if (!alive) return;
      setPendingUpdate({
        version: info ? shortVersion(info.version) : null,
        releases: info?.releases ?? null,
        apply: () =>
          applyWaitingUpdate(
            r?.waiting,
            () => void update.current(true),
            () => window.location.reload(),
            (listener) => navigator.serviceWorker?.addEventListener('controllerchange', listener, { once: true }),
          ),
      });
    })();
    return () => {
      alive = false;
    };
  }, [needRefresh, found]);

  const pending = usePendingUpdate();
  // un seul toast à la fois, caché tant qu'une feuille est ouverte (SPEC §9.1)
  const visible = !!pending && !later && !dose.toast && dose.sheets.length === 0;

  return (
    <div className={`update-prompt${visible ? ' update-prompt--on' : ''}`} role="status" aria-live="polite">
      {visible && (
        <>
          <span className="update-prompt__text">
            {pending.version ? (
              <Trans i18nKey="toast.update" values={{ version: pending.version }} components={{ b: <b /> }} />
            ) : (
              t('toast.updateGeneric')
            )}
          </span>
          <button type="button" className="update-prompt__reload" onClick={pending.apply}>
            <span>{t('toast.reload')}</span>
          </button>
          <button type="button" className="update-prompt__news" onClick={() => dose.openSheet('news')}>
            {t('toast.whatsNew')}
          </button>
          <button type="button" className="update-prompt__later" aria-label={t('toast.later')} onClick={() => setLater(true)}>
            <Close size={10} />
          </button>
        </>
      )}
    </div>
  );
}
