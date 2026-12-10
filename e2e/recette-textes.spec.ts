import { expect, test } from './test';
import { amountAt, trendAt } from '../src/engine/model';
import { formatMg, formatTime } from '../src/i18n/format';

const at = (h: number, m = 0) => new Date(2026, 11, 4, h, m).getTime();
test.use({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' });

for (const lang of ['fr', 'en'] as const) {
  test.describe(lang, () => {
    test.use({ locale: lang === 'fr' ? 'fr-FR' : 'en-GB' });
    test.beforeEach(async ({ page }) => {
      await page.addInitScript((lang) => localStorage.setItem('dose-language', lang), lang);
      await page.clock.install({ time: at(14, 20) });
      await page.goto('/');
    });

    test('le nom accessible contient tout le texte visible du raccourci, pastille comprise', async ({ page }) => {
      await page.locator('.dock__shortcut').first().click(); // une pastille « 1 » apparaît
      await expect(page.locator('.dock__badge')).toHaveCount(1);
      for (const button of await page.locator('.dock__shortcut').all()) {
        // le texte visible entier, espaces normalisés, tel qu'un outil de contrôle vocal le lit
        const all = (await button.innerText()).replace(/\s+/g, ' ').replace('+', '').trim();
        const norm = (await button.getAttribute('aria-label'))!.replace(/[+,()]/g, ' ').replace(/\s+/g, ' ');
        expect(norm.toLowerCase()).toContain(all.toLowerCase());
      }
      for (const button of await page.locator('.dock__shortcut').all()) {
        const name = await button.getAttribute('aria-label');
        const visible = `${await button.locator('.dock__name').innerText()} ${await button.locator('.dock__mg').innerText()}`;
        expect(name).toContain(visible);
        expect(name).toMatch(lang === 'fr' ? /Appui long/ : /Long press/);
      }
    });

    test('un import décimal reste précis dans le Journal et Modifier', async ({ page }) => {
      await page.getByRole('button', { name: lang === 'fr' ? 'Réglages' : 'Settings', exact: true }).click();
      await page.locator('input[type="file"]').setInputFiles({
        name: 'decimal.json', mimeType: 'application/json',
        buffer: Buffer.from(JSON.stringify({ app: 'dose', format: 1, settings: { tourDone: true, lang },
          intakes: [{ id: 'decimal', drinkId: 'esp', name: 'Dose. imported', mg: 60.5, takenAt: at(8) }] })),
      });
      await expect(page.locator('.recent__row')).toHaveCount(1);
      // l'écran principal aussi garde la décimale
      await expect(page.locator('.recent__row')).toContainText(lang === 'fr' ? '60,5 mg' : '60.5 mg');
      await page.locator('.recent__all').click();
      const row = page.locator('.journal__row');
      const quantity = lang === 'fr' ? '60,5 mg' : '60.5 mg';
      await expect(row).toContainText(quantity);
      await expect(row).toContainText('Dose. imported');
      await expect(row).toHaveAccessibleName(new RegExp(quantity.replace('.', '\\.')));
      await row.click();
      await expect(page.locator('.edit__amount [aria-live]')).toHaveText(quantity);
    });

    test('le résumé suit heure, quantité et tendance avant et après maintenant', async ({ page }) => {
      await page.clock.setSystemTime(at(8));
      await page.locator('.dock__shortcut').first().click();
      await page.clock.setSystemTime(at(14, 20));
      await page.clock.runFor(31_000);
      const svg = page.locator('.dither-chart svg').first();
      const chart = page.locator('[data-drop-chart]');
      const initial = await svg.getAttribute('aria-label');
      for (const hour of [8.25, 18]) {
        const box = (await chart.boundingBox())!;
        await page.mouse.click(box.x + (hour - 6) / 20 * box.width, box.y + box.height / 2);
        const picked = at(Math.floor(hour), (hour % 1) * 60);
        const intakes = [{ mg: 65, takenAt: at(8) }];
        const trend = trendAt(intakes, picked, { halfLifeH: 5 });
        const trendText = (lang === 'fr' ? { rising: 'En hausse', falling: 'En baisse', stable: 'Pic, après 30 à 60 min', rest: 'Au repos' } : { rising: 'Rising', falling: 'Falling', stable: 'Peak, 30 to 60 min after', rest: 'At rest' })[trend];
        await expect(svg).toHaveAttribute('aria-label', new RegExp(formatTime(picked, lang)));
        await expect(svg).toHaveAttribute('aria-label', new RegExp(`${formatMg(amountAt(intakes, picked, { halfLifeH: 5 }))} mg`));
        await expect(svg).toHaveAttribute('aria-label', new RegExp(trendText));
      }
      await page.locator('.chart-card__caption button').click();
      await expect(svg).toHaveAttribute('aria-label', initial!);
    });

    test('Comprendre et Sources rappellent la variabilité réelle du café', async ({ page }) => {
      await page.locator('button.chart-card__trend').click();
      const variability = lang === 'fr' ? /grain, la mouture, l’extraction et le café/ : /bean, grind, extraction and coffee/;
      await expect(page.locator('.learn__limits')).toContainText(variability);
      await page.getByRole('dialog').getByRole('button', { name: lang === 'fr' ? 'Méthode, études et sources' : 'Method, studies and sources' }).click();
      await expect(page.getByRole('dialog')).toContainText(variability);
    });

    test('le delta de l’aperçu annonce son estimation', async ({ page }) => {
      await page.locator('.dock__shortcut').first().click();
      await page.locator('.dock__more').click();
      await page.locator('.add__drink').first().click();
      await expect(page.locator('.add__detail')).toContainText(/estim|≈/i);
    });

    test('le Suivi annonce les résiduels comme estimés', async ({ page }) => {
      await page.locator('.dock__shortcut').first().click();
      await page.locator('.recent__all').click();
      await page.locator('.journal__stats').click();
      await expect(page.locator('.stats__day').first()).toHaveAttribute('aria-label', /estim|≈/i);
    });

    test('le crédit de police garde son lien et son texte', async ({ page }) => {
      await page.getByRole('button', { name: lang === 'fr' ? 'Réglages' : 'Settings', exact: true }).click();
      await page.getByRole('dialog').getByRole('button', { name: lang === 'fr' ? 'Mentions légales et crédits' : 'Legal notice and credits' }).click();
      const credit = page.getByRole('dialog').locator('.legal__list div').filter({ hasText: 'Mona Sans' });
      await expect(credit).toContainText('Mona Sans (GitHub), SIL OFL 1.1');
      await expect(credit.getByRole('link')).toHaveAttribute('href', 'https://openfontlicense.org');
    });

    test('l’aperçu conserve sa phrase complète dans Comprendre', async ({ page }) => {
      await page.setViewportSize({ width: 1440, height: 900 });
      await page.locator('.add__drink').first().click();
      await page.locator('button.chart-card__trend').click();
      await expect(page.locator('.learn__kicker')).toHaveText('Espresso · 65 mg');
      await page.clock.runFor(1000);
      if (process.env.SHOTS_DIR) await page.screenshot({ path: `${process.env.SHOTS_DIR}/texts-${lang}.png` });
    });
  });
}
