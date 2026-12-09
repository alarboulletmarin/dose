import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { dismiss, dismissAll, EXIT_MS, getToasts, resetToasts, setPause, toast, undo, type ToastInput } from './store';

const add = (text: string, over: Partial<ToastInput> = {}) => toast({ text, action: 'undo', ms: 5000, ...over });

describe('toast store', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => {
    resetToasts();
    vi.useRealTimers();
  });

  it('groupe les ajouts identiques en ×n et annule toutes les prises', () => {
    const undone: number[] = [];
    for (let i = 0; i < 10; i++) add('Espresso ajouté', { group: 'e', undo: () => undone.push(i) });
    const items = items_();
    expect(items).toHaveLength(1);
    expect(items[0]!.count).toBe(10);
    undo(items[0]!.id);
    expect(undone).toHaveLength(10);
  });

  it('relance le minuteur à chaque prise groupée', () => {
    add('a', { group: 'e' });
    vi.advanceTimersByTime(4000);
    add('a', { group: 'e' });
    vi.advanceTimersByTime(4000);
    expect(live()).toHaveLength(1);
    vi.advanceTimersByTime(1100);
    expect(live()).toHaveLength(0);
  });

  it('ne groupe pas quand un autre toast est devant', () => {
    add('a', { group: 'e' });
    add('b', { group: 'x' });
    add('a', { group: 'e' });
    expect(live()).toHaveLength(3);
  });

  it('garde 3 toasts au plus : le 4e fait sortir le plus ancien', () => {
    ['a', 'b', 'c', 'd'].forEach((x) => add(x));
    expect(live().map((t) => t.text)).toEqual(['b', 'c', 'd']);
    vi.advanceTimersByTime(EXIT_MS + 1);
    expect(items_()).toHaveLength(3);
  });

  it("annuler un toast de derrière n'annule que ses prises", () => {
    const fn = { a: vi.fn(), b: vi.fn() };
    const a = add('a', { undo: fn.a });
    add('b', { undo: fn.b });
    undo(a);
    expect(fn.a).toHaveBeenCalledOnce();
    expect(fn.b).not.toHaveBeenCalled();
    expect(live().map((t) => t.text)).toEqual(['b']);
  });

  it('met les minuteurs en pause et les reprend là où ils en étaient', () => {
    add('a');
    vi.advanceTimersByTime(3000);
    setPause('open', true);
    vi.advanceTimersByTime(60_000);
    expect(live()).toHaveLength(1);
    setPause('open', false);
    vi.advanceTimersByTime(1900);
    expect(live()).toHaveLength(1);
    vi.advanceTimersByTime(200);
    expect(live()).toHaveLength(0);
  });

  it('reste en pause tant qu’une raison reste active', () => {
    add('a');
    setPause('sheet', true);
    setPause('tab', true);
    setPause('sheet', false);
    vi.advanceTimersByTime(10_000);
    expect(live()).toHaveLength(1);
    setPause('tab', false);
    vi.advanceTimersByTime(5100);
    expect(live()).toHaveLength(0);
  });

  it('un toast créé en pause ne démarre qu’à la reprise', () => {
    setPause('sheet', true);
    add('a');
    vi.advanceTimersByTime(10_000);
    expect(live()).toHaveLength(1);
    setPause('sheet', false);
    vi.advanceTimersByTime(5100);
    expect(live()).toHaveLength(0);
  });

  it('la mise à jour reste jusqu’à l’action et survit à dismissAll et au 4e toast', () => {
    toast({ id: 'update', kind: 'update', text: '', action: 'ok', ms: 0 });
    vi.advanceTimersByTime(60_000);
    ['a', 'b', 'c', 'd'].forEach((x) => add(x));
    expect(live().map((t) => t.text)).toEqual(['', 'c', 'd']);
    dismissAll();
    expect(live().map((t) => t.id)).toEqual(['update']);
    dismiss('update');
    expect(live()).toHaveLength(0);
  });

  it('un toast sorti garde son rang pour s’effacer sur place', () => {
    const a = add('a');
    add('b');
    dismiss(a);
    expect(items_().find((t) => t.id === a)).toMatchObject({ leaving: true, exitRank: 1 });
  });
});

const items_ = () => getToasts();
const live = () => getToasts().filter((t) => !t.leaving);
