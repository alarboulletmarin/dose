import type { ReactNode } from 'react';
import { useTranslation } from '@/i18n';
import { shortVersion } from '@/lib/updateState';
import { useDose } from '@/state/store';
import { KOFI_URL } from './SettingsSheet';
import { Group, Heading, Note, Row } from './ui/Group';
import './LegalSheet.css';

const OWNER = 'Andréa';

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
    {children} ↗
  </a>
);

export function LegalSheet() {
  const { t } = useTranslation();
  const { pushSheet } = useDose();
  // à remplir avant la mise en ligne (SPEC §11)
  const todo = <mark className="legal__todo">{t('legal.todo')}</mark>;
  return (
    <>
      <Note>{t('legal.draft')}</Note>
      <Heading>{t('legal.publisher')}</Heading>
      <List
        rows={[
          [t('legal.owner'), todo],
          [t('legal.status'), t('legal.statusValue')],
          [t('legal.contact'), todo],
          [t('legal.director'), OWNER],
        ]}
      />
      <Heading>{t('legal.hosting')}</Heading>
      <List
        rows={[
          [t('legal.host'), todo],
          [t('legal.hostAddress'), todo],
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
          [t('legal.repo'), todo],
        ]}
      />
      <Heading>{t('legal.credits')}</Heading>
      <List
        rows={[
          [t('legal.design'), OWNER],
          [
            t('legal.font'),
            <>
              Mona Sans (GitHub), <External href="https://openfontlicense.org">SIL OFL 1.1</External>
            </>,
          ],
          [t('legal.art'), t('legal.artValue')],
          [t('legal.model'), t('legal.modelValue')],
          [t('legal.support'), <External href={KOFI_URL}>Ko-fi</External>],
        ]}
      />
      <Note>{t('legal.footer', { version: shortVersion(__APP_VERSION__), date: t('legal.todo') })}</Note>
    </>
  );
}
