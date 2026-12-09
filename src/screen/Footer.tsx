import { useTranslation } from '@/i18n';
import { useDose } from '@/state/store';
import { KOFI_URL } from '@/sheets/SettingsSheet';
import { shortVersion } from '@/lib/updateState';
import './Footer.css';

export function Footer() {
  const { t } = useTranslation();
  const { openSheet } = useDose();
  return (
    <footer className="footer">
      <span>{t('footer.text')}</span>
      <button className="link-button" onClick={() => openSheet('legal')}>{t('footer.legal')}</button>
      <span>{t('app.version', { version: shortVersion(__APP_VERSION__) })}</span>
      <a className="text-action" href={KOFI_URL} target="_blank" rel="noopener noreferrer">{t('footer.support')}</a>
    </footer>
  );
}
