import { describe, expect, it } from 'vitest';
import { historyStep, initialHistory, type HistoryEvent, type HistoryState } from './useSheetHistory';

function play(events: [HistoryEvent['type'], number][]) {
  let state: HistoryState = initialHistory;
  const effects = events.map(([type, depth]) => {
    const [next, out] = historyStep(state, { type, depth });
    state = next;
    return out;
  });
  return { state, effects };
}

describe('historyStep', () => {
  it('une seule entrée pour toute la pile', () => {
    expect(play([['depth', 0], ['depth', 1], ['depth', 2], ['depth', 2]]).effects).toEqual([[], ['push'], [], []]);
  });

  it('retour du téléphone : dépile et repousse tant qu’il reste une feuille', () => {
    const { state, effects } = play([
      ['depth', 1], ['depth', 2],
      ['popstate', 2], ['depth', 1],
      ['popstate', 1], ['depth', 0],
    ]);
    expect(effects).toEqual([['push'], [], ['back', 'push'], [], ['back'], []]);
    expect(state).toEqual(initialHistory);
  });

  it('fermeture par l’interface : consomme l’entrée sans second retour', () => {
    const { state, effects } = play([['depth', 1], ['depth', 0], ['popstate', 0]]);
    expect(effects).toEqual([['push'], ['consume'], []]);
    expect(state).toEqual(initialHistory);
  });

  it('réouverture avant l’arrivée du popstate : repousse après, sans dépiler', () => {
    const { effects } = play([['depth', 1], ['depth', 0], ['depth', 1], ['popstate', 1]]);
    expect(effects).toEqual([['push'], ['consume'], [], ['push']]);
  });

  it('popstate sans feuille : rien', () => {
    expect(play([['popstate', 0]]).effects).toEqual([[]]);
  });
});
