import { expect, test, type Page } from './test';

const S = '/tmp/claude-1000/s/509592434073/scratchpad/desk';

async function clickChart(page: Page, x = 0.75) {
  const box = (await page.locator('.dither-chart svg').first().boundingBox())!;
  await page.mouse.click(box.x + box.width * x, box.y + box.height * 0.6);
}

test.describe('desktop', () => {
  test.use({ viewport: { width: 1440, height: 900 } });

  test('lire une heure sans « Ajouter à », retoucher, Annuler et Échap reviennent à la lecture', async ({ page }) => {
    await page.clock.install({ time: new Date(2026, 11, 4, 14, 20) });
    await page.goto('/');
    const panel = page.locator('.add-panel');
    const reset = panel.getByRole('button', { name: 'Annuler', exact: true });
    const filtre = panel.getByRole('button', { name: /^Filtre/ });
    await expect(reset).toHaveCount(0);

    await clickChart(page);
    await expect(page.locator('.chart-card').getByRole('button', { name: /^Ajouter à/ })).toHaveCount(0);
    await expect(page.locator('.chart-card__trend')).toBeVisible();
    await expect(panel.locator('.add__hour')).toHaveText('21h00');
    await expect(reset).toBeVisible();

    await filtre.click();
    await expect(filtre).toHaveAttribute('aria-pressed', 'true');
    await page.screenshot({ path: `${S}-picked.png` });
    await filtre.click();
    await expect(filtre).toHaveAttribute('aria-pressed', 'false');
    await expect(panel.locator('.add__hour')).toHaveText('21h00');

    await filtre.click();
    await reset.click();
    await expect(filtre).toHaveAttribute('aria-pressed', 'false');
    await expect(panel.locator('.add__relative')).toHaveText('maintenant');
    await expect(reset).toHaveCount(0);
    await page.screenshot({ path: `${S}-reset.png` });

    await clickChart(page, 0.3);
    await filtre.click();
    await page.keyboard.press('Escape');
    await expect(filtre).toHaveAttribute('aria-pressed', 'false');
    await expect(panel.locator('.add__relative')).toHaveText('maintenant');
  });

  test('Échap sur une prise sélectionnée la désélectionne seulement', async ({ page }) => {
    await page.clock.install({ time: new Date(2026, 11, 4, 14, 20) });
    await page.goto('/');
    const panel = page.locator('.add-panel');
    await panel.getByRole('button', { name: /^Ajouter Espresso/ }).click();
    await page.clock.runFor(2000);
    const filtre = panel.getByRole('button', { name: /^Filtre/ });
    await filtre.click();
    await page.getByRole('button', { name: /^Espresso à 14h20/ }).click();
    await expect(page.locator('.chart-card__caption')).toContainText('Fermer');
    await page.keyboard.press('Escape');
    await expect(page.locator('.chart-card__caption')).not.toContainText('Fermer');
    await expect(filtre).toHaveAttribute('aria-pressed', 'true');
    await page.keyboard.press('Escape');
    await expect(filtre).toHaveAttribute('aria-pressed', 'false');
  });
});

test.describe('tablette', () => {
  test.use({ viewport: { width: 820, height: 1180 } });
  test('« Ajouter à » reste sur la courbe', async ({ page }) => {
    await page.clock.install({ time: new Date(2026, 11, 4, 14, 20) });
    await page.goto('/');
    await clickChart(page);
    await expect(page.locator('.chart-card').getByRole('button', { name: 'Ajouter à 21h00' })).toBeVisible();
  });
});
