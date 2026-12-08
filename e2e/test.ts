// Les tests partent d'une session déjà lancée : l'écran de lancement (2,5 s) a ses propres tests (formats.spec.ts).
import { test as base } from '@playwright/test';

export * from '@playwright/test';

export const test = base.extend<{ skipLaunch: boolean }>({
  skipLaunch: [true, { option: true }],
  page: async ({ page, skipLaunch }, provide) => {
    if (skipLaunch) await page.addInitScript(() => sessionStorage.setItem('dose-launched', '1'));
    await provide(page);
  },
});
