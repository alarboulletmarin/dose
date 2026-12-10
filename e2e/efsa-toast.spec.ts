import { expect, test, type Page } from './test';

// SPEC §9 : mention neutre après un ajout rapide qui passe un repère EFSA.
const SHOTS = process.env.SHOTS_DIR;
test.use({ viewport: { width: 390, height: 844 }, locale: 'fr-FR', hasTouch: true });

const add = (page: Page, drink: string) => page.getByRole('button', { name: new RegExp(`^Ajouter ${drink}`) }).click();
const note = (page: Page) => page.locator('.toast__note');

test.beforeEach(async ({ page }) => {
  await page.clock.install({ time: new Date(2026, 11, 4, 14, 20) });
  await page.goto('/');
  await expect(page.locator('.screen')).toBeVisible();
});

test('7 espressos : la mention du jour apparaît à la 7e, pas avant', async ({ page }) => {
  for (let i = 0; i < 6; i++) await add(page, 'Espresso'); // 360 mg
  await expect(page.locator('.toast__text')).toContainText('×6');
  await expect(note(page)).toHaveCount(0);
  await add(page, 'Espresso'); // 420 mg
  await expect(page.locator('.toast__text')).toContainText('×7');
  await expect(note(page)).toHaveCount(1);
  await expect(note(page)).toHaveText('Au-delà du repère EFSA de 400 mg par jour. C’est un repère, pas un objectif.');
  // neutre : même couleur que le texte du toast, jamais de rouge
  expect(await note(page).evaluate((n) => getComputedStyle(n).color === getComputedStyle(n.closest('.toast')!).color)).toBe(true);
  await page.clock.runFor(500);
  if (SHOTS) await page.screenshot({ path: `${SHOTS}/efsa-toast.png` });
  // la pile garde une hauteur commune
  const h = await page.locator('.toast').evaluateAll((els) => els.map((e) => e.getBoundingClientRect().height));
  expect(new Set(h.map(Math.round)).size).toBe(1);
});

test('400 mg pile : rien ; un de plus : la mention', async ({ page }) => {
  for (let i = 0; i < 5; i++) await add(page, 'Espresso'); // 300
  await add(page, 'Thé noir'); // 350
  await add(page, 'Thé noir'); // 400 pile
  await expect(note(page)).toHaveCount(0);
  await add(page, 'Espresso'); // 460
  await expect(note(page)).toHaveCount(1);
});

test('la mention disparaît avec le toast et revient à la prise suivante', async ({ page }) => {
  for (let i = 0; i < 7; i++) await add(page, 'Espresso');
  await expect(note(page)).toHaveCount(1);
  await page.clock.runFor(6000);
  await expect(page.locator('.toast')).toHaveCount(0);
  await add(page, 'Espresso');
  await expect(note(page)).toHaveCount(1);
});
