import { useLayoutEffect, type RefObject } from 'react';

/** « Pop » à 1,3 : on pose l'état de départ sans transition, puis la transition CSS ramène à 1. */
export function usePop(ref: RefObject<HTMLElement | null>, on: boolean, dep: unknown) {
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el || !on) return;
    el.style.transition = 'none';
    el.style.transform = 'scale(1.3)';
    el.getBoundingClientRect(); // fige l'état de départ
    el.style.transition = '';
    el.style.transform = '';
  }, [ref, on, dep]);
}
