// Ce qui se superpose au graphique (DESIGN §4.4) : heure choisie, heure d'ajout, dépôt, nouvelle prise.
import { useEffect, useRef, type PointerEvent } from 'react';
import { createPortal } from 'react-dom';
import { Pictogram } from '@/brand/Pictogram';
import { STEP_MS, snap, type Bounds } from './pick';
import './Explore.css';

type MarksProps = {
  cols: number;
  rows: number;
  values: readonly number[];
  yMax: number;
  from: number;
  to: number;
  exploreAt: number | null;
  addAt: number | null;
  fresh: { at: number; key: number } | null;
};

/** Calques SVG, en coordonnées de cellule. */
export function ExploreMarks({ cols, rows, values, yMax, from, to, exploreAt, addAt, fresh }: MarksProps) {
  const col = (t: number) => ((t - from) / (to - from)) * cols;
  const inside = (t: number | null): t is number => t !== null && t >= from && t < to;
  let explore = '';
  if (inside(exploreAt)) {
    const x = col(exploreAt);
    const i = Math.min(cols - 1, Math.floor(x));
    const top = Math.max(0, Math.min(rows - 1, Math.floor((values[i]! / yMax) * rows)));
    explore = `M${x - 0.2} 0h.4v${rows}h-.4zM${x - 1} ${rows - 2.5 - top}h2v2h-2z`;
  }
  let add = '';
  if (inside(addAt)) for (let y = 0; y < rows; y += 2) add += `M${col(addAt) - 0.25} ${y}h.5v1.2h-.5z`;
  return (
    <>
      {explore && <path className="explore__line" d={explore} />}
      {add && <path className="explore__add-line" d={add} />}
      {fresh && inside(fresh.at) && (
        <FreshTick key={fresh.key} d={`M${Math.floor(col(fresh.at)) - 0.4} ${rows + 0.6}h1.6v2.4h-1.6z`} />
      )}
    </>
  );
}

/** Tick de nouvelle prise : fondu en transition CSS, déclenché après le montage. */
function FreshTick({ d }: { d: string }) {
  const ref = useRef<SVGPathElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.getBoundingClientRect(); // fige l'état de départ avant le fondu
    el.setAttribute('data-gone', '');
  }, []);
  return <path ref={ref} className="explore__fresh" d={d} />;
}

/** Bulle au-dessus du graphique ; elle glisse avec l'heure sans jamais déborder. */
export function Bubble({ ratio, accent, children }: { ratio: number; accent?: boolean; children: string }) {
  const pct = Math.max(0, Math.min(100, ratio * 100));
  return (
    <div
      className={accent ? 'explore__bubble explore__bubble--accent' : 'explore__bubble'}
      aria-hidden="true"
      style={{ left: `${pct}%`, transform: `translateX(-${pct}%)` }}
    >
      {children}
    </div>
  );
}

/** Étiquette « Maintenant » en tête de la colonne de lecture (DESIGN §4.4). Aucune animation. */
export function NowTag({ nowCol, cols, children }: { nowCol: number; cols: number; children: string }) {
  const left = Math.max(9, Math.min(91, ((Math.min(cols - 1, Math.floor(nowCol)) + 0.5) / cols) * 100));
  return <div className="explore__now-tag" aria-hidden="true" style={{ left: `${left}%` }}>{children}</div>;
}

type RangeProps = { bounds: Bounds; value: number; label: string; valueText: string; onPick: (t: number) => void; onDeselect?: () => void };

/** Le vrai curseur (SPEC §14), transparent, posé sur la courbe. */
export function Scrubber({ bounds, value, label, valueText, onPick, onDeselect }: RangeProps) {
  const { from, to } = bounds;
  const pointer = useRef<number | null>(null);
  const dismissed = useRef(false);
  // toucher direct : iOS ne saute pas à la position touchée d'un curseur natif
  const pickAt = (e: PointerEvent<HTMLInputElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    onPick(snap(from + ((e.clientX - r.left) / r.width) * (to - from), bounds));
  };
  const release = () => {
    pointer.current = null;
  };
  return (
    <input
      type="range"
      className="explore__range"
      min={0}
      max={Math.round((bounds.max - from) / STEP_MS)}
      step={1}
      value={Math.round((value - from) / STEP_MS)}
      aria-label={label}
      aria-valuetext={valueText}
      onChange={(e) => { if (!dismissed.current) onPick(snap(from + Number(e.target.value) * STEP_MS, bounds)); }}
      onPointerDown={(e) => {
        if (!e.isPrimary || e.button !== 0) return;
        dismissed.current = !!onDeselect;
        if (onDeselect) {
          e.preventDefault();
          onDeselect();
          return;
        }
        e.preventDefault();
        e.currentTarget.focus({ preventScroll: true });
        e.currentTarget.setPointerCapture(e.pointerId);
        pointer.current = e.pointerId;
        pickAt(e);
      }}
      onPointerMove={(e) => {
        if (pointer.current === e.pointerId) pickAt(e);
      }}
      onKeyDown={() => { dismissed.current = false; }}
      onPointerUp={release}
      onPointerCancel={release}
    />
  );
}

/** Le pictogramme suit le doigt, au-dessus de tout (feuille comprise). */
export function DragFollower({ drinkId, x, y }: { drinkId: string; x: number; y: number }) {
  return createPortal(
    <div className="explore__follower" aria-hidden="true" style={{ transform: `translate3d(${x}px, ${y}px, 0)` }}>
      <span>
        <Pictogram id={drinkId} size={24} />
      </span>
    </div>,
    document.body,
  );
}
