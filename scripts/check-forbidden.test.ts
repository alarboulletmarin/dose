import { expect, it } from 'vitest';
import { findViolations } from './check-forbidden.ts';

it('repère chaque règle et laisse passer le reste', () => {
  const css = [
    'a { background: linear-gradient(red, blue); }',
    'b { box-shadow: 0 1px red; }',
    'c { filter: blur(2px); }',
    "d { font-family: ui-monospace, 'Menlo', monospace; }",
    'e { text-transform:  uppercase; }',
    "f { style={{ textTransform: 'uppercase' }} }",
    'g { text-transform: lowercase; color: var(--fg); }',
  ].join('\n');
  const v = findViolations('x.css', css);
  expect(v).toHaveLength(6);
  expect(v.some((l) => l.startsWith('x.css:7'))).toBe(false);
});
