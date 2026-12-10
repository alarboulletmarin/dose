import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type PointerEvent } from 'react';
import { Trans } from 'react-i18next';
import { useRegisterSW } from 'virtual:pwa-register/react';
import { useTranslation } from '@/i18n';
import { Pictogram } from '@/brand/Pictogram';
import { applyWaitingUpdate, watchForegroundUpdates } from '@/lib/swUpdate';
import { askVersion, setPendingUpdate, shortVersion, usePendingUpdate, type WorkerInfo } from '@/lib/updateState';
import { useAddDraft } from '@/state/addDraft';
import { useDose } from '@/state/store';
import { Close } from '@/ui/icons';
import { dismiss, setPause, toast, undo, useToasts, type ToastItem } from './store';
import './Toast.css';

const SWIPE_PX = 45;
const SWIPE_SPEED = 0.11; // px/ms
const SLOP = 4;

/** Position au repos : rang 0 devant, rangs 1 et 2 derrière (DESIGN §5.4) ; liste dépliée : 8 px d'écart. */
function rest(rank: number, expanded: boolean) {
  if (expanded) return `translateY(calc(${rank} * (var(--toast-h) + 8px) * -1))`;
  return ['translateY(0)', 'translateY(-14px) scale(.95)', 'translateY(-28px) scale(.9)'][Math.min(rank, 2)]!;
}

// Après un glissement, le « click » qui suit ne doit pas déplier la pile.
let dragged = false;

function Item({ item, rank, expanded, hidden, onLater }: { item: ToastItem; rank: number; expanded: boolean; hidden: boolean; onLater: () => void }) {
  const { t } = useTranslation();
  const dose = useDose();
  const pending = usePendingUpdate();
  const ref = useRef<HTMLDivElement>(null);
  const gesture = useRef<{ y: number; ly: number; lt: number; vy: number; dragging: boolean } | null>(null);
  const update = item.kind === 'update';

  // data-mounted après le premier rendu : la transition d'entrée part de translateY(140%)
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    void el.offsetHeight;
    el.dataset.mounted = '';
  }, []);

  const behind = !item.leaving && rank > 0 && !expanded;
  const down = (e: PointerEvent) => {
    if (update || (e.target as Element).closest('button')) return;
    gesture.current = { y: e.clientY, ly: e.clientY, lt: e.timeStamp, vy: 0, dragging: false };
  };
  const move = (e: PointerEvent) => {
    const g = gesture.current;
    const el = ref.current;
    if (!g || !el) return;
    const dy = e.clientY - g.y;
    if (!g.dragging) {
      if (Math.abs(dy) < SLOP) return;
      g.dragging = true;
      el.setPointerCapture(e.pointerId);
      el.style.transition = 'none';
    }
    if (e.timeStamp > g.lt) g.vy = (e.clientY - g.ly) / (e.timeStamp - g.lt);
    g.ly = e.clientY;
    g.lt = e.timeStamp;
    // vers le haut : résistance au lieu d'un arrêt net
    const shown = dy > 0 ? dy : -Math.pow(-dy, 0.6);
    el.style.transform = `translateY(${shown}px) var(--t)`;
  };
  const up = (e: PointerEvent) => {
    const g = gesture.current;
    const el = ref.current;
    gesture.current = null;
    if (!g || !el || !g.dragging) return;
    const dy = e.clientY - g.y;
    const v = e.timeStamp - g.lt > 100 ? 0 : g.vy;
    dragged = true;
    el.style.transition = '';
    if (dy > SWIPE_PX || v > SWIPE_SPEED) {
      el.style.transform = 'translateY(140%)';
      dismiss(item.id, true);
    } else el.style.transform = '';
  };

  return (
    <div
      ref={ref}
      className={`toast${update ? ' toast--update' : ''}${item.leaving ? ' toast--leaving' : ''}${item.swiped ? ' toast--swiped' : ''}${!item.leaving && !hidden ? ' toast--on' : ''}`}
      role="status"
      aria-live="polite"
      data-rank={rank}
      style={{ '--t': rest(rank, expanded), zIndex: 100 - rank } as CSSProperties}
      onPointerDown={down}
      onPointerMove={move}
      onPointerUp={up}
      onPointerCancel={up}
    >
      <div className="toast__inner" inert={behind || hidden}>
        {update ? (
          <>
            <span className="toast__text toast__text--wrap">
              {pending?.version ? (
                <Trans i18nKey="toast.update" values={{ version: pending.version }} components={{ b: <b /> }} />
              ) : (
                t('toast.updateGeneric')
              )}
            </span>
            <button type="button" className="toast__pill" onClick={pending?.apply}>
              <span>{t('toast.reload')}</span>
            </button>
            <button type="button" className="toast__link" onClick={() => dose.openSheet('news')}>
              {t('toast.whatsNew')}
            </button>
            <button type="button" className="toast__later" aria-label={t('toast.later')} onClick={onLater}>
              <Close size={10} />
            </button>
          </>
        ) : (
          <>
            <span className="toast__body">
              {item.drinkId && <Pictogram id={item.drinkId} size={18} />}
              <span className="toast__lines">
                <span className="toast__text">{item.count > 1 ? t('toast.count', { text: item.text, n: item.count }) : item.text}</span>
                {item.notes.map((note) => <span key={note} className="toast__note">{note}</span>)}
              </span>
            </span>
            <button type="button" className="toast__action" onClick={() => (item.action === 'undo' ? undo(item.id) : dismiss(item.id))}>
              <span>{item.action === 'undo' ? t('toast.undo') : t('toast.ok')}</span>
            </button>
          </>
        )}
      </div>
    </div>
  );
}

