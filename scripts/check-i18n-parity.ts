import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { IntlMessageFormat } from 'intl-messageformat';

type Catalog = Record<string, string>;
type Node = { type: number; value?: string; options?: Record<string, { value: Node[] }>; children?: Node[] };

// Types ICU : 0 texte, 7 dièse, 8 balise ; les autres sont des paramètres.
function collect(nodes: Node[], found: Set<string>): Set<string> {
  for (const node of nodes) {
    if (node.type !== 0 && node.type !== 7) found.add(`${node.value}:${node.type}`);
    for (const option of Object.values(node.options ?? {})) collect(option.value, found);
    collect(node.children ?? [], found);
  }
  return found;
}

function params(message: string, locale: string): string {
  const ast = new IntlMessageFormat(message, locale).getAst() as unknown as Node[];
  return [...collect(ast, new Set())].sort().join(', ');
}

export function checkParity(fr: Catalog, en: Catalog): string[] {
  const errors: string[] = [];
  for (const key of new Set([...Object.keys(fr), ...Object.keys(en)])) {
    const a = fr[key];
    const b = en[key];
    if (a === undefined || b === undefined) {
      errors.push(`${key}: missing in ${a === undefined ? 'fr' : 'en'}`);
    } else if (!a.trim() || !b.trim()) {
      errors.push(`${key}: empty string`);
    } else {
      try {
        const [x, y] = [params(a, 'fr'), params(b, 'en')];
        if (x !== y) errors.push(`${key}: parameters differ (fr: ${x || 'none'} / en: ${y || 'none'})`);
      } catch (error) {
        errors.push(`${key}: invalid ICU message (${String(error)})`);
      }
    }
  }
  return errors;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const read = (lang: string): Catalog =>
    JSON.parse(readFileSync(new URL(`../src/i18n/${lang}.json`, import.meta.url), 'utf-8')) as Catalog;
  const errors = checkParity(read('fr'), read('en'));
  if (errors.length) {
    console.error(errors.join('\n'));
    process.exit(1);
  }
  console.log('i18n parity: ok');
}
