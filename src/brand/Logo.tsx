import { useTranslation } from '../i18n';
import { BEAN_GRID, beanPath } from './bean';
import './Logo.css';

type Props = {
  /** 'header' : grain minimal 14 px. 'full' : grain plein, pour la carte « À propos ». */
  variant?: 'header' | 'full';
  wordmark?: boolean;
};

export function Logo({ variant = 'header', wordmark = false }: Props) {
  const { t } = useTranslation();
  const full = variant === 'full';
  const version = full ? 'full' : 'minimal';
  const size = full ? 48 : 14;
  return (
    <span className={`logo logo--${variant}`}>
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${BEAN_GRID[version]} ${BEAN_GRID[version]}`}
        shapeRendering="crispEdges"
        role={wordmark ? undefined : 'img'}
        aria-label={wordmark ? undefined : t('app.name')}
        aria-hidden={wordmark || undefined}
      >
        <path d={beanPath(version, full ? 0.12 : 0)} />
      </svg>
      {wordmark && <span className="logo__wordmark">{t('app.name')}</span>}
    </span>
  );
}
