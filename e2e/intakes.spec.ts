import { expect, test, type Page } from './test';

const SHOTS = process.env.SHOTS_DIR;
const at = (h: number, m = 0) => new Date(2026, 11, 4, h, m);
test.use({ viewport: { width: 390, height: 844 }, locale: 'fr-FR', hasTouch: true });
const marks = (page: Page) => page.locator('[data-mark]');
const dialog = (page: Page) => page.getByRole('dialog');
const caption = (page: Page) => page.locator('.chart-card__caption-text');
const undo = (page: Page) => page.locator('.toast--on').getByRole('button', { name: 'Annuler' });

async function open(page: Page) {
  await page.clock.install({ time: at(8) });
  await page.goto('/');
  await page.getByRole('button', { name: /^Ajouter Espresso/ }).click();
  await page.clock.setSystemTime(at(10, 30));
  await page.getByRole('button', { name: /^Ajouter Double espresso/ }).click();
  await page.clock.setSystemTime(at(14, 20));
  await page.clock.runFor(31_000);
}
async function explore(page: Page, hour: number) {
  const r = (await page.locator('[data-drop-chart]').boundingBox())!;
  await page.mouse.click(r.x + (hour - 6) / 20 * r.width, r.y + r.height / 2);
}
async function fits(page: Page) {
  expect(await page.locator('.screen').evaluate((s) => s.scrollHeight <= s.clientHeight)).toBe(true);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
}
async function shot(page: Page, name: string) {
  await page.clock.runFor(1000);
  await page.waitForTimeout(450);
  if (SHOTS) await page.screenshot({ path: `${SHOTS}/${name}.png` });
}

