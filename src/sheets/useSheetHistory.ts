import { useEffect, useRef } from 'react';

// Bouton retour du téléphone, PWA installée seulement (SPEC §8.4).

export interface HistoryState {
  /** notre entrée est dans l'historique */
  entry: boolean;
  /** history.back() demandé par nous, popstate pas encore arrivé */
  pending: boolean;
}

export type HistoryEvent = { type: 'depth' | 'popstate'; depth: number };
export type HistoryEffect = 'push' | 'consume' | 'back';

export const initialHistory: HistoryState = { entry: false, pending: false };

export function historyStep(state: HistoryState, { type, depth }: HistoryEvent): [HistoryState, HistoryEffect[]] {
  if (type === 'depth') {
    // Tant que notre retour est en vol, ne rien pousser : le popstate s'en chargera.
    if (state.pending) return [state, []];
    if (depth > 0 && !state.entry) return [{ entry: true, pending: false }, ['push']];
    if (depth === 0 && state.entry) return [{ entry: false, pending: true }, ['consume']];
    return [state, []];
  }
  if (state.pending) {
    return depth > 0 ? [{ entry: true, pending: false }, ['push']] : [initialHistory, []];
  }
  if (depth === 0) return [initialHistory, []];
  return depth > 1 ? [{ entry: true, pending: false }, ['back', 'push']] : [initialHistory, ['back']];
}

export function useSheetHistory(depth: number, onBack: () => void): void {
  const state = useRef(initialHistory);
  const latest = useRef({ depth, onBack });

  const dispatch = useRef((type: HistoryEvent['type']) => {
    const [next, effects] = historyStep(state.current, { type, depth: latest.current.depth });
    state.current = next;
    for (const effect of effects) {
      if (effect === 'push') history.pushState({ doseSheet: 1 }, '');
      else if (effect === 'consume') history.back();
      else latest.current.onBack();
    }
  });

  useEffect(() => {
    latest.current = { depth, onBack };
  });

  useEffect(() => {
    if (!window.matchMedia('(display-mode: standalone)').matches) return;
    const run = dispatch.current;
    const onPop = () => run('popstate');
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  useEffect(() => {
    if (window.matchMedia('(display-mode: standalone)').matches) dispatch.current('depth');
  }, [depth]);
}
