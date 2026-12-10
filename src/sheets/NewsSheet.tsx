import { BEAN_GRID, beanPath } from '@/brand/bean';
import data from '@/data/changelog.json';
import dataEn from '@/data/changelog.en.json';
import { localizeReleases } from '@/lib/releases';
import { currentLang, useTranslation } from '@/i18n';
import { LANGUAGES } from '@/i18n/languages';
import { shortVersion, usePendingUpdate } from '@/lib/updateState';
import type { Release } from '../../scripts/changelog';
import { Note } from './ui/Group';
import './NewsSheet.css';

const BUNDLED = data as Release[];
const BUNDLED_EN = dataEn as Release[];
const SECTIONS = ['first', 'added', 'changed', 'fixed'] as const;

function formatDate(iso: string): string {
  const [y, m, d] = iso.split('-').map(Number) as [number, number, number];
  return new Intl.DateTimeFormat(LANGUAGES[currentLang()].locale, { day: 'numeric', month: 'short', year: 'numeric' }).format(
    new Date(y, m - 1, d),
  );
}

export function NewsSheet() {
  const { t } = useTranslation();
  const pending = usePendingUpdate();
  const installed = shortVersion(__APP_VERSION__);
  // les notes de la version en attente viennent de son worker : ce build ne les connaît pas
  const releases = localizeReleases(pending?.releases ?? BUNDLED, pending?.releases ? pending.releasesEn : BUNDLED_EN, currentLang());

  return (
    <>
      {pending && (
        <div className="news__ready">
          <span className="news__bean" aria-hidden="true">
            <svg width="20" height="20" viewBox={`0 0 ${BEAN_GRID.minimal} ${BEAN_GRID.minimal}`} shapeRendering="crispEdges">
              <path d={beanPath('minimal')} />
            </svg>
          </span>
          <span className="news__ready-text">
            <strong>{pending.version ? t('news.ready', { version: pending.version }) : t('toast.updateGeneric')}</strong>
            <span>{t('news.readySub')}</span>
          </span>
          <button type="button" onClick={pending.apply}>
            <span>{t('toast.reload')}</span>
          </button>
        </div>
      )}
      {releases.map((release) => {
        const version = shortVersion(release.version);
        const date = release.date && formatDate(release.date);
        const isPending = version === pending?.version;
        return (
          <section key={release.version} className="news__release">
            <h3>
              {t('news.version', { version })}
              <span data-pending={isPending || undefined}>
                {isPending ? t('news.pending') : version === installed && date ? t('news.installed', { date }) : date}
              </span>
            </h3>
            {SECTIONS.map(
              (id) =>
                release.sections[id] && (
                  <div key={id}>
                    <h4>{t(`news.${id}`)}</h4>
                    <ul lang={release.lang}>
                      {release.sections[id].map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  </div>
                ),
            )}
          </section>
        );
      })}
      <Note>{t('news.footer')}</Note>
    </>
  );
}
