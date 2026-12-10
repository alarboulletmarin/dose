// Les tests partent d'une session déjà lancée : l'écran de lancement (2,5 s) a ses propres tests (formats.spec.ts).
import { test as base } from '@playwright/test';

export * from '@playwright/test';

export const test = base.extend<{ skipLaunch: boolean; skipTour: boolean }>({
  skipLaunch: [true, { option: true }],
  skipTour: [true, { option: true }],
  page: async ({ page, skipLaunch, skipTour }, provide) => {
    if (skipTour) await page.addInitScript(() => {
      const request = indexedDB.open('keyval-store');
      request.onupgradeneeded = () => request.result.createObjectStore('keyval');
      request.onsuccess = () => {
        const db = request.result;
        const tx = db.transaction('keyval', 'readwrite');
        const store = tx.objectStore('keyval');
        const settings = store.get('dose:v1:settings');
        settings.onsuccess = () => store.put({ ...settings.result, tourDone: true }, 'dose:v1:settings');
        tx.oncomplete = () => db.close();
      };
    });
    if (skipLaunch) await page.addInitScript(() => sessionStorage.setItem('dose-launched', '1'));
    await provide(page);
  },
});
