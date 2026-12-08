import { useMemo, type ReactNode } from 'react';
import { useTranslation } from '../i18n';
import { ditherPath, gridLines, pixel, topLinePath } from './dither';
import { useAnimatedValues } from './useAnimatedValues';
import './DitherChart.css';

/** Lignes réservées sous la courbe (repères de prise), comme dans le prototype. */
export const FOOT_ROWS = 3;

type Props = {
  cols: number;
  rows: number;
  values: readonly number[];
  nowCol: number | null;
  ghostValues?: readonly number[];
  yMax: number;
  bedCol: number | null;
  label: string;
  /** Calques SVG en coordonnées de cellule, viewBox 0 0 cols rows+FOOT_ROWS. */
  children?: ReactNode;
};

export function DitherChart({ cols, rows, values, nowCol, ghostValues, yMax, bedCol, label, children }: Props) {
  const { t } = useTranslation();
  const shown = useAnimatedValues(values);
  // l'aperçu part de la courbe et s'en détache, puis suit le doigt sans transition (une transition par pas de 15 min saccade)
  const ghost = useAnimatedValues(ghostValues ?? values, 450, true);
  const max = useAnimatedValues([yMax])[0]!;

  const split = nowCol === null ? cols : Math.max(0, Math.min(cols, Math.ceil(nowCol)));
  const lines = gridLines(rows, max);
  // la trame ne change pas quand seul l'aperçu bouge : on ne la recalcule pas
  const base = useMemo(() => {
    let grid = '';
    for (const { y } of gridLines(rows, max)) for (let i = 0; i < cols; i += 2) grid += pixel(i, y);
    let bed = '';
    if (bedCol !== null && bedCol >= 0 && bedCol < cols) for (let y = 0; y < rows; y += 2) bed += `M${bedCol} ${y}h.3v1h-.3z`;
    return {
      grid,
      bed,
      past: ditherPath(shown, { rows, yMax: max, density: 1, toCol: split }),
      future: ditherPath(shown, { rows, yMax: max, density: 0.5, fromCol: split }),
      line: topLinePath(shown, rows, max, 0, split) + topLinePath(shown, rows, max, split, cols, 2),
    };
  }, [shown, rows, cols, max, split, bedCol]);
  const viewBox = `0 0 ${cols} ${rows + FOOT_ROWS}`;

  return (
    <div className="dither-chart">
      <svg viewBox={viewBox} shapeRendering="crispEdges" role="img" aria-label={label}>
        <path className="dither-chart__grid" d={base.grid} />
        <path className="dither-chart__past" d={base.past} />
        <path className="dither-chart__future" d={base.future} />
        <path className="dither-chart__line" d={base.line} />
        <path className="dither-chart__bed" d={base.bed} />
        {nowCol !== null && nowCol >= 0 && nowCol <= cols && <path className="dither-chart__now" d={`M${nowCol} 0h.4v${rows}h-.4z`} />}
      </svg>
      {/* calque à part : l'aperçu et les repères bougent sans faire redessiner la trame */}
      <svg className="dither-chart__overlay" viewBox={viewBox} shapeRendering="crispEdges" aria-hidden={children ? undefined : true}>
        {ghostValues && <path className="dither-chart__ghost" d={ditherPath(ghost, { rows, yMax: max, density: 0.34, base: shown })} />}
        {ghostValues && (
          // le trait de l'aperçu n'existe que là où il dépasse la courbe
          <path
            className="dither-chart__ghost"
            d={topLinePath(ghost.map((v, i) => (Math.floor((v / max) * rows) > Math.floor((shown[i]! / max) * rows) ? v : 0)), rows, max, 0, cols, 2)}
          />
        )}
        {children}
      </svg>
      {lines.map(({ mg, y }) => (
        <span key={mg} className="dither-chart__scale" aria-hidden="true" style={{ top: `${(y / (rows + FOOT_ROWS)) * 100}%` }}>
          {mg} {t('read.unit')}
        </span>
      ))}
    </div>
  );
}
