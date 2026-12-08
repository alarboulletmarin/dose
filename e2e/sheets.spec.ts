import { expect, test, type Page } from './test';

// mobile par défaut : en desktop (≥ 1024 px) le glissement est désactivé (SPEC §8.2)
test.use({ viewport: { width: 390, height: 844 } });

// SPEC §8 : la pile de feuilles. Le contenu des feuilles arrive en M4–M6 ; ici, le contenant.
async function openSettings(page: Page) {
  await page.goto('/');
  await page.getByRole('button', { name: 'Réglages' }).click();
  const dialog = page.getByRole('dialog');
  await expect(dialog).toBeVisible();
  await page.waitForTimeout(450); // fin de l'ouverture (.38 s)
  return dialog;
}

test('accessibilité : dialog modal, titre relié, fond inerte', async ({ page }) => {
  const dialog = await openSettings(page);
  await expect(dialog).toHaveAttribute('aria-modal', 'true');
  await expect(dialog).toHaveAccessibleName('Réglages');
  await expect(page.locator('#root')).toHaveAttribute('aria-hidden', 'true');
  await expect(dialog).toBeFocused();
});

test('la croix ferme et rend le focus', async ({ page }) => {
  const dialog = await openSettings(page);
  await dialog.getByRole('button', { name: 'Fermer' }).click();
  await expect(dialog).toBeHidden();
  await expect(page.getByRole('button', { name: 'Réglages' })).toBeFocused();
  await expect(page.locator('#root')).not.toHaveAttribute('inert', '');
});

test('le voile ferme', async ({ page }) => {
  const dialog = await openSettings(page);
  await page.mouse.click(10, 10);
  await expect(dialog).toBeHidden();
});

test('Tab reste piégé dans la feuille', async ({ page }) => {
  const dialog = await openSettings(page);
  for (let i = 0; i < 6; i++) {
    await page.keyboard.press(i % 2 ? 'Shift+Tab' : 'Tab');
    expect(await dialog.evaluate((el) => el.contains(document.activeElement))).toBe(true);
  }
});

async function dragHeader(page: Page, dy: number, steps = 10) {
  const box = (await page.locator('.sheet__header').boundingBox())!;
  const x = box.x + box.width / 2;
  const y = box.y + 8;
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x, y + dy, { steps });
  await page.mouse.up();
}

test('glisser au-delà de 25 % ferme', async ({ page }) => {
  const dialog = await openSettings(page);
  const h = (await dialog.boundingBox())!.height;
  await dragHeader(page, h * 0.3, 30);
  await expect(dialog).toBeHidden();
});

test('glisser de moins de 25 %, lentement, ramène la feuille', async ({ page }) => {
  const dialog = await openSettings(page);
  const before = (await dialog.boundingBox())!.y;
  await dragHeader(page, 60, 40);
  await page.waitForTimeout(450);
  await expect(dialog).toBeVisible();
  expect(Math.abs((await dialog.boundingBox())!.y - before)).toBeLessThan(1);
});

test('un geste de 5 px n’est pas un glissement : la croix reste cliquable', async ({ page }) => {
  const dialog = await openSettings(page);
  const close = (await dialog.getByRole('button', { name: 'Fermer' }).boundingBox())!;
  const x = close.x + close.width / 2;
  const y = close.y + close.height / 2;
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x, y + 5);
  await page.mouse.up();
  await expect(dialog).toBeHidden();
});

for (const [w, h] of [[320, 568], [390, 844]] as const) {
  test(`hauteur plafonnée à 100dvh − 44 px en ${w} × ${h}`, async ({ page }) => {
    await page.setViewportSize({ width: w, height: h });
    const dialog = await openSettings(page);
    const box = (await dialog.boundingBox())!;
    expect(box.y).toBeGreaterThanOrEqual(44 - 0.5);
    expect(box.y + box.height).toBeLessThanOrEqual(h + 0.5);
    expect(box.x).toBeGreaterThanOrEqual(0);
    expect(box.x + box.width).toBeLessThanOrEqual(w + 0.5);
  });
}

test('tablette : feuille de 640 px centrée', async ({ page }) => {
  await page.setViewportSize({ width: 820, height: 1180 });
  const dialog = await openSettings(page);
  const box = (await dialog.boundingBox())!;
  expect(box.width).toBe(640);
  expect(Math.abs(box.x - (820 - 640) / 2)).toBeLessThan(1);
});

test('desktop : boîte de dialogue sans poignée, le glissement ne ferme pas', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  const dialog = await openSettings(page);
  await expect(page.locator('.sheet__grabber')).toHaveCount(0);
  await dragHeader(page, 400, 20);
  await expect(dialog).toBeVisible();
});

test('le toast est caché tant qu’une feuille est ouverte', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: /^Ajouter Espresso/ }).click();
  await expect(page.locator('.toast--on')).toBeVisible();
  await page.getByRole('button', { name: 'Réglages' }).click();
  await expect(page.locator('.toast--on')).toHaveCount(0);
});
