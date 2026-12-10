import { expect, it } from 'vitest';
import { askVersion, type WorkerInfo } from './updateState';

const info: WorkerInfo = { version: '0.2.0', releases: [] };
const worker = (delay: number) => ({
  postMessage: (_m: unknown, ports?: StructuredSerializeOptions | Transferable[]) =>
    void setTimeout(() => (ports as MessagePort[])[0]!.postMessage(info), delay),
});

it('rend la version quand le worker répond à temps', async () => {
  await expect(askVersion(worker(5), 200)).resolves.toEqual(info);
});

it('rend null puis la version tardive par onLate', async () => {
  let onLate!: (i: WorkerInfo) => void;
  const late = new Promise<WorkerInfo>((r) => (onLate = r));
  await expect(askVersion(worker(60), 10, onLate)).resolves.toBeNull();
  await expect(late).resolves.toEqual(info);
});
