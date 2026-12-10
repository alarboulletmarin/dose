import { expect, test, type Page } from './test';

const at = (h: number, m = 0) => new Date(2026, 11, 4, h, m);
test.use({ viewport: { width: 390, height: 844 }, locale: 'fr-FR', hasTouch: true });

const live = (page: Page) => page.locator('.toast:not(.toast--leaving)');
const shortcut = (page: Page, name: string) => page.getByRole('button', { name: new RegExp(`^Ajouter ${name}`) });
const rows = (page: Page) => page.locator('.recent__row');

async function open(page: Page) {
  await page.clock.install({ time: at(9) });
  await page.goto('/');
}

test('dix touchers sur le même raccourci : un seul toast ×10, dont Annuler retire 10 prises', async ({ page }) => {
  await open(page);
  for (let i = 0; i < 10; i++) await shortcut(page, 'Espresso').click();
  await expect(page.locator('.recent__count')).toHaveText('10');
  await expect(live(page)).toHaveCount(1);
  await expect(live(page).locator('.toast__text')).toHaveText('Espresso ajouté · ×10');
  await live(page).getByRole('button', { name: 'Annuler' }).click();
  await expect(page.getByText(/Aucune prise ce jour/)).toBeVisible();
});

test('trois ajouts : pile de 3, rangs, dépliage, Annuler du 2e, glisser pour fermer', async ({ page }) => {
  await open(page);
  await shortcut(page, 'Espresso').click();
  await shortcut(page, 'Double \\+130 mg').click();
  await shortcut(page, 'Thé').click();
  await expect(live(page)).toHaveCount(3);
  await expect(rows(page)).toHaveCount(3);

  // pile repliée : rangs 1 et 2 réduits, contenu de derrière masqué et hors tabulation
  await page.waitForTimeout(500);
  const front = live(page).nth(2);
  const second = live(page).nth(1);
  expect(await second.evaluate((el) => getComputedStyle(el).transform)).toBe('matrix(0.95, 0, 0, 0.95, 0, -14)');
  expect(await live(page).nth(0).evaluate((el) => getComputedStyle(el).transform)).toBe('matrix(0.9, 0, 0, 0.9, 0, -28)');
  await expect(second.locator('.toast__inner')).toHaveAttribute('inert', '');
  await expect(front.locator('.toast__inner')).not.toHaveAttribute('inert', '');

  // un toucher déplie : 8 px d'écart, même hauteur, tous cliquables
  const box = (await front.boundingBox())!;
  await page.touchscreen.tap(box.x + 60, box.y + box.height / 2);
  await page.waitForTimeout(500);
  const b = await Promise.all([0, 1, 2].map((i) => live(page).nth(i).boundingBox()));
  expect(b[1]!.y - (b[2]!.y - b[2]!.height - 8)).toBeCloseTo(0, 0);
  expect(b[0]!.y + b[0]!.height + 8).toBeCloseTo(b[1]!.y, 0);
  await expect(second.locator('.toast__inner')).not.toHaveAttribute('inert', '');

  // Annuler du 2e : n'annule que sa prise
  await second.getByRole('button', { name: 'Annuler' }).click();
  await expect(rows(page)).toHaveCount(2);
  await expect(page.locator('.recent__row', { hasText: 'Double espresso' })).toHaveCount(0);
  await expect(live(page)).toHaveCount(2);

  // glisser vers le bas ferme le toast de devant
  const f = (await live(page).nth(1).boundingBox())!;
  await page.mouse.move(f.x + 60, f.y + f.height / 2);
  await page.mouse.down();
  await page.mouse.move(f.x + 60, f.y + f.height / 2 + 30, { steps: 4 });
  await page.mouse.move(f.x + 60, f.y + f.height / 2 + 70, { steps: 4 });
  await page.mouse.up();
  await expect(live(page)).toHaveCount(1);
  await expect(rows(page)).toHaveCount(2); // fermer n'annule rien
});

