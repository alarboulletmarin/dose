import { expect, test, type Page } from './test';

test.use({ viewport: { width: 390, height: 844 } });

const shortcut = (page: Page) => page.getByRole('button', { name: /^Ajouter Espresso/ });
const layer = (page: Page) => page.locator('[data-fly-layer] path');
// la courbe d'une prise « maintenant » est dans la projection ; on lit les deux calques
const grain = (page: Page) => page.locator('.dither-chart__past, .dither-chart__future').evaluateAll((els) => els.map((e) => e.getAttribute('d')).join('|'));

/** Espionne le calque : nombre d'images non vides et plus grand nombre de pixels vus d'un coup. */
async function spy(page: Page) {
  await page.goto('/');
  await expect(shortcut(page)).toBeVisible();
  await page.evaluate(() => {
    const w = window as unknown as { __fly: { frames: number; max: number } };
    w.__fly = { frames: 0, max: 0 };
    const path = document.querySelector('[data-fly-layer] path')!;
    new MutationObserver(() => {
      const d = path.getAttribute('d') ?? '';
      if (!d) return;
      w.__fly.frames++;
      w.__fly.max = Math.max(w.__fly.max, d.split('M').length - 1);
    }).observe(path, { attributes: true, attributeFilter: ['d'] });
  });
}
const seen = (page: Page) => page.evaluate(() => (window as unknown as { __fly: { frames: number; max: number } }).__fly);

test('un clic : le calque se remplit de pixels, le pictogramme disparaît, puis tout se vide et la courbe se fige', async ({ page }) => {
  await spy(page);
  const icon = shortcut(page).locator('.pictogram');
  await shortcut(page).click();
  await expect.poll(async () => (await layer(page).getAttribute('d'))?.length ?? 0, { timeout: 400 }).toBeGreaterThan(20);
  await expect(icon).toHaveCSS('opacity', '0', { timeout: 400 });
  expect(await page.locator('[data-fly-layer]').evaluate((el) => getComputedStyle(el).pointerEvents)).toBe('none');
  await expect(layer(page)).toHaveAttribute('d', '', { timeout: 1500 });
  expect((await seen(page)).max).toBeGreaterThan(10);
  await expect(icon).toHaveCSS('opacity', '1');
  // frisson terminé : plus aucune image ne change
  await page.waitForTimeout(1000);
  const a = await grain(page);
  await page.waitForTimeout(400);
  expect(await grain(page)).toBe(a);
  expect(await layer(page).getAttribute('d')).toBe('');
});

test('trois clics enchaînés : chaque vol interrompt le précédent, rien ne reste', async ({ page }) => {
  await spy(page);
  for (let i = 0; i < 3; i++) {
    await shortcut(page).click();
    await page.waitForTimeout(60);
  }
  await expect(layer(page)).toHaveAttribute('d', '', { timeout: 2000 });
  await page.waitForTimeout(500);
  expect(await layer(page).getAttribute('d')).toBe('');
  await expect(page.locator('.recent__count')).toHaveText('3');
});

test('le grain frissonne après l’arrivée, puis se fige', async ({ page }) => {
  await page.goto('/');
  const before = await grain(page);
  await shortcut(page).click();
  // la courbe ne bouge qu'à 150 ms du toucher (DESIGN §8.2) : on échantillonne ensuite
  await page.waitForTimeout(200);
  const seen = new Set<string>();
  for (let i = 0; i < 8; i++) {
    seen.add(await grain(page));
    await page.waitForTimeout(60);
  }
  expect(seen.size).toBeGreaterThan(3);
  expect(seen.has(before)).toBe(false);
});

test('au clavier : aucun vol, le pictogramme reste', async ({ page }) => {
  await spy(page);
  await shortcut(page).focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('.recent__count')).toHaveText('1');
  await page.waitForTimeout(1000);
  expect((await seen(page)).frames).toBe(0);
  await expect(shortcut(page).locator('.pictogram')).toHaveCSS('opacity', '1');
});

test('mouvement réduit : ni vol ni frisson', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await spy(page);
  await shortcut(page).click();
  await expect(page.locator('.recent__count')).toHaveText('1');
  const d = await grain(page);
  await page.waitForTimeout(500);
  expect((await seen(page)).frames).toBe(0);
  expect(await grain(page)).toBe(d);
  await expect(shortcut(page).locator('.pictogram')).toHaveCSS('opacity', '1');
});

test('depuis la feuille Ajouter : aucun vol', async ({ page }) => {
  await spy(page);
  await page.getByRole('button', { name: /^Ajouter une autre boisson/ }).click();
  const dialog = page.getByRole('dialog');
  await dialog.getByRole('button', { name: /Double/ }).click();
  await dialog.getByRole('button', { name: /^Ajouter Double/ }).click();
  await expect(page.locator('.recent__count')).toHaveText('1');
  await page.waitForTimeout(1000);
  expect((await seen(page)).frames).toBe(0);
});

test('Annuler pendant le vol : les pixels disparaissent aussitôt', async ({ page }) => {
  await spy(page);
  await shortcut(page).click();
  await expect.poll(async () => (await layer(page).getAttribute('d'))?.length ?? 0, { timeout: 400 }).toBeGreaterThan(20);
  // clic direct : le vol dure ≈ 400 ms, l'attente d'actionnabilité de Playwright est trop lente
  const after = await page.evaluate(async () => {
    (document.querySelector('.toast__action') as HTMLButtonElement | null)?.click();
    await new Promise((r) => setTimeout(r, 80));
    return document.querySelector('[data-fly-layer] path')!.getAttribute('d');
  });
  expect(after).toBe('');
});
