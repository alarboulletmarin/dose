// Mise à jour en attente, partagée entre le toast, les Réglages et Nouveautés (SPEC §9.4, §9.5).
import { useSyncExternalStore } from 'react';
import type { Release } from '../../scripts/changelog';

export type PendingUpdate = {
  /** null : le worker en attente n'a pas répondu */
  version: string | null;
  releases: Release[] | null;
  releasesEn?: Release[] | null;
  apply: () => void;
};

let pending: PendingUpdate | null = null;
const listeners = new Set<() => void>();

export function setPendingUpdate(next: PendingUpdate | null): void {
  pending = next;
  listeners.forEach((l) => l());
}

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => void listeners.delete(listener);
};

export const usePendingUpdate = (): PendingUpdate | null => useSyncExternalStore(subscribe, () => pending);

export type WorkerInfo = { version: string; releases: Release[]; releasesEn?: Release[] };

/** Demande sa version au worker en attente ; null s'il se tait. */
export function askVersion(worker: Pick<ServiceWorker, 'postMessage'>, timeoutMs = 1500): Promise<WorkerInfo | null> {
  return new Promise((resolve) => {
    const channel = new MessageChannel();
    const done = (info: WorkerInfo | null) => {
      clearTimeout(timer);
      channel.port1.close();
      resolve(info);
    };
    const timer = setTimeout(() => done(null), timeoutMs);
    channel.port1.onmessage = (e: MessageEvent<WorkerInfo>) => done(e.data);
    worker.postMessage({ type: 'DOSE_VERSION' }, [channel.port2]);
  });
}

/** 1.1.0 s'écrit 1.1 ; 1.1.2 reste entier. */
export const shortVersion = (v: string): string => v.replace(/^(\d+\.\d+)\.0$/, '$1');
