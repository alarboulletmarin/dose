// Notes de version dans la langue de l'app : l'anglais quand il existe, sinon le français.
import type { Release } from '../../scripts/changelog';

export type LocalRelease = Release & { lang: 'fr' | 'en' };

export function localizeReleases(fr: Release[], en: Release[] | null | undefined, lang: string): LocalRelease[] {
  return fr.map((r) => {
    const own = lang === 'en' ? en?.find((e) => e.version === r.version) : undefined;
    return own ? { ...own, lang: 'en' } : { ...r, lang: 'fr' };
  });
}
