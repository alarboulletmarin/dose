import { get, set } from 'idb-keyval';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { INTAKES_KEY, SETTINGS_KEY, loadState, saveIntakes, saveSettings } from './repository';
import { DEFAULT_SETTINGS } from './types';

vi.mock('idb-keyval', () => ({ get: vi.fn(), set: vi.fn() }));

beforeEach(() => vi.resetAllMocks());

describe('repository', () => {
  it('starts persistent and empty on first launch', async () => {
    expect(await loadState()).toEqual({ settings: DEFAULT_SETTINGS, intakes: [], persistent: true });
  });

  it('reads the versioned keys', async () => {
    const intakes = [{ id: 'a', drinkId: 'esp', name: 'Espresso', mg: 60, takenAt: 1 }];
    vi.mocked(get).mockImplementation(async (key) => (key === INTAKES_KEY ? intakes : { halfLifeH: 3 }));
    expect(await loadState()).toEqual({ settings: { ...DEFAULT_SETTINGS, halfLifeH: 3 }, intakes, persistent: true });
  });

  it.each([
    ['rejects', () => Promise.reject(new Error('denied'))],
    ['throws', () => { throw new ReferenceError('indexedDB is not defined'); }],
  ])('falls back to memory when IndexedDB %s', async (_, impl) => {
    vi.mocked(get).mockImplementation(impl);
    expect(await loadState()).toEqual({ settings: DEFAULT_SETTINGS, intakes: [], persistent: false });
  });

  it('saves under the versioned keys', async () => {
    expect(await saveIntakes([])).toBe(true);
    expect(await saveSettings(DEFAULT_SETTINGS)).toBe(true);
    expect(set).toHaveBeenCalledWith(INTAKES_KEY, []);
    expect(set).toHaveBeenCalledWith(SETTINGS_KEY, DEFAULT_SETTINGS);
  });

  it('returns false instead of throwing when a write fails', async () => {
    vi.mocked(set).mockRejectedValue(new Error('quota'));
    expect(await saveIntakes([])).toBe(false);
    expect(await saveSettings(DEFAULT_SETTINGS)).toBe(false);
  });
});
