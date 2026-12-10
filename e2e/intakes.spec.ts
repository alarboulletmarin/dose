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
  await page.getByRole('button', { name: /^Ajouter Double \+130 mg/ }).click();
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
  // dans le futur aussi, jusqu'au bout de la fenêtre (décision d'Andréa, 2026-12-10)
  await expect(caption(page)).toContainText('1h45');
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
  const amount = dialog(page).locator('.edit__amount > span');
  const less = dialog(page).getByRole('button', { name: '10 mg de moins' });
  const more = dialog(page).getByRole('button', { name: '10 mg de plus' });
  await expect(dialog(page).getByRole('spinbutton')).toHaveCount(0);
  const before = await page.locator('.dither-chart__past').getAttribute('d');
  await more.tap();
  await expect(amount).toHaveText('75 mg');
  await page.clock.runFor(1000);
  expect(await page.locator('.dither-chart__past').getAttribute('d')).not.toBe(before);
  await less.tap();
  await expect(amount).toHaveText('65 mg');
  for (let i = 0; i < 6; i++) await less.tap();
  await expect(amount).toHaveText('5 mg');
  await expect(less).toBeDisabled();
  await less.dispatchEvent('click');
  await expect(amount).toHaveText('5 mg');
  for (let i = 0; i < 50; i++) await more.tap();
  await expect(amount).toHaveText('500 mg');
  await expect(more).toBeDisabled();
  await more.dispatchEvent('click');
  await expect(amount).toHaveText('500 mg');
  for (const button of [less, more]) {
    const box = (await button.boundingBox())!;
    expect(box.width).toBeGreaterThanOrEqual(44);
    expect(box.height).toBeGreaterThanOrEqual(44);
  }
  for (let i = 0; i < 50; i++) await less.tap();
  for (let i = 0; i < 7; i++) await more.tap();
  await dialog(page).getByRole('button', { name: '15 minutes plus tard' }).click();
  await expect(dialog(page).locator('.edit__stepper').last()).toContainText('8h15');
  await dialog(page).getByRole('button', { name: 'Terminé', exact: true }).click();
  await expect(dialog(page)).toBeHidden();
  await page.getByRole('button', { name: /^Modifier : Espresso,/ }).click();
  await expect(amount).toHaveText('75 mg');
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
  await expect(dialog(page).getByRole('button', { name: '10 mg de moins' })).toBeVisible();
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

test('prises superposées accessibles au clavier, quantité minimale, futur permis', async ({ page }) => {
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
    await expect(caption(page)).toContainText('14h30');
  }
  await page.keyboard.press('Enter');
  await dialog(page).getByRole('button', { name: '15 minutes plus tard' }).click();
  await expect(dialog(page)).toContainText('14h45');
  for (let i = 0; i < 6; i++) await dialog(page).getByRole('button', { name: '10 mg de moins' }).tap();
  await expect(dialog(page).locator('.edit__amount > span')).toHaveText('5 mg');
  await page.keyboard.press('Escape');
  // la prise modifiée est la dernière parcourue
  await page.locator(`[data-mark="${ids.at(-1)}"]`).focus();
  await page.keyboard.press('ArrowLeft');
  await expect(caption(page)).toContainText('au coucher');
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

test('actions texte : pastilles et cibles de 44 px, liens du footer conservés', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await open(page);
  const learn = page.getByRole('button', { name: 'Comprendre', exact: true });
  const support = page.locator('.footer a');
  for (const action of [learn, support]) {
    await expect(action).toHaveClass(/text-action/);
    const target = await action.evaluate((el) => {
      const box = el.getBoundingClientRect();
      const style = getComputedStyle(el);
      const pseudo = getComputedStyle(el, '::after');
      return { width: box.width, height: box.height - parseFloat(pseudo.top) - parseFloat(pseudo.bottom), visibleHeight: box.height, radius: style.borderRadius, decoration: style.textDecorationLine };
    });
    expect(target.width).toBeGreaterThanOrEqual(44);
    expect(target.height).toBeGreaterThanOrEqual(44);
    expect(target.visibleHeight).toBe(32);
    expect(target.radius).toBe('999px');
    expect(target.decoration).toBe('none');
  }
  await expect(page.locator('.footer .link-button')).toHaveCount(1);
  await expect(support).toHaveAttribute('href', 'https://ko-fi.com/andrealarboulletmarin');
  const box = (await learn.boundingBox())!;
  await page.mouse.click(box.x + box.width / 2, box.y - 5);
  await expect(dialog(page)).toBeVisible();
  await page.keyboard.press('Escape');
  await page.locator('.recent__all').click();
  const select = dialog(page).getByRole('button', { name: 'Sélectionner', exact: true });
  await expect(select).toHaveClass('text-action');
  const selectBox = (await select.boundingBox())!;
  await page.mouse.click(selectBox.x + selectBox.width / 2, selectBox.y - 5);
  await expect(dialog(page).getByRole('checkbox')).toHaveCount(2);
});

