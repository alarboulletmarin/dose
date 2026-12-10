import { phaseBars } from './diagram';
import './PhaseColumn.css';

const BARS = [0, 1, 2].map(phaseBars);

export function PhaseColumn({ index, current }: { index: number; current: number }) {
  const state = current < 0 ? 'rest' : index === current ? 'current' : index < current ? 'past' : 'future';
  return (
    <svg className={`phase-column phase-column--${state}`} aria-hidden="true" viewBox="0 0 6 12" preserveAspectRatio="none" shapeRendering="crispEdges">
      <path d={BARS[index]} />
    </svg>
  );
}
