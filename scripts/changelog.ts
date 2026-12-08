/**
 * CHANGELOG.md (Keep a Changelog) vers src/data/changelog.json (SPEC §9.5).
 * Usage : node scripts/changelog.ts [--check | --sw]
 * --check : échoue si le JSON n'est plus à jour. --sw (après le build) : apprend à dist/sw.js à dire sa version.
 */
import { appendFileSync, readFileSync, writeFileSync } from 'node:fs';

export type SectionId = 'first' | 'added' | 'changed' | 'fixed';
export type Release = { version: string; date: string | null; sections: Partial<Record<SectionId, string[]>> };

// Interne, Dépendances et le reste n'entrent pas dans l'app.
const SECTIONS: Record<string, SectionId> = {
  'première version': 'first',
  nouveau: 'added',
  added: 'added',
  amélioré: 'changed',
  changed: 'changed',
  corrigé: 'fixed',
  fixed: 'fixed',
};

export function parseChangelog(markdown: string): Release[] {
  const releases: Release[] = [];
  let release: Release | null = null;
  let items: string[] | null = null;
  for (const line of markdown.split(/\r?\n/)) {
    if (line.startsWith('## ')) {
      // « Unreleased » n'a pas de numéro : ignoré
      const m = /^## \[?(\d+\.\d+\.\d+[^\]\s]*)\]?(?:\s*-\s*(\S+))?/.exec(line);
      release = m ? { version: m[1]!, date: /^\d{4}-\d{2}-\d{2}$/.test(m[2] ?? '') ? m[2]! : null, sections: {} } : null;
      if (release) releases.push(release);
      items = null;
    } else if (line.startsWith('### ')) {
      const id = SECTIONS[line.slice(4).trim().toLowerCase()];
      items = release && id ? (release.sections[id] ??= []) : null;
    } else if (items && /^[-*] /.test(line)) {
      items.push(line.slice(2).trim());
    } else if (items?.length && /^\s+\S/.test(line)) {
      items[items.length - 1] += ` ${line.trim()}`;
    }
  }
  return releases;
}

/** Le worker en attente répond à la page : sa version et ses notes (SPEC §9.4). */
export function swSnippet(version: string, releases: Release[]): string {
  const answer = JSON.stringify({ version, releases });
  return `\n;self.addEventListener('message',(e)=>{if(e.data&&e.data.type==='DOSE_VERSION'&&e.ports[0])e.ports[0].postMessage(${answer})});\n`;
}

if (import.meta.main) {
  const releases = parseChangelog(readFileSync('CHANGELOG.md', 'utf-8'));
  const json = `${JSON.stringify(releases, null, 2)}\n`;
  const out = 'src/data/changelog.json';
  if (process.argv.includes('--sw')) {
    const { version } = JSON.parse(readFileSync('package.json', 'utf-8')) as { version: string };
    appendFileSync('dist/sw.js', swSnippet(version, releases));
  } else if (process.argv.includes('--check')) {
    if (readFileSync(out, 'utf-8') !== json) {
      console.error(`${out} périmé : node scripts/changelog.ts`);
      process.exit(1);
    }
    console.log('changelog.json à jour');
  } else {
    writeFileSync(out, json);
  }
}
