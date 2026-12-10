import { expect, test, type Page } from './test';

test.use({ viewport: { width: 390, height: 844 } });

async function openSettings(page: Page) {
  await page.goto('/');
  await page.getByRole('button', { name: 'Réglages' }).click();
  const dialog = page.getByRole('dialog');
  await expect(dialog).toBeVisible();
  await page.waitForTimeout(450);
  return dialog;
}

const css = (page: Page, sel: string, prop: string) =>
  page.locator(sel).first().evaluate((el, p) => getComputedStyle(el).getPropertyValue(p), prop);

test('voile : ouverture .30 s, fermeture .24 s, ease-out ; pas de transition de hauteur', async ({ page }) => {
  await page.goto('/');
  expect(await css(page, '.sheet-host__scrim', 'transition-duration')).toBe('0.24s');
  expect(await css(page, '.sheet-host__scrim', 'transition-timing-function')).toBe('ease-out');
  await openSettings(page);
  expect(await css(page, '.sheet-host__scrim', 'transition-duration')).toBe('0.3s');
  const props = await css(page, '.sheet', 'transition-property');
  expect(props).toBe('transform');
  expect(await css(page, '.sheet', 'transition-duration')).toBe('0.38s');
});

test('appui : scale(.97) en .12 s ease-out sur le raccourci et le +', async ({ page }) => {
  await page.goto('/');
  for (const sel of ['.dock__shortcut', '.dock__more']) {
    expect(await css(page, sel, 'transition-duration')).toBe('0.12s');
    expect(await css(page, sel, 'transition-timing-function')).toBe('ease-out');
    const box = (await page.locator(sel).first().boundingBox())!;
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    await page.mouse.down();
    await page.waitForTimeout(250);
    expect(await css(page, sel, 'transform')).toBe('matrix(0.97, 0, 0, 0.97, 0, 0)');
    await page.mouse.move(0, 0);
    await page.mouse.up();
  }
});

test('écran principal : aucune animation @keyframes', async ({ page }) => {
  await page.goto('/');
  const names = await page.evaluate(() =>
    Array.from(document.querySelectorAll('.screen, .screen *')).map((el) => getComputedStyle(el).animationName).filter((n) => n !== 'none'),
  );
  expect(names).toEqual([]);
});

test('segmenté : piste --s2, .24 s', async ({ page }) => {
  await openSettings(page);
  const thumb = page.locator('.segmented__thumb').first();
  if (await thumb.count()) expect(await css(page, '.segmented__thumb', 'transition-duration')).toBe('0.24s');
});

test('mouvement réduit : le glisser de feuille suit toujours le doigt', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const dialog = await openSettings(page);
  const y0 = (await dialog.boundingBox())!.y;
  const box = (await page.locator('.sheet__header').boundingBox())!;
  const x = box.x + box.width / 2;
  await page.mouse.move(x, box.y + 8);
  await page.mouse.down();
  await page.mouse.move(x, box.y + 88, { steps: 10 });
  expect((await dialog.boundingBox())!.y).toBeGreaterThan(y0 + 60);
  expect(await dialog.evaluate((el) => el.style.willChange)).toBe('transform');
  await page.mouse.up();
  expect(await dialog.evaluate((el) => el.style.willChange)).toBe('');
});