test('sélection au toucher, retoucher et toucher ailleurs désélectionnent sans explorer', async ({ page }) => {
  await open(page);
  // les noms accessibles différencient toutes les prises
  const espresso = page.getByRole('button', { name: /^Espresso à 8h00/ });
  await espresso.tap();
  await expect(espresso).toHaveAttribute('aria-pressed', 'true');
  await expect(caption(page)).toContainText('Espresso · 8h00 · ≈');
  await expect(page.getByRole('button', { name: 'Modifier Espresso de 8h00' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Supprimer Espresso de 8h00' })).toBeVisible();
  await page.clock.runFor(400);
  await espresso.tap();
  await expect(espresso).toHaveAttribute('aria-pressed', 'false');
  await page.clock.runFor(400);
  await espresso.tap();
  await explore(page, 18);
  await expect(espresso).toHaveAttribute('aria-pressed', 'false');
  await expect(page.locator('.explore__bubble')).toHaveCount(0);
  await explore(page, 18);
  await expect(page.locator('.explore__bubble')).toHaveText('18h00');
  await page.clock.runFor(400);
  await espresso.tap();
  await page.getByRole('button', { name: 'Fermer', exact: true }).click();
  await expect(espresso).toHaveAttribute('aria-pressed', 'false');
  await fits(page);
});

test('glisser +1 h modifie la courbe, seuil 6 px et butée maintenant', async ({ page }) => {
  await open(page);
  const mark = page.getByRole('button', { name: /^Espresso à 8h00/ });
  const box = (await mark.boundingBox())!;
  const rect = (await page.locator('[data-drop-chart]').boundingBox())!;
  const before = await page.locator('.dither-chart__past').getAttribute('d');
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width / 2 + 3, box.y + box.height / 2);
  await expect(caption(page)).toContainText('8h00');
  await page.mouse.move(box.x + box.width / 2 + rect.width / 20, box.y + box.height / 2, { steps: 8 });
  await page.mouse.up();
  await expect(caption(page)).toContainText('9h00');
  await page.clock.runFor(1000);
  expect(await page.locator('.dither-chart__past').getAttribute('d')).not.toBe(before);
  const moved = page.getByRole('button', { name: /^Espresso à 9h00/ });
  const b = (await moved.boundingBox())!;
  await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2);
  await page.mouse.down();
  await page.mouse.move(rect.x + rect.width, b.y + b.height / 2, { steps: 10 });
  await page.mouse.up();
  await expect(caption(page)).toContainText('14h15');
  await fits(page);
});

test('clavier : flèches, Échap, Entrée, Suppr et Annuler conservent la prise', async ({ page }) => {
  await open(page);
  let mark = page.getByRole('button', { name: /^Espresso à 8h00/ });
  await mark.focus();
  await page.keyboard.press('ArrowRight');
  await expect(caption(page)).toContainText('8h15');
  await page.keyboard.press('ArrowLeft');
  await expect(caption(page)).toContainText('8h00');
  await expect(page.locator('.chart-card__mark-keys')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(mark).toHaveAttribute('aria-pressed', 'false');
  await page.keyboard.press('Enter');
  await expect(dialog(page)).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(dialog(page)).toBeHidden();
  mark = page.getByRole('button', { name: /^Espresso à 8h00/ });
  await mark.focus();
  await page.keyboard.press('Delete');
  await expect(marks(page)).toHaveCount(1);
  await expect(page.locator('.toast--on')).toContainText('Espresso supprimé');
  await page.clock.runFor(5900);
  await undo(page).focus();
  await page.keyboard.press('Enter');
  await expect(mark).toBeVisible();
  await mark.focus();
  await page.keyboard.press('Backspace');
  await page.clock.runFor(6100);
  await expect(page.locator('.toast--on')).toHaveCount(0);
});

test('double toucher, quantité bornée, heure, suppression puis Annuler à l’identique', async ({ page }) => {
  await open(page);
  await page.getByRole('button', { name: /^Espresso à 8h00/ }).dblclick();
  await expect(dialog(page)).toBeVisible();
  const amount = dialog(page).getByRole('spinbutton', { name: /Quantité/ });
  await amount.fill('1001');
  await expect(amount).toHaveValue('1000');
  await amount.fill('-5');
  await expect(amount).toHaveValue('0');
  await amount.fill('75');
  await dialog(page).getByRole('button', { name: '15 minutes plus tard' }).click();
  await expect(dialog(page).locator('.edit__stepper')).toContainText('8h15');
  await dialog(page).getByRole('button', { name: 'Terminé', exact: true }).click();
  await expect(dialog(page)).toBeHidden();
  await page.getByRole('button', { name: /^Modifier : Espresso,/ }).click();
  await expect(amount).toHaveValue('75');
  await dialog(page).getByRole('button', { name: 'Supprimer la prise' }).click();
  await expect(dialog(page)).toBeHidden();
  await expect(marks(page)).toHaveCount(1);
  await undo(page).click();
  await expect(page.getByRole('button', { name: /^Espresso à 8h15/ })).toBeVisible();
  await expect(page.getByRole('button', { name: /^Modifier : Espresso,/ })).toContainText('75 mg');
});

test('Journal, retour depuis Modifier, sélection multiple et Annuler, au clavier', async ({ page }) => {
  await open(page);
  await page.locator('.recent__all').focus();
  await page.keyboard.press('Enter');
  await expect(dialog(page)).toBeVisible();
  const row = dialog(page).locator('.journal__row').first();
  await expect(row).toContainText('10h30');
  await row.focus();
  await page.keyboard.press('Enter');
  await expect(dialog(page).getByRole('spinbutton')).toBeVisible();
  await expect(dialog(page).getByRole('button', { name: /Journal/ })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(dialog(page).locator('.journal__row')).toHaveCount(2);
  await dialog(page).getByRole('button', { name: 'Sélectionner', exact: true }).focus();
  await page.keyboard.press('Enter');
  const checks = dialog(page).getByRole('checkbox');
  await checks.first().focus();
  await page.keyboard.press('Space');
  await expect(checks.first()).toBeChecked();
  await dialog(page).getByRole('button', { name: 'Tout sélectionner', exact: true }).focus();
  await page.keyboard.press('Enter');
  await expect(checks.nth(1)).toBeChecked();
  await dialog(page).getByRole('button', { name: 'Tout désélectionner', exact: true }).click();
  await expect(checks.first()).not.toBeChecked();
  await dialog(page).getByRole('button', { name: 'Tout sélectionner', exact: true }).click();
  await dialog(page).getByRole('button', { name: 'Supprimer (2)', exact: true }).focus();
  await page.keyboard.press('Enter');
  await expect(dialog(page)).toBeHidden();
  await expect(marks(page)).toHaveCount(0);
  await expect(page.locator('.toast--on')).toContainText('2 prises supprimées');
  await undo(page).focus();
  await page.keyboard.press('Enter');
  await expect(marks(page)).toHaveCount(2);
  await expect(page.locator('.recent__row').first()).toContainText('10h30');
  await fits(page);
});

test('prises superposées accessibles au clavier, quantité zéro et présent borné', async ({ page }) => {
  await page.clock.install({ time: at(14, 20) });
  await page.goto('/');
  const shortcut = page.getByRole('button', { name: /^Ajouter Espresso/ });
  await shortcut.click();
  await shortcut.click();
  await expect(marks(page)).toHaveCount(2);
  const ids = await marks(page).evaluateAll((buttons) => buttons.map((b) => b.getAttribute('data-mark')!));
  for (const id of ids) {
    await page.locator(`[data-mark="${id}"]`).focus();
    await page.keyboard.press('ArrowRight');
    await expect(caption(page)).toContainText('14h15');
  }
  await page.keyboard.press('Enter');
  await expect(dialog(page).getByRole('button', { name: '15 minutes plus tard' })).toBeDisabled();
  await dialog(page).getByRole('spinbutton').fill('0');
  await page.keyboard.press('Escape');
  // la prise modifiée est la dernière parcourue
  await page.locator(`[data-mark="${ids.at(-1)}"]`).focus();
  await page.keyboard.press('ArrowLeft');
  await expect(caption(page)).toContainText('éliminé au coucher');
});

for (const [width, height] of [[390, 844], [320, 568]] as const) {
  for (const scheme of ['light', 'dark'] as const) {
    test(`prises et feuilles ${width} × ${height}, ${scheme}`, async ({ page }) => {
      await page.setViewportSize({ width, height });
      await page.emulateMedia({ colorScheme: scheme });
      await open(page);
      await page.getByRole('button', { name: /^Espresso à 8h00/ }).click();
      await fits(page);
      await shot(page, `intake-${width}-${scheme}`);
      await page.getByRole('button', { name: 'Modifier Espresso de 8h00' }).click();
      await shot(page, `edit-${width}-${scheme}`);
      expect(await dialog(page).locator('.sheet__body').evaluate((s) => s.scrollWidth <= s.clientWidth)).toBe(true);
      await page.keyboard.press('Escape');
      await page.locator('.recent__all').click();
      await dialog(page).getByRole('button', { name: 'Sélectionner', exact: true }).click();
      await dialog(page).getByRole('checkbox').first().click();
      await shot(page, `journal-${width}-${scheme}`);
      expect(await dialog(page).locator('.sheet__body').evaluate((s) => s.scrollWidth <= s.clientWidth)).toBe(true);
      await page.keyboard.press('Escape');
      await fits(page);
    });
  }
}
