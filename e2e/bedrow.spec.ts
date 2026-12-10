import { expect, test } from './test';

// la zone de Coucher reste entière à 320 px, même la plus longue, à côté d'une valeur à trois chiffres
for (const [locale, zone] of [['fr-FR', 'au-dessus du repère de 100 mg'], ['en-US', 'above the 100 mg marker']] as const) {
  test.describe(locale, () => {
    test.use({ locale, viewport: { width: 320, height: 568 } });
    test(`Coucher : « ${zone} » tient en 320 px`, async ({ page }) => {
      await page.goto('/');
      const cut = await page.locator('.bed-row').evaluate((row, z) => {
        row.querySelector('.bed-row__zone')!.textContent = z;
        row.querySelector('.bed-row__value')!.textContent = '≈ 120 mg';
        const el = row.querySelector('.bed-row__zone')!;
        const box = row.getBoundingClientRect();
        const r = el.getBoundingClientRect();
        return el.scrollWidth > el.clientWidth || r.bottom > box.bottom || r.top < box.top;
      }, zone);
      expect(cut).toBe(false);
    });
  });
}