test('un glissement trop court ou vers le haut ne ferme pas le toast', async ({ page }) => {
  await open(page);
  await shortcut(page, 'Espresso').click();
  const f = (await live(page).first().boundingBox())!;
  for (const dy of [20, -80]) {
    await page.mouse.move(f.x + 60, f.y + f.height / 2);
    await page.mouse.down();
    await page.mouse.move(f.x + 60, f.y + f.height / 2 + dy, { steps: 6 });
    await page.waitForTimeout(300);
    await page.mouse.up();
    await page.waitForTimeout(500);
    await expect(live(page)).toHaveCount(1);
  }
});

test('le minuteur s’arrête sous une feuille et repart à sa fermeture', async ({ page }) => {
  await open(page);
  await shortcut(page, 'Espresso').click();
  await page.clock.runFor(3000);
  await page.getByRole('button', { name: 'Réglages' }).click();
  await expect(page.locator('.toast--on')).toHaveCount(0);
  await page.clock.runFor(30_000);
  await page.keyboard.press('Escape');
  await expect(page.locator('.toast--on')).toHaveCount(1);
  await page.clock.runFor(1500);
  await expect(live(page)).toHaveCount(1);
  await page.clock.runFor(1000);
  await expect(live(page)).toHaveCount(0);
});

test('le minuteur s’arrête quand la pile est dépliée (survol souris)', async ({ page }) => {
  await open(page);
  await shortcut(page, 'Espresso').click();
  await shortcut(page, 'Thé').click();
  await page.clock.runFor(1000);
  const box = (await live(page).nth(1).boundingBox())!;
  await page.mouse.move(box.x + 60, box.y + box.height / 2);
  await page.clock.runFor(20_000);
  await expect(live(page)).toHaveCount(2);
  await page.mouse.move(200, 300);
  await page.clock.runFor(4500);
  await expect(live(page)).toHaveCount(0);
});

test('mouvement réduit : plus de déplacement, seul le fondu', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await open(page);
  await shortcut(page, 'Espresso').click();
  const el = live(page).first();
  expect(await el.evaluate((e) => getComputedStyle(e).transitionProperty)).toBe('opacity');
});

test('région nommée et toasts en status', async ({ page }) => {
  await open(page);
  await shortcut(page, 'Espresso').click();
  await expect(page.getByRole('region', { name: 'Notifications' })).toBeVisible();
  await expect(page.getByRole('region', { name: 'Notifications' }).getByRole('status')).toHaveCount(1);
});

test('Annuler pressé puis relâché hors de la pile : les toasts expirent quand même', async ({ page }) => {
  await open(page);
  await shortcut(page, 'Espresso').click();
  const button = live(page).getByRole('button', { name: 'Annuler' });
  const box = (await button.boundingBox())!;
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width / 2, 40);
  await page.mouse.up();
  await page.clock.runFor(6000);
  await expect(live(page)).toHaveCount(0);
  await expect(rows(page)).toHaveCount(1);
});

test('au clavier, le focus déplie la pile et chaque Annuler reste atteignable', async ({ page }) => {
  await open(page);
  await shortcut(page, 'Espresso').click();
  await shortcut(page, 'Double \\+130 mg').click();
  await expect(live(page)).toHaveCount(2);
  for (let i = 0; i < 40 && !(await page.evaluate(() => !!document.activeElement?.closest('.toaster'))); i++) await page.keyboard.press('Tab');
  await expect(page.locator('.toaster--open')).toHaveCount(1);
  const back = live(page).filter({ hasText: 'Espresso ajouté' }).filter({ hasNotText: 'Double' }).getByRole('button', { name: 'Annuler' });
  // le plus ancien est au-dessus dans la pile dépliée, donc avant dans l'ordre de tabulation
  for (let i = 0; i < 4 && !(await back.evaluate((el) => el === document.activeElement)); i++) await page.keyboard.press('Shift+Tab');
  await expect(back).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(rows(page)).toHaveCount(1);
  await expect(rows(page).first()).toContainText('Double espresso');
});
