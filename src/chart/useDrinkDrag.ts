// Glisser une boisson jusqu'à la courbe avec les Pointer Events : le drag HTML n'existe pas au doigt.
import { useEffect, useRef, type MouseEvent, type PointerEvent } from 'react';
import { useDose } from '@/state/store';
import { getDraft, setDraft } from '@/state/addDraft';
import { useAddDrink } from '@/state/useAddDrink';
import { dropTime, pickBounds } from './pick';
import { dismissAll } from '@/toast';

const THRESHOLD = 8;

function timeUnder(x: number, y: number, day: Date, now: number): number | null {
  // la feuille ouverte masque le graphique : on ne lâche pas « à travers » elle
  const sheet = document.querySelector('.sheet-host[data-open] .sheet')?.getBoundingClientRect();
  if (sheet && y >= sheet.top && x >= sheet.left && x <= sheet.right) return null;
  const chart = document.querySelector('[data-drop-chart]');
  return chart ? dropTime(x, y, chart.getBoundingClientRect(), pickBounds(day, now)) : null;
}

/** La source porte `data-drink`. */
export function useDrinkDrag() {
  const dose = useDose();
  const add = useAddDrink();
  const press = useRef<{ id: number; x: number; y: number; on: boolean } | null>(null);
  const dragged = useRef(false);
  const unlisten = useRef<(() => void) | null>(null);

  const end = () => {
    unlisten.current?.();
    unlisten.current = null;
    if (press.current?.on) setDraft({ drag: null });
    press.current = null;
  };
  const endRef = useRef(end);
  useEffect(() => {
    endRef.current = end;
  });
  useEffect(() => () => endRef.current(), []);

  const handlers = {
    onPointerDown: (e: PointerEvent<HTMLElement>) => {
      if (!e.isPrimary || e.button !== 0) return;
      dragged.current = false;
      press.current = { id: e.pointerId, x: e.clientX, y: e.clientY, on: false };
      e.currentTarget.setPointerCapture(e.pointerId);
    },
    /** Vrai tant qu'on glisse. */
    onPointerMove: (e: PointerEvent<HTMLElement>) => {
      const p = press.current;
      const drinkId = e.currentTarget.dataset.drink;
      if (!p || p.id !== e.pointerId || !drinkId) return false;
      if (!p.on) {
        if (Math.hypot(e.clientX - p.x, e.clientY - p.y) < THRESHOLD) return false;
        p.on = true;
        dragged.current = true;
        dismissAll();
        // Échap ou perte de focus : le geste est abandonné
        const onKey = (k: KeyboardEvent) => {
          if (k.key !== 'Escape') return;
          k.preventDefault();
          endRef.current();
        };
        const onBlur = () => endRef.current();
        window.addEventListener('keydown', onKey, true);
        window.addEventListener('blur', onBlur);
        unlisten.current = () => {
          window.removeEventListener('keydown', onKey, true);
          window.removeEventListener('blur', onBlur);
        };
      }
      // le pictogramme suit le doigt sans passer par React ; on ne re-rend la carte que si l'heure change (pas de 15 min)
      const at = timeUnder(e.clientX, e.clientY, dose.day, dose.now);
      const prev = getDraft().drag;
      const follower = document.querySelector<HTMLElement>('.explore__follower');
      if (follower && prev && prev.drinkId === drinkId && prev.at === at) {
        follower.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0)`;
        prev.x = e.clientX;
        prev.y = e.clientY;
      } else setDraft({ drag: { drinkId, x: e.clientX, y: e.clientY, at } });
      return true;
    },
    onPointerUp: (e: PointerEvent<HTMLElement>) => {
      const p = press.current;
      const drinkId = e.currentTarget.dataset.drink;
      if (!p || p.id !== e.pointerId || !drinkId) return;
      const at = p.on ? timeUnder(e.clientX, e.clientY, dose.day, dose.now) : null;
      end();
      if (at === null) return;
      add(drinkId, at);
      setDraft({ at: null });
      dose.closeSheets();
    },
    onPointerCancel: end,
    onLostPointerCapture: end,
  };

  /** Le clic qui suit un glissement ne doit rien faire (detail 0 : clavier). */
  const swallowsClick = (e: MouseEvent) => e.detail !== 0 && dragged.current;

  return { handlers, abort: end, swallowsClick };
}
