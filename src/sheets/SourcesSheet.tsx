import { getReference } from '@/data/references';
import { KA } from '@/engine/types';
import { useTranslation } from '@/i18n';
import { useDose } from '@/state/store';
import { LIMITS } from './LearnSheet';
import { Group, Heading, Note } from './ui/Group';
import './SourcesSheet.css';
import { ExternalArrow } from '@/ui/icons';

const STUDIES = [
  ['sources.f.iom', 'iom-2001'],
  ['sources.f.efsa', 'efsa-2015'],
  ['sources.f.drake', 'drake-2013'],
  ['sources.f.ka', 'gum-ka'],
  ['sources.f.pbpk', 'pbpk-ka'],
  ['sources.f.smoke', 'parsons-1978'],
  ['sources.f.pill', 'oc-1985'],
  ['sources.f.review', 'grzegorzewski-2021'],
] as const;

export function SourcesSheet() {
  const { t } = useTranslation();
  const { settings } = useDose();
  return (
    <>
      <Heading>{t('sources.how')}</Heading>
      <Group>
        <div className="sources__model">
          <p>{t('sources.model')}</p>
          {/* notation mathématique, identique dans toutes les langues */}
          <div role="math" aria-label={t('sources.formulaAria')} className="sources__formula">
            Q(t) = D · ka/(ka − ke) · (e<sup>−ke·t</sup> − e<sup>−ka·t</sup>)
            <span>
              ka = {KA} h⁻¹ · ke = ln 2 / t½ · t½ = {settings.halfLifeH} h
            </span>
          </div>
          <p>{t('sources.check')}</p>
        </div>
      </Group>
      <Heading>{t('sources.studies')}</Heading>
      <ol className="group sources__list">
        {STUDIES.map(([finding, id]) => {
          const ref = getReference(id)!;
          return (
            <li key={id}>
              <strong>{t(finding)}</strong>
              <span>{ref.label}</span>
              <a href={ref.url} target="_blank" rel="noopener noreferrer" aria-label={t('sources.readAria', { ref: ref.label })}>
                {t('sources.read')} <ExternalArrow size={10} />
              </a>
            </li>
          );
        })}
      </ol>
      <Heading>{t('sources.limits')}</Heading>
      <ul className="sources__limits">
        {LIMITS.map((k) => (
          <li key={k}>{t(k)}</li>
        ))}
      </ul>
      <Note>{t('sources.footer')}</Note>
    </>
  );
}
