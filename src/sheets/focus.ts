const FOCUSABLE = 'a[href], button, input, select, textarea, summary, [tabindex]';

export function focusables(container: HTMLElement): HTMLElement[] {
  return [...container.querySelectorAll<HTMLElement>(FOCUSABLE)].filter(
    (el) => el.tabIndex >= 0 && !el.matches(':disabled') && el.getClientRects().length > 0,
  );
}

/**
 * Piège à focus : où envoyer Tab quand il sortirait de la feuille.
 * index = position de l'élément focalisé, -1 s'il n'est pas dans la liste. null : laisser le navigateur faire.
 */
export function trapTarget(count: number, index: number, shift: boolean): 'first' | 'last' | 'panel' | null {
  if (count === 0) return 'panel';
  if (shift) return index <= 0 ? 'last' : null;
  return index === -1 || index === count - 1 ? 'first' : null;
}
