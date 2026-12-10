import { expect, test } from './test';

// DESIGN §8 : rien ne bouge au repos, après le lancement, un ajout (vol, frisson) ou l'ouverture de Comprendre
for (const [width, height] of [[390, 844], [1440, 900]] as const) {
  test(`${width} px : deux captures à 2 s d'écart sont identiques`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.clock.setFixedTime(new Date(2026, 11, 4, 14, 20));
    await page.goto('/');
    await page.getByRole('button', { name: /^Ajouter Espresso/ }).click();
    await page.locator('.toast').waitFor();
    await page.waitForTimeout(6500); // toast et frisson terminés
    const a = await page.screenshot();
    await page.waitForTimeout(2000);
    expect((await page.screenshot()).equals(a)).toBe(true);
  });
}
