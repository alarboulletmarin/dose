import type { ReactNode } from 'react';
import { Trans } from 'react-i18next';
import { currentLang, useTranslation } from '@/i18n';
import { shortVersion } from '@/lib/updateState';
import { useDose } from '@/state/store';
import { KOFI_URL } from './SettingsSheet';
import { Group, Heading, Note, Row } from './ui/Group';
import './LegalSheet.css';
import { ExternalArrow } from '@/ui/icons';

const OWNER = 'Andréa';
const REPO = 'https://github.com/alarboulletmarin/tadose';
// date de la dernière révision de ces mentions (SPEC §11)
const UPDATED = new Date(2026, 11, 10);

const List = ({ rows }: { rows: [string, ReactNode][] }) => (
  <dl className="group legal__list">
    {rows.map(([term, value]) => (
      <div key={term}>
        <dt>{term}</dt>
        <dd>{value}</dd>
      </div>
    ))}
  </dl>
);

const External = ({ href, children }: { href: string; children: ReactNode }) => (
  <a href={href} target="_blank" rel="noopener noreferrer">
    {children} <ExternalArrow size={10} />
  </a>
);

export function LegalSheet() {
  const { t } = useTranslation();
  const { pushSheet } = useDose();
  return (
    <>
      <Heading>{t('legal.publisher')}</Heading>
      <List
        rows={[
          [t('legal.owner'), OWNER],
          [t('legal.status'), t('legal.statusValue')],
          [t('legal.contact'), <External href={`${REPO}/issues`}>{t('legal.contactValue')}</External>],
          [t('legal.director'), OWNER],
        ]}
      />
      <Heading>{t('legal.hosting')}</Heading>
      <List
        rows={[
          [t('legal.host'), <External href="https://vercel.com">Vercel Inc.</External>],
          [t('legal.hostAddress'), <>440 N Barranca Ave #4133<br />Covina, CA 91723<br />{t('legal.hostCountry')}</>],
        ]}
      />
      <Heading>{t('legal.data')}</Heading>
      <p className="legal__text">{t('legal.dataText')}</p>
      <Heading>{t('legal.health')}</Heading>
      <p className="legal__text">{t('legal.healthText')}</p>
      <Group>
        <Row label={t('settings.method')} onClick={() => pushSheet('sources')} />
      </Group>
      <Heading>{t('legal.licence')}</Heading>
      <List
        rows={[
          [t('legal.source'), 'AGPL-3.0'],
          [t('legal.repo'), <External href={REPO}>GitHub</External>],
        ]}
      />
      <Heading>{t('legal.credits')}</Heading>
      <List
        rows={[
          [t('legal.design'), OWNER],
          [
            t('legal.font'),
            <Trans i18nKey="legal.fontCredit" components={{ licence: <External href="https://openfontlicense.org">SIL OFL 1.1</External> }} />,
          ],
          [t('legal.art'), t('legal.artValue')],
          [t('legal.model'), t('legal.modelValue')],
          [t('legal.support'), <External href={KOFI_URL}>Ko-fi</External>],
        ]}
      />
      <Note>{t('legal.footer', { version: shortVersion(__APP_VERSION__), date: new Intl.DateTimeFormat(currentLang(), { dateStyle: 'long' }).format(UPDATED) })}</Note>
    </>
  );
}
