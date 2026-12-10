// Arrivée d'une boisson : relie le raccourci touché (départ du vol), le graphique (cibles, frisson) et le calque.
// Hors de React : chaque acteur lit et écrit par ref, aucun rendu par image.
import { type Geometry, type Icon, ICON_HIDE_MS } from './flight';

export type Arrival = {
  t0: number; // performance.now() au toucher
  drinkId: string | null;
  icon: Icon | null; // null : pas de vol (clavier, feuille, glisser, mouvement réduit)
  geom: Geometry | null;
  used: boolean;
};

const ARM_MS = 300;
let armed: { drinkId: string; icon: Icon; at: number } | null = null;
let current: Arrival | null = null;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());

export const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
export const currentArrival = () => current;
export const subscribeArrival = (l: () => void) => {
  listeners.add(l);
  return () => void listeners.delete(l);
};

const hideTimers = new WeakMap<Element, number>();

/** Toucher ou clic sur un raccourci : mémorise le pictogramme (position exacte) et le fait disparaître le temps du vol. */
export function armFlight(drinkId: string, button: HTMLElement) {
  const icon = button.querySelector<SVGElement>('.pictogram');
  if (!icon || reducedMotion()) return;
  const r = icon.getBoundingClientRect();
  armed = { drinkId, icon: { x: r.left, y: r.top, size: r.width }, at: performance.now() };
  icon.style.transition = 'opacity .18s ease-out';
  icon.style.opacity = '0';
  clearTimeout(hideTimers.get(icon));
  hideTimers.set(icon, window.setTimeout(() => (icon.style.opacity = ''), ICON_HIDE_MS));
}

/** Une prise vient d'être ajoutée (tous les chemins). Interrompt l'arrivée précédente. */
export function arrive() {
  const t0 = performance.now();
  const a = armed && t0 - armed.at < ARM_MS ? armed : null;
  armed = null;
  current = { t0, drinkId: a?.drinkId ?? null, icon: a?.icon ?? null, geom: null, used: false };
  emit();
  return current;
}

/** Annuler la prise arrête son vol, s'il est encore le vol en cours. */
export function cancelArrival(a: Arrival) {
  if (a !== current) return;
  current = null;
  emit();
}

/** L'arrivée que le graphique doit prendre en compte pour son prochain changement de valeurs. */
export function freshArrival(): Arrival | null {
  return current && !current.used && performance.now() - current.t0 < ARM_MS ? current : null;
}

export function reportGeometry(a: Arrival, geom: Geometry) {
  a.geom = geom;
  if (a === current) emit();
}
