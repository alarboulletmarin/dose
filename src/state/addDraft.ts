// L'ajout en cours : heure choisie, boisson essayée, glissement, prise toute fraîche.
// Hors du store principal : partagé par l'écran, la feuille Ajouter et le toast sans nouveau provider.
import { useSyncExternalStore } from 'react';

export type AddDraft = {
  /** Heure choisie (epoch ms) ; null = maintenant. */
  at: number | null;
  /** Boisson choisie dans la feuille Ajouter (aperçu). */
  drinkId: string | null;
  drag: { drinkId: string; x: number; y: number; at: number | null } | null;
  fresh: { drinkId: string; at: number; key: number } | null;
};

let draft: AddDraft = { at: null, drinkId: null, drag: null, fresh: null };
const listeners = new Set<() => void>();

export const getDraft = () => draft;

export function setDraft(patch: Partial<AddDraft>) {
  draft = { ...draft, ...patch };
  for (const l of listeners) l();
}

const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => void listeners.delete(l);
};

export const useAddDraft = () => useSyncExternalStore(subscribe, getDraft);
