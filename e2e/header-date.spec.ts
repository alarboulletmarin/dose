import { expect, test } from './test';

// un jour passé : la date n'apparaît qu'une fois, en entier, sans points de suspension
const sizes = [[430, 932], [390, 844], [375, 667], [320, 568], [820, 1180]] as const;
for (const [locale, today] of [['fr-FR', 'Aujourd’hui'], ['en-US', 'Today']] as const) {
  for (const [width, height] of sizes) {
    test.describe(`${locale} ${width}`, () => {
      test.use({ locale, viewport: { width, height } });
      test('jours passés : date unique et entière', async ({ page }) => {
        // jeudi 10 décembre : on remonte jusqu'au mercredi 2 (jour au nom le plus long)
        await page.clock.install({ time: new Date(2026, 11, 10, 14, 20) });
        await page.goto('/');
        const title = page.locator('.header__title');
        await expect(title).toHaveText(today);
        for (let i = 1; i <= 8; i++) {
          await page.getByRole('button', { name: /Jour précédent|Previous day/ }).click();
          const t = (await title.textContent())!;
          expect(await title.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(true);
          if (i >= 2) {
            await expect(page.locator('.header__date')).toHaveCount(0);
            expect(t).toMatch(/\d/);
          }
        }
      });
    });
  }
}
