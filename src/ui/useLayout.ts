import { useSyncExternalStore } from 'react';

export type Layout = 'mobile' | 'tablet' | 'desktop';

// SPEC §13 : < 640 mobile, 640–1023 tablette, ≥ 1024 desktop
const tablet = () => matchMedia('(min-width: 640px)');
const desktop = () => matchMedia('(min-width: 1024px)');

function subscribe(cb: () => void) {
  const a = tablet();
  const b = desktop();
  a.addEventListener('change', cb);
  b.addEventListener('change', cb);
  return () => {
    a.removeEventListener('change', cb);
    b.removeEventListener('change', cb);
  };
}

const read = (): Layout => (desktop().matches ? 'desktop' : tablet().matches ? 'tablet' : 'mobile');

export const useLayout = () => useSyncExternalStore(subscribe, read);
