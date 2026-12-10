import { chromium, expect, test } from './test';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

// IndexedDB fait foi pour les réglages ; localStorage n'en est que le miroir pour le premier rendu
async function storeSettings(page: import('@playwright/test').Page, patch: Record<string, unknown>) {
  await page.goto('/');
  await page.evaluate(async (p) => {
    const db: IDBDatabase = await new Promise((ok, ko) => {
      const r = indexedDB.open('keyval-store');
      r.onupgradeneeded = () => r.result.createObjectStore('keyval');
      r.onsuccess = () => ok(r.result);
      r.onerror = () => ko(r.error);
    });
    const tx = db.transaction('keyval', 'readwrite');
    tx.objectStore('keyval').put({ tourDone: true, halfLifeH: 5, bedtime: '23:00', theme: 'auto', lang: 'auto', shortcuts: ['esp', 'dbl', 'noi'], ...p }, 'dose:v1:settings');
    await new Promise((ok) => (tx.oncomplete = ok));
  }, patch);
}

// Recette M0 : l'app s'installe, marche hors ligne, suit le thème et la langue.

// profil persistant : un contexte Playwright ordinaire est privé, et Chrome n'y installe rien
test('installable : manifeste en PNG et aucune erreur d’installabilité', async ({ baseURL }) => {
  const context = await chromium.launchPersistentContext(mkdtempSync(join(tmpdir(), 'dose-')), { channel: 'chrome', baseURL });
  const page = context.pages()[0] ?? (await context.newPage());
  await page.goto('/');
  await page.evaluate(() => navigator.serviceWorker.ready);
  const manifest = await (await page.request.get('/manifest.webmanifest')).json();
  expect(manifest.name).toBe('dose');
  expect(manifest.icons.map((i: { src: string }) => i.src)).toEqual(['icon-192.png', 'icon-512.png', 'icon-maskable-512.png']);
  for (const i of manifest.icons) expect((await page.request.get('/' + i.src)).headers()['content-type']).toBe('image/png');
  const cdp = await page.context().newCDPSession(page);
  const { installabilityErrors } = await cdp.send('Page.getInstallabilityErrors');
  expect(installabilityErrors).toEqual([]);
  await context.close();
});

test('hors ligne après la première visite', async ({ page, context }) => {
  await page.goto('/');
  await page.evaluate(() => navigator.serviceWorker.ready);
  await page.reload();
  await expect.poll(() => page.evaluate(() => !!navigator.serviceWorker.controller)).toBe(true);
  await context.setOffline(true);
  await page.reload();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Aujourd’hui');
  const font = await page.evaluate(async () => (await document.fonts.ready, document.fonts.check('16px "Instrument Sans"')));
  expect(font).toBe(true);
});

test.describe('thème', () => {
  for (const [scheme, stored, bg, meta] of [
    ['dark', null, 'rgb(17, 17, 15)', '#11110F'],
    ['light', null, 'rgb(245, 239, 223)', '#F5EFDF'],
    ['dark', 'light', 'rgb(245, 239, 223)', '#F5EFDF'],
    ['light', 'dark', 'rgb(17, 17, 15)', '#11110F'],
    ['dark', 'nimporte', 'rgb(17, 17, 15)', '#11110F'],
  ] as const) {
    test(`système ${scheme}, réglage ${stored ?? 'absent'}`, async ({ page }) => {
      await page.emulateMedia({ colorScheme: scheme });
      if (stored) await storeSettings(page, { theme: stored });
      await page.goto('/');
      await expect(page.locator('body')).toHaveCSS('background-color', bg);
      await expect(page.locator('meta[name="theme-color"]')).toHaveAttribute('content', meta);
    });
  }
});

test('un thème choisi résiste au changement du système', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light' });
  await storeSettings(page, { theme: 'light' });
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  await page.emulateMedia({ colorScheme: 'dark' });
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  await expect(page.locator('body')).toHaveCSS('background-color', 'rgb(245, 239, 223)');
  await expect(page.locator('meta[name="theme-color"]')).toHaveAttribute('content', '#F5EFDF');
});

test('Auto suit le changement du système', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light' });
  await page.goto('/');
  await page.emulateMedia({ colorScheme: 'dark' });
  await expect(page.locator('body')).toHaveCSS('background-color', 'rgb(17, 17, 15)');
  await expect(page.locator('meta[name="theme-color"]')).toHaveAttribute('content', '#11110F');
});

test.describe('langue', () => {
  for (const [locale, stored, lang, title] of [
    ['fr-FR', null, 'fr', 'Aujourd’hui'],
    ['en-US', null, 'en', 'Today'],
    ['de-DE', null, 'en', 'Today'],
    ['en-US', 'fr', 'fr', 'Aujourd’hui'],
  ] as const) {
    test(`navigateur ${locale}, réglage ${stored ?? 'absent'}`, async ({ browser }) => {
      const context = await browser.newContext({ locale });
      const page = await context.newPage();
      // le réglage vit dans IndexedDB ; localStorage n'en est que la copie lue avant le premier rendu
      if (stored) {
        await page.addInitScript((v) => localStorage.setItem('dose-language', v), stored);
        await storeSettings(page, { lang: stored });
      }
      await page.goto('/');
      await expect(page.getByRole('heading', { level: 1 })).toHaveText(title);
      await expect(page.locator('html')).toHaveAttribute('lang', lang);
      await context.close();
    });
  }
});

test('zéro scroll en 320 × 568', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 });
  await page.goto('/');
  const { sh, ch } = await page.evaluate(() => ({ sh: document.documentElement.scrollHeight, ch: document.documentElement.clientHeight }));
  expect(sh).toBeLessThanOrEqual(ch);
});
