import { expect, test, type Page } from './test';

const SHOTS = process.env.SHOTS_DIR;
const at = (h: number, m = 0) => new Date(2026, 11, 4, h, m);

async function scenario(page: Page) {
  await page.clock.install({ time: at(8) });
  await page.goto('/');
  await page.getByRole('button', { name: /^Ajouter Espresso/ }).click();
  await page.clock.setSystemTime(at(10, 30));
  await page.getByRole('button', { name: /^Ajouter Double espresso/ }).click();
  await page.clock.setSystemTime(at(14, 20));
  await page.clock.runFor(31_000);
}

test('scénario de la maquette : 99 mg à 14h20, ≈ 30 mg au coucher', async ({ page }) => {
  await scenario(page);
  await page.clock.runFor(1000); // fin de l'animation du chiffre
  await expect(page.locator('.chart-card__mg')).toHaveText('99');
  await expect(page.getByText('Estimation à 14h20, maintenant')).toBeVisible();
  await expect(page.getByRole('button', { name: /Au coucher, 23h00/ })).toContainText('≈ 30 mg');
  await expect(page.getByText('sous le repère de 100 mg')).toBeVisible();
  await expect(page.locator('.recent__row')).toHaveCount(2);
  await expect(page.locator('.recent__row').first()).toContainText('10h30');
  await expect(page.locator('.recent__count')).toHaveText('2');
  await expect(page.getByRole('img', { name: /Caféine estimée 99 mg à 14h20/ })).toBeVisible();
});

test('ajout rapide : toast, puis Annuler retire la prise', async ({ page }) => {
  await page.clock.install({ time: at(9) });
  await page.goto('/');
  await expect(page.getByText(/Aucune prise ce jour/)).toBeVisible();
  await page.getByRole('button', { name: /^Ajouter Espresso/ }).click();
  const toast = page.getByRole('status').filter({ hasText: 'Espresso ajouté' });
  await expect(toast).toBeVisible();
  await expect(page.locator('.recent__row')).toHaveCount(1);
  await toast.getByRole('button', { name: 'Annuler' }).click();
  await expect(page.locator('.recent__row')).toHaveCount(0);
  await expect(page.getByText(/Aucune prise ce jour/)).toBeVisible();
});

test('le toast disparaît après 5 s', async ({ page }) => {
  await page.clock.install({ time: at(9) });
  await page.goto('/');
  await page.getByRole('button', { name: /^Ajouter Espresso/ }).click();
  await expect(page.locator('.toast--on')).toBeVisible();
  await page.clock.runFor(5100);
  await expect(page.locator('.toast--on')).toHaveCount(0);
});

test('les prises survivent au rechargement (IndexedDB)', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: /^Ajouter Espresso/ }).click();
  await expect(page.locator('.recent__row')).toHaveCount(1);
  await page.reload();
  await expect(page.locator('.recent__row')).toHaveCount(1);
});

test('compteur du dock : 9 puis 9+', async ({ page }) => {
  await page.clock.install({ time: at(9) });
  await page.goto('/');
  const esp = page.getByRole('button', { name: /^Ajouter Espresso/ });
  for (let i = 0; i < 10; i++) {
    await esp.click();
    if (i === 8) await expect(esp.locator('.dock__badge')).toHaveText('9');
  }
  await expect(esp.locator('.dock__badge')).toHaveText('9+');
});

