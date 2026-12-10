import { useEffect, useRef } from 'react';
import { useTranslation } from '@/i18n';
import { BEAN_GRID, beanCells } from '@/brand/bean';
import {
  assignTargets, cellsOfPath, easeOut, makePixels, pixelAt, squarePath,
  END_AT, FLY_AT, LIVE_AT, PIXELS_OUT, TAG_AT, VEIL_AT, WORD_AT, WORD_OUT,
  type Geometry, type Pixel, type Target,
} from './launchPixels';
import './Launch.css';
import './LaunchBlocks.css';

// DESIGN §1.3 : Diffusion 28 × 28 pour le grand format (le lancement dépasse toujours 96 px)
const GRID = BEAN_GRID.diffusion;
const cells = beanCells('diffusion');

/** 0 : voile plein · 1 : l'app entre (1 520 ms) · 2 : touchers possibles (1 700 ms) · 3 : fini. */
export type LaunchPhase = 0 | 1 | 2 | 3;

export const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

export function alreadyLaunched(): boolean {
  try { return sessionStorage.getItem('dose-launched') === '1'; }
  catch { return false; }
}

export function markLaunched() {
  try { sessionStorage.setItem('dose-launched', '1'); } catch { /* Stockage indisponible. */ }
}

/** Cellules de la vraie courbe, à l'écran : là où les pixels se posent (DESIGN §8.1). */
function chartTargets(): { targets: Target[]; cell: number; cols: number } | null {
  const svg = document.querySelector<SVGSVGElement>('.chart-card .dither-chart > svg');
  if (!svg) return null;
  const r = svg.getBoundingClientRect();
  const { width: cols, height } = svg.viewBox.baseVal;
  const cell = r.width / cols;
  // la carte n'a pas fini de monter de 14 px : on mesure sa place d'arrivée
  const lift = new DOMMatrix(getComputedStyle(svg.closest('.chart-card') ?? svg).transform).m42;
  const oy = r.top - lift;
  const d = ['.dither-chart__past', '.dither-chart__future'].map((c) => svg.querySelector(c)?.getAttribute('d') ?? '').join('');
  let found = cellsOfPath(d);
  // jour vide : la ligne du bas
  if (!found.length) found = Array.from({ length: cols }, (_, col) => ({ col, row: height - 4 }));
  return { cell, cols, targets: found.map(({ col, row }) => ({ x: r.left + (col + 0.1) * cell, y: oy + (row + 0.1) * cell, col })) };
}

export function Launch({ ready, onPhase }: { ready: boolean; onPhase: (p: LaunchPhase) => void }) {
  const { t } = useTranslation();
  const root = useRef<HTMLDivElement>(null);
  const veil = useRef<HTMLDivElement>(null);
  const mark = useRef<HTMLDivElement>(null);
  const px = useRef<SVGPathElement>(null);
  const word = useRef<HTMLDivElement>(null);
  const tagline = useRef<HTMLParagraphElement>(null);
  const readyRef = useRef(ready);
  const phaseCb = useRef(onPhase);
  useEffect(() => {
    readyRef.current = ready;
    phaseCb.current = onPhase;
  });

  useEffect(() => {
    const el = root.current!;
    const box = mark.current!.getBoundingClientRect();
    const size = box.width;
    const g: Geometry = { ox: box.left, oy: box.top, cell: size / GRID, small: 0 };
    let phase = 0;
    const go = (p: 1 | 2 | 3) => {
      if (p <= phase) return;
      phase = p;
      if (p === 2) el.dataset.live = '1';
      phaseCb.current(p);
    };

    if (reducedMotion()) {
      // grain et nom en place ; fondu de 300 ms après 1,1 s ; pas d'entrée par blocs
      px.current!.setAttribute('d', makePixels(cells, GRID).map((p) => squarePath(g.ox + p.tx * g.cell, g.oy + p.ty * g.cell, g.cell * 0.88)).join(''));
      let timers: number[] = [];
      let begun = false;
      const begin = () => {
        if (begun) return;
        begun = true;
        el.dataset.fade = '1';
        go(1); go(2);
        timers.push(window.setTimeout(() => go(3), 300));
      };
      const t0 = performance.now();
      const poll = window.setInterval(() => {
        if (performance.now() - t0 >= 1100) { begin(); if (begun) clearInterval(poll); }
      }, 50);
      return () => { clearInterval(poll); timers.forEach(clearTimeout); timers = []; };
    }

    const pixels: Pixel[] = makePixels(cells, GRID);
    let flying = false;
    let raf = 0;
    const t0 = performance.now();
    const loop = () => {
      // jamais d'attente : le lancement tient ses 2,5 s même si les données tardent (les pixels s'effacent alors sans cible)
      const t = performance.now() - t0;
      if (!flying && t >= FLY_AT) {
        flying = true;
        const found = chartTargets();
        if (found) {
          g.small = found.cell * 0.8;
          assignTargets(pixels, found.targets, found.cols);
        } else {
          g.small = 0;
        }
      }
      let d = '';
      for (const p of pixels) {
        const q = pixelAt(p, t, g);
        if (q) d += squarePath(q.x, q.y, q.size);
      }
      px.current!.setAttribute('d', d);
      px.current!.style.opacity = String(1 - easeOut((t - PIXELS_OUT) / 290));
      const wordIn = easeOut((t - WORD_AT) / 320);
      const wordOut = 1 - easeOut((t - WORD_OUT) / 220);
      word.current!.style.opacity = (wordIn * wordOut).toFixed(3);
      word.current!.style.transform = `translateY(${((1 - wordIn) * 10 - (1 - wordOut) * 6).toFixed(1)}px)`;
      tagline.current!.style.opacity = (easeOut((t - TAG_AT) / 360) * wordOut).toFixed(3);
      tagline.current!.style.transform = `translateY(${(-(1 - wordOut) * 6).toFixed(1)}px)`;
      veil.current!.style.opacity = (1 - easeOut((t - VEIL_AT) / 420)).toFixed(3);
      if (t >= VEIL_AT) go(1);
      if (t >= LIVE_AT) go(2);
      if (t >= END_AT) { go(3); return; }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <div className="launch" ref={root} role="status" aria-label={t('launch.aria')}>
      <div className="launch__veil" ref={veil} />
      <svg className="launch__px" aria-hidden="true"><path ref={px} /></svg>
      <div className="launch__mark" ref={mark} />
      <div className="launch__word" ref={word}>{t('app.name')}</div>
      <p className="launch__tagline" ref={tagline}>{t('app.tagline')}</p>
    </div>
  );
}
