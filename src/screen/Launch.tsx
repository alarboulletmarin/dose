import { useEffect, useState, type CSSProperties } from 'react';
import { useTranslation } from '@/i18n';
import { beanCells } from '@/brand/bean';
import './Launch.css';

const cells = beanCells('full');

export function useLaunch(ready: boolean) {
  const [elapsed, setElapsed] = useState(() => {
    try { return sessionStorage.getItem('dose-launched') === '1'; }
    catch { return false; }
  });
  useEffect(() => {
    if (elapsed) return;
    const timer = setTimeout(() => {
      try { sessionStorage.setItem('dose-launched', '1'); } catch { /* Stockage indisponible. */ }
      setElapsed(true);
    }, matchMedia('(prefers-reduced-motion: reduce)').matches ? 1100 : 2490);
    return () => clearTimeout(timer);
  }, [elapsed]);
  return !ready || !elapsed;
}

export function Launch({ ready = false }: { ready?: boolean }) {
  const { t } = useTranslation();
  return (
    <div className="launch" data-ready={ready || undefined} role="status" aria-label={t('launch.aria')}>
      <svg viewBox="0 0 24 24" width="168" height="168" shapeRendering="crispEdges" aria-hidden="true">
        {cells.map(([x, y], i) => (
          <rect key={i} x={x + 0.06} y={y + 0.06} width="0.88" height="0.88"
            style={{ '--launch-x': `${Math.cos(i * 2.4) * 24}px`, '--launch-y': `${Math.sin(i * 2.4) * 24}px`, animationDelay: `${(i * 37) % 320}ms` } as CSSProperties} />
        ))}
      </svg>
      <div className="launch__word">{t('app.name')}</div>
      <p className="launch__tagline">{t('app.tagline')}</p>
    </div>
  );
}
