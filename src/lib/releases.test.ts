import { describe, expect, it } from 'vitest';
import { localizeReleases } from './releases';

const fr = [
  { version: '1.1.0', date: null, sections: { added: ['Un'] } },
  { version: '1.0.0', date: null, sections: { first: ['Zéro'] } },
];
const en = [{ version: '1.0.0', date: null, sections: { first: ['Zero'] } }];

describe('localizeReleases', () => {
  it('keeps French in French', () => {
    expect(localizeReleases(fr, en, 'fr').map((r) => r.lang)).toEqual(['fr', 'fr']);
  });
  it('uses English when it exists, French otherwise', () => {
    const r = localizeReleases(fr, en, 'en');
    expect(r.map((x) => [x.version, x.lang, Object.values(x.sections)[0]])).toEqual([
      ['1.1.0', 'fr', ['Un']],
      ['1.0.0', 'en', ['Zero']],
    ]);
  });
  it('survives a missing English file', () => {
    expect(localizeReleases(fr, null, 'en').map((r) => r.lang)).toEqual(['fr', 'fr']);
  });
});