test('jour précédent puis retour ; jamais après aujourd’hui', async ({ page }) => {
  await page.clock.install({ time: at(9) });
  await page.goto('/');
  const next = page.getByRole('button', { name: 'Jour suivant' });
  await expect(next).toHaveAttribute('aria-disabled', 'true');
  await page.getByRole('button', { name: 'Jour précédent' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Hier');
  await expect(page.getByText(/Estimation au coucher, 23h00/)).toBeVisible();
  await page.getByRole('button', { name: 'Jour précédent' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(/mercredi 2 décembre/i);
  await next.click();
  await next.click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Aujourd’hui');
  await expect(next).toHaveAttribute('aria-disabled', 'true');
});

test('feuille : s’ouvre, Échap la ferme, le focus revient au bouton', async ({ page }) => {
  await page.goto('/');
  const settings = page.getByRole('button', { name: 'Réglages' });
  await settings.focus();
  await page.keyboard.press('Enter');
  const dialog = page.getByRole('dialog');
  await expect(dialog).toBeVisible();
  await expect(page.locator('#root')).toHaveAttribute('inert', '');
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await expect(settings).toBeFocused();
});

const SIZES = [
  [320, 568], [375, 553], [375, 667], [390, 844], [430, 932], [820, 1180], [1280, 800], [1440, 900],
] as const;

for (const [w, h] of SIZES) {
  test(`zéro scroll et rien ne déborde en ${w} × ${h}`, async ({ page }) => {
    await page.setViewportSize({ width: w, height: h });
    await scenario(page);
    const m = await page.evaluate(() => {
      const s = document.querySelector('.screen')!;
      const dock = document.querySelector('.dock')!.getBoundingClientRect();
      const card = document.querySelector('.chart-card')!.getBoundingClientRect();
      const recent = document.querySelector('.recent')!.getBoundingClientRect();
      const svg = document.querySelector('.dither-chart svg')!.getBoundingClientRect();
      const axis = document.querySelector('.chart-card .axis, .chart-card__frame > :last-child')!.getBoundingClientRect();
      const title = document.querySelector('.header__title')!;
      const value = document.querySelector('.chart-card__mg')!.getBoundingClientRect();
      return { svgBottom: svg.bottom, svgRight: svg.right, cardRight: card.right, axisBottom: axis.bottom, cardBottom: card.bottom, titleCut: title.scrollWidth > title.clientWidth, valueH: value.height, sh: s.scrollHeight, ch: s.clientHeight, doc: document.documentElement.scrollHeight, vh: innerHeight, dockBottom: dock.bottom, cardH: card.height, recentBottom: recent.bottom, dockTop: dock.top };
    });
    expect(m.sh).toBeLessThanOrEqual(m.ch);
    expect(m.doc).toBeLessThanOrEqual(m.vh);
    expect(m.dockBottom).toBeLessThanOrEqual(m.vh + 0.5);
    if (w < 1024) expect(m.recentBottom).toBeLessThanOrEqual(m.dockTop + 0.5); // desktop : pas de dock, panneau d'ajout
    expect(m.cardH).toBeGreaterThanOrEqual(260); // DESIGN §7
    expect(m.svgBottom).toBeLessThanOrEqual(m.cardBottom);
    expect(m.axisBottom).toBeLessThanOrEqual(m.cardBottom);
    expect(m.svgRight).toBeLessThanOrEqual(m.cardRight);
    expect(m.titleCut).toBe(false);
    expect(m.valueH).toBeLessThan(100); // la valeur tient sur une ligne
    await page.clock.runFor(6000); // fin du toast et de l'animation
    if (SHOTS) await page.screenshot({ path: `${SHOTS}/screen-${w}x${h}.png` });
  });
}

// Le titre le plus long reste lisible en entier, sans chevaucher les 4 ronds
for (const [locale, name] of [['fr-FR', 'Jour précédent'], ['en-US', 'Previous day']] as const) {
  for (const [w, h] of [[320, 568], [375, 667], [390, 844]] as const) {
    test.describe(`${w} × ${h}, ${locale}`, () => {
    test.use({ locale, viewport: { width: w, height: h } });
    test(`titre long entier en ${w} × ${h}, ${locale}`, async ({ page }) => {
      await page.clock.install({ time: new Date(2026, 9, 3, 10) });
      await page.goto('/');
      for (let i = 0; i < 3; i++) await page.getByRole('button', { name }).click();
      const m = await page.evaluate(() => {
        const t = document.querySelector('.header__title')!;
        const r = t.getBoundingClientRect();
        const acts = document.querySelector('.header__actions')!.getBoundingClientRect();
        const rounds = [...document.querySelectorAll('.header .round-button')].map((b) => b.getBoundingClientRect());
        return { text: t.textContent, cutX: t.scrollWidth > t.clientWidth, cutY: t.scrollHeight - t.clientHeight > 1, right: r.right, actsLeft: acts.left, n: rounds.length, doc: document.documentElement.scrollHeight, vh: innerHeight, hdr: document.querySelector('.header')!.getBoundingClientRect().height, th: r.height, dateShown: getComputedStyle(document.querySelector('.header__date')!).display !== 'none', dateCut: document.querySelector('.header__date')!.getBoundingClientRect().right > document.querySelector('.header__titles')!.getBoundingClientRect().right, tw: r.width, sw: t.scrollWidth };
      });
      if (SHOTS) await page.screenshot({ path: `${SHOTS}/title-${locale}-${w}x${h}.png`, clip: { x: 0, y: 0, width: w, height: 120 } });
      expect(m.text).toMatch(/30/);
      if (w < 360) {
        expect(m.cutX).toBe(false); // le titre porte le jour, en entier
        expect(m.cutY).toBe(false);
        expect(m.th).toBeLessThanOrEqual(44.5); // deux lignes au plus, dans la hauteur des ronds
      } else {
        expect(m.dateShown).toBe(true); // le titre peut être tronqué : la date courte porte le jour
        expect(m.dateCut).toBe(false);
      }
      expect(m.right).toBeLessThanOrEqual(m.actsLeft + 0.5);
      expect(m.doc).toBeLessThanOrEqual(m.vh);
    });
    });
  }
}
