import { useEffect, useRef } from 'react';
import { currentArrival, subscribeArrival } from './arrival';
import { flightEnd, flightPath, makeFlight } from './flight';
import './FlyLayer.css';

/** Calque plein écran des pixels qui volent : une boucle rAF, un seul attribut `d`. */
export function FlyLayer() {
  const path = useRef<SVGPathElement>(null);
  useEffect(() => {
    let raf = 0;
    const clear = () => {
      cancelAnimationFrame(raf);
      path.current?.setAttribute('d', '');
    };
    const start = () => {
      clear(); // un nouvel ajout interrompt le vol en cours
      const a = currentArrival();
      const flight = a?.icon && a.geom && a.drinkId ? makeFlight(a.drinkId, a.icon, a.geom) : null;
      if (!a || !flight) return;
      const end = flightEnd(flight);
      raf = requestAnimationFrame(function tick() {
        const elapsed = performance.now() - a.t0;
        if (elapsed >= end) return clear();
        path.current?.setAttribute('d', flightPath(flight, elapsed));
        raf = requestAnimationFrame(tick);
      });
    };
    const off = subscribeArrival(start);
    return () => {
      off();
      clear();
    };
  }, []);
  return (
    <svg className="fly-layer" aria-hidden="true" shapeRendering="crispEdges" data-fly-layer>
      <path ref={path} />
    </svg>
  );
}
