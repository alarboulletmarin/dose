import { expect, test, type Page } from './test';

const SHOTS = process.env.SHOTS_DIR;
const SIZES = [[390, 844], [320, 568], [820, 1180], [1440, 900]] as const;

const css = (page: Page, sel: string) =>
  page.locator(sel).first().evaluate((el) => {
    const s = getComputedStyle(el);
    return { size: s.fontSize, weight: s.fontWeight, ls: s.letterSpacing, lh: s.lineHeight, vs: s.fontVariationSettings, family: s.fontFamily };
  });

test('Mona Sans chargée et axe wdth qui répond', async ({ page }) => {
  await page.goto('/');
  await page.evaluate(() => document.fonts.ready);
  const w = await page.evaluate(() => {
    const s = document.createElement('span');
    s.textContent = 'Aujourd’hui 0123456789';
    s.style.cssText = 'position:absolute;white-space:nowrap;font:400 40px "Mona Sans"';
    document.body.append(s);
    const out: number[] = [];
    for (const v of [75, 100, 125]) { s.style.fontVariationSettings = `'wdth' ${v}`; out.push(s.getBoundingClientRect().width); }
    s.style.fontVariationSettings = '';
    s.style.fontWeight = '200'; const light = s.getBoundingClientRect().width;
    s.style.fontWeight = '900'; const heavy = s.getBoundingClientRect().width;
    return { out, light, heavy };
  });
  const [n, m, x] = w.out as [number, number, number];
  expect(n).toBeLessThan(m);
  expect(m).toBeLessThan(x);
  expect(w.heavy).toBeGreaterThan(w.light);
  expect(await page.evaluate(() => document.fonts.check('16px "Mona Sans"'))).toBe(true);
  expect(await page.locator('link[rel=preload][as=font]').getAttribute('href')).toBe('/fonts/mona-sans-latin.woff2');
});

test('tailles de DESIGN §3 : valeur, wordmark, titre ; wdth 125 réservé', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  const v = await css(page, '.chart-card__mg');
  expect(v).toMatchObject({ size: '50px', weight: '760', ls: '-1.25px' });
  expect(v.vs).toContain('125');
  expect(parseFloat(v.lh)).toBeCloseTo(46, 0);
  const wm = await css(page, '.header__caption .logo__wordmark');
  expect(wm).toMatchObject({ size: '20px', weight: '760', ls: '-0.4px' });
  expect(wm.vs).toContain('125');
  const t = await css(page, '.header__title');
  expect(t).toMatchObject({ size: '24px', weight: '620', ls: '-0.36px' });
  expect(t.vs).toBe('normal');
  // aucun autre élément visible n'est élargi
  const wide = await page.evaluate(() => [...document.querySelectorAll('body *')].filter((e) => getComputedStyle(e).fontVariationSettings.includes('125')).map((e) => e.className));
  expect(wide.sort()).toEqual(['chart-card__mg', 'logo__wordmark']);
  await page.setViewportSize({ width: 820, height: 1180 });
  expect((await css(page, '.chart-card__mg')).size).toBe('66px');
  expect((await css(page, '.header__title')).size).toBe('30px');
  await page.setViewportSize({ width: 1440, height: 900 });
  expect((await css(page, '.chart-card__mg')).size).toBe('76px');
});

test('couleurs v4 et logo, deux thèmes', async ({ page }) => {
  for (const [scheme, bg, past, fg] of [
    ['dark', 'rgb(13, 10, 8)', 'rgb(247, 169, 40)', 'rgb(248, 238, 219)'],
    ['light', 'rgb(247, 238, 220)', 'rgb(180, 86, 14)', 'rgb(18, 13, 9)'],
  ] as const) {
    await page.emulateMedia({ colorScheme: scheme });
    await page.goto('/');
    await expect(page.locator('body')).toHaveCSS('background-color', bg);
    await expect(page.locator('.header__caption .logo svg')).toHaveCSS('fill', past);
    await expect(page.locator('.header__caption .logo__wordmark')).toHaveCSS('color', fg);
  }
});

test('manifest en espresso v4', async ({ page }) => {
  const m = await (await page.request.get('/manifest.webmanifest')).json();
  expect(m.background_color).toBe('#0D0A08');
  expect(m.theme_color).toBe('#0D0A08');
});

for (const [w, h] of SIZES) {
  for (const scheme of ['dark', 'light'] as const) {
    test(`écran principal ${w}×${h} ${scheme} : zéro scroll, en-tête sans débordement`, async ({ page }) => {
      await page.setViewportSize({ width: w, height: h });
      await page.emulateMedia({ colorScheme: scheme });
      await page.goto('/');
      await page.evaluate(() => document.fonts.ready);
      const o = await page.evaluate(() => ({ sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth, sh: document.documentElement.scrollHeight, ch: document.documentElement.clientHeight }));
      expect(o.sw).toBeLessThanOrEqual(o.cw);
      expect(o.sh).toBeLessThanOrEqual(o.ch);
      const box = async (s: string) => (await page.locator(s).first().boundingBox())!;
      const titles = await box('.header__titles');
      const actions = await box('.header__actions');
      expect(titles.x + titles.width).toBeLessThanOrEqual(actions.x + 0.5);
      const title = await page.locator('.header__title').first().evaluate((e) => e.scrollWidth <= e.clientWidth + 1 || getComputedStyle(e).whiteSpace === 'normal');
      expect(title).toBe(true);
      if (SHOTS) await page.screenshot({ path: `${SHOTS}/peau-${w}x${h}-${scheme}.png` });
    });
  }
}

test.describe('lancement en thème clair', () => {
  test.use({ skipLaunch: false, colorScheme: 'light' });
  test('fond espresso et grain #F7A928 (DESIGN §8.1)', async ({ page }) => {
    await page.addInitScript(() => sessionStorage.removeItem('dose-launched'));
    await page.goto('/');
    const launch = page.locator('.launch');
    await expect(launch).toBeVisible();
    expect(await launch.evaluate((el) => getComputedStyle(el.querySelector('.launch__veil')!).backgroundColor)).toBe('rgb(13, 10, 8)');
    expect(await launch.locator('.launch__px').first().evaluate((el) => getComputedStyle(el).fill)).toBe('rgb(247, 169, 40)');
  });
});

test.describe('360 px', () => {
  test.use({ viewport: { width: 360, height: 740 } });
  test('pas de point séparateur orphelin dans l’en-tête', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('.header__sep')).toHaveCSS('display', 'none');
  });
});