/** Mise à jour : enregistrement du service worker, puis un toast sans durée tant qu'elle est en attente (SPEC §9.4). */
function useUpdateToast(later: boolean) {
  const registration = useRef<ServiceWorkerRegistration | null>(null);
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

  const apply = useRef(updateServiceWorker);
  useEffect(() => {
    apply.current = updateServiceWorker;
  }, [updateServiceWorker]);

  useEffect(() => {
    if (!needRefresh) return;
    let alive = true;
    void (async () => {
      // la registration du plugin peut arriver après needRefresh
      const r = registration.current ?? (await navigator.serviceWorker?.getRegistration());
      const activate = () =>
        applyWaitingUpdate(
          r?.waiting,
          () => void apply.current(true),
          () => window.location.reload(),
          (listener) => navigator.serviceWorker?.addEventListener('controllerchange', listener, { once: true }),
        );
      const show = (info: WorkerInfo | null) => {
        if (!alive) return;
        setPendingUpdate({
          version: info ? shortVersion(info.version) : null,
          releases: info?.releases ?? null,
          releasesEn: info?.releasesEn ?? null,
          apply: activate,
        });
      };
      // toast générique d'abord si le worker tarde, puis son numéro dès qu'il répond
      show(r?.waiting ? await askVersion(r.waiting, 1500, show) : null);
    })();
    return () => {
      alive = false;
    };
  }, [needRefresh, found]);

  const pending = usePendingUpdate();
  const items = useToasts();
  const present = items.some((i) => i.id === 'update' && !i.leaving);
  useEffect(() => {
    if (pending && !later && !present) toast({ id: 'update', kind: 'update', text: '', action: 'ok', ms: 0 });
    else if (!pending && present) dismiss('update');
  }, [pending, later, present]);
}

/** Le seul rendu des toasts : ajouts, suppressions, imports et mise à jour. */
export function Toaster() {
  const { t } = useTranslation();
  const dose = useDose();
  const { at } = useAddDraft();
  const items = useToasts();
  const [expanded, setExpanded] = useState(false);
  const [later, setLater] = useState(false);
  // pendant la visite, la pile attend comme sous une feuille : elle recouvrirait la carte
  const hidden = dose.sheets.length > 0 || dose.tourStep !== null;

  useUpdateToast(later);

  const shown = items.filter((i) => !i.leaving);
  const open = expanded && shown.length > 1;

  useEffect(() => setPause('open', open), [open]);
  useEffect(() => setPause('sheet', hidden), [hidden]);
  useEffect(() => {
    const onVisibility = () => setPause('tab', document.hidden);
    onVisibility();
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, []);
  // les pauses ne survivent pas au démontage
  useEffect(() => () => {
    for (const r of ['open', 'sheet', 'tab', 'touch']) setPause(r, false);
  }, []);

  const rankOf = (i: ToastItem) => (i.leaving ? i.exitRank : shown.length - 1 - shown.indexOf(i));
  return (
    <div
      className={`toaster${hidden ? ' toaster--hidden' : ''}${at !== null ? ' toaster--raised' : ''}${open ? ' toaster--open' : ''}${shown.some((s) => s.notes.length > 0) ? ' toaster--note' : ''}${shown.length === 0 ? ' toaster--empty' : ''}`}
      role="region"
      aria-label={t('toast.region')}
      inert={hidden}
      style={{ '--n': shown.length } as CSSProperties}
      onPointerEnter={(e) => e.pointerType === 'mouse' && setExpanded(true)}
      onPointerLeave={(e) => e.pointerType === 'mouse' && setExpanded(false)}
      onPointerDown={() => {
        dragged = false;
        setPause('touch', true);
        // le relâchement peut avoir lieu hors de la pile : on l'écoute sur la fenêtre
        const end = () => {
          setPause('touch', false);
          window.removeEventListener('pointerup', end);
          window.removeEventListener('pointercancel', end);
        };
        window.addEventListener('pointerup', end);
        window.addEventListener('pointercancel', end);
      }}
      // au clavier, le focus déplie la pile pour atteindre chaque Annuler
      onFocus={(e) => (e.target as Element).matches(':focus-visible') && setExpanded(true)}
      onBlur={(e) => !e.currentTarget.contains(e.relatedTarget as Node | null) && setExpanded(false)}
      onClick={(e) => {
        // toucher la pile la déplie, toucher encore la replie (la souris passe par le survol)
        const native = e.nativeEvent as unknown as { pointerType?: string };
        if (dragged || native.pointerType === 'mouse' || (e.target as Element).closest('button')) return;
        setExpanded((v) => !v);
      }}
    >
      {items.map((i) => (
        <Item
          key={i.id}
          item={i}
          rank={rankOf(i)}
          expanded={open}
          hidden={hidden}
          onLater={() => {
            setLater(true); // « Plus tard » vaut pour la session
            dismiss('update');
          }}
        />
      ))}
    </div>
  );
}
