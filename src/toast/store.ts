// Pile de toasts façon Sonner (SPEC §9.1, DESIGN §5.4). Hors de React : toast() s'appelle de partout.
import { useSyncExternalStore } from 'react';

export type ToastInput = {
  text: string;
  /** Lignes neutres sous le texte (repère EFSA après un ajout, SPEC §9). */
  notes?: string[];
  drinkId?: string;
  action: 'undo' | 'ok';
  /** Durée en ms ; 0 = reste jusqu'à l'action. */
  ms: number;
  undo?: () => void;
  /** Deux appels de même groupe, tant que le premier est devant, ne font qu'un toast (×n). */
  group?: string;
  kind?: 'info' | 'update';
  /** Identifiant imposé (un seul toast par id). */
  id?: string;
};

export type ToastItem = {
  id: string;
  kind: 'info' | 'update';
  text: string;
  notes: string[];
  drinkId?: string;
  action: 'undo' | 'ok';
  ms: number;
  group?: string;
  count: number;
  undos: (() => void)[];
  leaving: boolean;
  swiped: boolean;
  /** Rang (0 = devant) au moment de la sortie : le toast s'efface sur place. */
  exitRank: number;
};

export const MAX_VISIBLE = 3;
/** Durée avant retrait du DOM d'un toast sorti (le fondu .4 s a le temps de finir). */
export const EXIT_MS = 400;

type Timer = { handle?: ReturnType<typeof setTimeout>; start: number; remaining: number };

let items: ToastItem[] = [];
const timers = new Map<string, Timer>();
const pauses = new Set<string>();
const listeners = new Set<() => void>();
let seq = 0;

const emit = () => listeners.forEach((l) => l());
const set = (next: ToastItem[]) => {
  items = next;
  emit();
};
const live = () => items.filter((t) => !t.leaving);

function arm(id: string) {
  const timer = timers.get(id);
  if (!timer) return;
  clearTimeout(timer.handle);
  timer.handle = undefined;
  if (pauses.size > 0) return;
  timer.start = Date.now();
  timer.handle = setTimeout(() => dismiss(id), timer.remaining);
}

function disarm(id: string) {
  const timer = timers.get(id);
  if (timer?.handle !== undefined) clearTimeout(timer.handle);
  timers.delete(id);
}

export function toast(input: ToastInput): string {
  const front = live().at(-1);
  // mêmes prises que le toast de devant : on le fait compter, minuteur relancé
  if (input.group && front && front.group === input.group) {
    set(items.map((t) => (t === front ? { ...t, count: t.count + 1, notes: input.notes ?? [], undos: input.undo ? [...t.undos, input.undo] : t.undos } : t)));
    const timer = timers.get(front.id);
    if (timer) {
      timer.remaining = front.ms;
      arm(front.id);
    }
    return front.id;
  }
  const id = input.id ?? `t${++seq}`;
  if (input.id && live().some((t) => t.id === id)) return id;
  const item: ToastItem = {
    id,
    kind: input.kind ?? 'info',
    text: input.text,
    notes: input.notes ?? [],
    drinkId: input.drinkId,
    action: input.action,
    ms: input.ms,
    group: input.group,
    count: 1,
    undos: input.undo ? [input.undo] : [],
    leaving: false,
    swiped: false,
    exitRank: 0,
  };
  // un id déjà sorti mais pas encore retiré : on le remplace
  set([...items.filter((t) => t.id !== id), item]);
  if (item.ms > 0) {
    timers.set(id, { start: 0, remaining: item.ms });
    arm(id);
  }
  // un 4ᵉ fait sortir le plus ancien (jamais la mise à jour, qui reste jusqu'à l'action)
  while (live().length > MAX_VISIBLE) {
    const oldest = live().find((t) => t.ms > 0);
    if (!oldest) break;
    dismiss(oldest.id);
  }
  return id;
}

export function dismiss(id: string, swiped = false) {
  const list = live();
  const index = list.findIndex((t) => t.id === id);
  if (index < 0) return;
  disarm(id);
  const rank = Math.min(list.length - 1 - index, MAX_VISIBLE - 1);
  set(items.map((t) => (t.id === id ? { ...t, leaving: true, swiped, exitRank: rank } : t)));
  setTimeout(() => set(items.filter((t) => t.id !== id || !t.leaving)), EXIT_MS);
}

/** Annuler : toutes les prises du toast, et lui seul. */
export function undo(id: string) {
  const t = live().find((x) => x.id === id);
  if (!t) return;
  t.undos.forEach((fn) => fn());
  dismiss(id);
}

/** Ferme les toasts qui expirent ; la mise à jour reste. */
export function dismissAll() {
  live().forEach((t) => t.ms > 0 && dismiss(t.id));
}

/** Pause des minuteurs tant qu'une raison reste active (pile dépliée, touchée, feuille, onglet caché). */
export function setPause(reason: string, on: boolean) {
  const was = pauses.size > 0;
  if (on) pauses.add(reason);
  else pauses.delete(reason);
  const now = pauses.size > 0;
  if (was === now) return;
  for (const [id, timer] of timers) {
    if (now) {
      if (timer.handle === undefined) continue;
      clearTimeout(timer.handle);
      timer.handle = undefined;
      timer.remaining = Math.max(0, timer.remaining - (Date.now() - timer.start));
    } else arm(id);
  }
}

const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => void listeners.delete(l);
};
export const useToasts = () => useSyncExternalStore(subscribe, () => items);

export const getToasts = () => items;

/** Remise à zéro (tests). */
export function resetToasts() {
  for (const id of [...timers.keys()]) disarm(id);
  pauses.clear();
  items = [];
  emit();
}
