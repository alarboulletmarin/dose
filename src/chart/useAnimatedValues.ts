import { useLayoutEffect, useRef } from 'react';
import { reducedMotion } from '@/fx/arrival';
import { tween } from './dither';


/** Morphing de la courbe et du chiffre principal (SPEC §8.4 bis). */
export const MORPH_MS = 350;

/** Valeurs affichées `elapsed` ms après le départ de `from` (affichage courant) vers `to`, sortie amortie. */
export const morph = (from: readonly number[], to: readonly number[], elapsed: number, ms = MORPH_MS): number[] =>
  tween(from, to, ms > 0 ? elapsed / ms : 1);

/** `wait` : ms d'attente avant de se transformer, lues au départ de chaque transition (vol des pixels : 150 ms). */
type Options = { ms?: number; jumpWhileMoving?: boolean; wait?: { current: number } };

/**
 * Les valeurs affichées rejoignent `values` en `ms`. Aucun rendu React : chaque image appelle `onFrame`,
 * qui écrit dans le DOM par ref. Saut direct si mouvement réduit, au premier affichage ou si la longueur change.
 * `jumpWhileMoving` : une nouvelle cible pendant une transition est rejointe d'un coup (aperçu qui suit le doigt).
 * Interruptible : une nouvelle cible repart de l'affichage courant. Renvoie la ref de l'affichage courant.
 */
export function useAnimatedValues(values: readonly number[], onFrame: (shown: readonly number[]) => void, { ms = MORPH_MS, jumpWhileMoving = false, wait }: Options = {}) {
  const current = useRef(values);
  const first = useRef(true);
  const moving = useRef(false);
  const frame = useRef(onFrame);
  // le contenu, pas l'identité du tableau, relance la transition
  const key = values.join();

  useLayoutEffect(() => {
    frame.current = onFrame;
  });

  useLayoutEffect(() => {
    const to = key ? key.split(',').map(Number) : [];
    const from = current.current;
    const instant = first.current || from.length !== to.length || reducedMotion() || (jumpWhileMoving && moving.current);
    first.current = false;
    if (instant) {
      current.current = to;
      moving.current = false;
      frame.current(to);
      return;
    }
    moving.current = true;
    const lag = wait?.current ?? 0;
    let start: number | undefined;
    let id = requestAnimationFrame(function tick(now) {
      start ??= now;
      const elapsed = now - start - lag;
      current.current = morph(from, to, Math.max(0, elapsed), ms);
      frame.current(current.current);
      if (elapsed < ms) id = requestAnimationFrame(tick);
      else moving.current = false;
    });
    return () => cancelAnimationFrame(id);
  }, [key, ms, jumpWhileMoving, wait]);

  return current;
}