test('glisser un repère : transform par ref, l’état et la courbe ne bougent qu’au pas de 15 min', async ({ page }) => {
  await open(page);
  const mark = page.getByRole('button', { name: /^Espresso à 8h00/ });
  const box = (await mark.boundingBox())!;
  const rect = (await page.locator('[data-drop-chart]').boundingBox())!;
  const px = (minutes: number) => (minutes * rect.width) / 1200;
  const cy = box.y + box.height / 2;
  await page.mouse.move(box.x + box.width / 2, cy);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width / 2 + px(30), cy);
  await expect(caption(page)).toContainText('8h30');
  await page.clock.runFor(600);
  await page.evaluate(() => {
    const w = window as unknown as { muts: number };
    w.muts = 0;
    new MutationObserver((m) => { w.muts += m.length; }).observe(document.querySelector('.dither-chart__past')!, { attributes: true, attributeFilter: ['d'] });
  });
  const transforms = new Set<string>();
  for (const m of [28, 29, 31, 32]) {
    await page.mouse.move(box.x + box.width / 2 + px(m), cy);
    transforms.add(await page.locator('[data-mark][aria-pressed="true"]').evaluate((el) => (el as HTMLElement).style.transform));
    expect(await page.locator('[data-mark][aria-pressed="true"]').evaluate((el) => (el as HTMLElement).style.willChange)).toBe('transform');
  }
  await page.clock.runFor(200);
  // même pas de 15 min : le bouton suit le doigt, mais ni l'heure ni la courbe ne changent
  expect([...transforms].every((t) => t.startsWith('translate3d('))).toBe(true);
  expect(transforms.size).toBeGreaterThan(1);
  await expect(caption(page)).toContainText('8h30');
  expect(await page.evaluate(() => (window as unknown as { muts: number }).muts)).toBe(0);
  // le pas suivant change l'heure
  await page.mouse.move(box.x + box.width / 2 + px(40), cy);
  await expect(caption(page)).toContainText('8h45');
  await page.mouse.up();
  await expect(page.locator('[data-mark][aria-pressed="true"]')).toHaveCSS('will-change', 'auto');
  expect(await page.locator('[data-mark][aria-pressed="true"]').evaluate((el) => (el as HTMLElement).style.transform)).toBe('');
});

test('le chiffre principal rejoint sa valeur en 350 ms, tout de suite si mouvement réduit', async ({ page }) => {
  await open(page);
  const mg = () => page.locator('.chart-card__mg').textContent().then((t) => Number(t!.replace(/\D/g, '')));
  const before = await mg();
  await page.getByRole('button', { name: /^Espresso à 8h00/ }).focus();
  await page.keyboard.press('Delete');
  await page.clock.runFor(120);
  const mid = await mg();
  await page.clock.runFor(600);
  const end = await mg();
  expect(end).toBeLessThan(before);
  expect(mid).toBeLessThan(before);
  expect(mid).toBeGreaterThan(end);
  await page.clock.runFor(2000);
  expect(await mg()).toBe(end);
});

test('mouvement réduit : valeur finale immédiate', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await open(page);
  const mg = () => page.locator('.chart-card__mg').textContent().then((t) => Number(t!.replace(/\D/g, '')));
  const before = await mg();
  await page.getByRole('button', { name: /^Espresso à 8h00/ }).focus();
  await page.keyboard.press('Delete');
  await expect.poll(mg).toBeLessThan(before);
  const end = await mg();
  await page.clock.runFor(2000);
  expect(await mg()).toBe(end);
});

test('Modifier : le pictogramme de l’en-tête reste en pixels pleins, sans trait', async ({ page }) => {
  await open(page);
  await page.getByRole('button', { name: /^Espresso à 8h00/ }).dblclick();
  const icon = dialog(page).locator('.sheet__icon .pictogram');
  await expect(icon).toBeVisible();
  const style = await icon.evaluate((el) => { const s = getComputedStyle(el); return { stroke: s.stroke, fill: s.fill }; });
  expect(style.stroke).toBe('none');
  expect(style.fill).not.toBe('none');
});

test('une prise importée dont l’id contient un guillemet se glisse sans erreur', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.clock.install({ time: at(14, 20) });
  await page.goto('/');
  await page.getByRole('button', { name: 'Réglages' }).click();
  const file = { app: 'dose', format: 1, exportedAt: new Date().toISOString(),
    settings: { halfLifeH: 5, bedtime: '23:00', theme: 'auto', lang: 'auto', shortcuts: ['esp', 'dbl', 'noi'] },
    intakes: [{ id: 'a"b]', drinkId: 'esp', name: 'Espresso', mg: 60, takenAt: at(8).getTime() }] };
  await page.getByLabel('Importer un fichier tadose (JSON)').setInputFiles({ name: 'x.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(file)) });
  await page.keyboard.press('Escape');
  const mark = page.getByRole('button', { name: /^Espresso à 8h00/ });
  const box = (await mark.boundingBox())!;
  const rect = (await page.locator('[data-drop-chart]').boundingBox())!;
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  for (const m of [10, 20, 40]) await page.mouse.move(box.x + box.width / 2 + (m * rect.width) / 1200, box.y + box.height / 2);
  await page.mouse.up();
  expect(errors).toEqual([]);
  await expect(page.getByRole('button', { name: /^Espresso à 8h(30|45)/ })).toBeVisible();
});

test.describe('desktop', () => {
  test.use({ viewport: { width: 1440, height: 900 } });
  test('repère de prise agrandi : rond de 28 px, pictogramme de 16 px', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: /^Ajouter Espresso/ }).click();
    const dot = page.locator('[data-mark] .marks__dot').first();
    expect((await dot.boundingBox())!.width).toBe(28);
    expect((await dot.locator('.pictogram').boundingBox())!.width).toBe(16);
  });
});
