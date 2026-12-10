import { expect, it } from 'vitest';
import { isOldAddress } from './address';

it("annonce la nouvelle adresse seulement sur l'ancienne", () => {
  expect(isOldAddress('dose-ashy-five.vercel.app')).toBe(true);
  expect(isOldAddress('tadose.app')).toBe(false);
  expect(isOldAddress('localhost')).toBe(false);
  expect(isOldAddress('dose-git-develop-andreas-projects-d51292a2.vercel.app')).toBe(false);
});
