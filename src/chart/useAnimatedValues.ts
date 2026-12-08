import { useEffect, useRef, useState } from 'react';
import { tween } from './dither';

const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * Les valeurs affichées rejoignent `values` en `ms` (DESIGN.md §8). Saut direct si mouvement réduit ou longueur différente.
 * `jumpWhileMoving` : une nouvelle cible pendant une transition est rejointe d'un coup (aperçu qui suit le doigt).
 */
export function useAnimatedValues(values: readonly number[], ms = 450, jumpWhileMoving = false): readonly number[] {
  const [shown, setShown] = useState(values);
  const current = useRef(values);
  const moving = useRef(false);
  // le contenu, pas l'identité du tableau, relance la transition
  const key = values.join();

  useEffect(() => {
    const to = key ? key.split(',').map(Number) : [];
    const from = current.current;
    const duration = from.length !== to.length || reducedMotion() || (jumpWhileMoving && moving.current) ? 0 : ms;
    moving.current = true;
    let start: number | undefined;
    let frame = requestAnimationFrame(function tick(now) {
      start ??= now;
      const t = duration ? Math.min(1, (now - start) / duration) : 1;
      current.current = tween(from, to, t);
      setShown(current.current);
      if (t < 1) frame = requestAnimationFrame(tick);
      else moving.current = false;
    });
    return () => cancelAnimationFrame(frame);
  }, [key, ms, jumpWhileMoving]);

  return shown.length !== values.length || reducedMotion() ? values : shown;
}
