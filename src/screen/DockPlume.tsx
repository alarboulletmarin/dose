import { useLayoutEffect, useMemo, useRef, useState } from 'react';
import { dockPlume } from './dockPlume';
import './DockPlume.css';

export function DockPlume({ hidden }: { hidden: boolean }) {
  const ref = useRef<SVGSVGElement>(null);
  const [width, setWidth] = useState(0);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const measure = () => setWidth(el.getBoundingClientRect().width);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  const { cols, rows, d } = useMemo(() => dockPlume(width), [width]);
  return (
    <svg ref={ref} className="dock-plume" aria-hidden="true" data-hidden={hidden}
      viewBox={`0 0 ${cols || 1} ${rows}`} preserveAspectRatio="none" shapeRendering="crispEdges">
      <path d={d} />
    </svg>
  );
}
