import { describe, expect, it } from 'vitest';
import { parseChangelog, swSnippet } from './changelog';

const md = `# Changelog
## [Unreleased]
### Nouveau
- Pas encore là.
## [1.1.0] - 2026-12-08
### Nouveau
- Une entrée
  sur deux lignes.
### Amélioré
- Mieux.
### Interne
- Refactor.
### Corrigé
- Réparé.
## [1.0.0] - AAAA-MM-JJ
### Première version
- La courbe.
`;

describe('parseChangelog', () => {
  it('keeps user sections only, newest first, and skips Unreleased', () => {
    expect(parseChangelog(md)).toEqual([
      { version: '1.1.0', date: '2026-12-08', sections: { added: ['Une entrée sur deux lignes.'], changed: ['Mieux.'], fixed: ['Réparé.'] } },
      { version: '1.0.0', date: null, sections: { first: ['La courbe.'] } },
    ]);
  });

  it('accepts CRLF and an empty file', () => {
    expect(parseChangelog(md.replaceAll('\n', '\r\n'))).toEqual(parseChangelog(md));
    expect(parseChangelog('')).toEqual([]);
  });

  it('makes the waiting worker answer with its version', () => {
    let listener: (e: unknown) => void = () => {};
    const self = { addEventListener: (_: string, l: typeof listener) => (listener = l) };
    new Function('self', swSnippet('1.1.0', parseChangelog(md)))(self);
    const sent: { version: string }[] = [];
    listener({ data: { type: 'DOSE_VERSION' }, ports: [{ postMessage: (m: { version: string }) => sent.push(m) }] });
    listener({ data: { type: 'SKIP_WAITING' }, ports: [] });
    expect(sent.map((m) => m.version)).toEqual(['1.1.0']);
  });
});
