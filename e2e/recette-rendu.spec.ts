import { expect, test, type Page } from './test';
import { beanCells } from '../src/brand/bean';

// V4-5 lot B : zéro scroll, aucune trame sous le texte, écarts chiffrés de DESIGN, en-tête de feuille fixe, repli de police, lancement.
const SHOTS = process.env.SHOTS_DIR;
const at = (h: number, m = 0) => new Date(2026, 11, 4, h, m);

async function scenario(page: Page) {
  await page.clock.install({ time: at(8) });
  await page.goto('/');
  await page.getByRole('button', { name: /^(Ajouter|Add) Espresso/ }).click();
  await page.clock.setSystemTime(at(10, 30));
  await page.getByRole('button', { name: /^(Ajouter|Add) Double \+130 mg/ }).click();
  await page.clock.setSystemTime(at(14, 20));
  await page.clock.runFor(31_000);
}

// la valeur calculée d'un token, résolue par le navigateur (light-dark compris)
const token = (page: Page, name: string) => page.evaluate((n) => {
  const probe = document.createElement('i');
  probe.style.color = `var(--${n})`;
  document.body.append(probe);
  const c = getComputedStyle(probe).color;
  probe.remove();
  return c;
}, name);

// ── 1. Zéro scroll (SPEC §13), deux thèmes, deux langues ──
const SIZES = [[320, 568], [375, 553], [375, 667], [390, 844], [430, 932], [820, 1180], [1280, 800], [1440, 900]] as const;
for (const locale of ['fr-FR', 'en-US'] as const) {
  for (const scheme of ['light', 'dark'] as const) {
    test.describe(`zéro scroll, ${locale}, thème ${scheme}`, () => {
      test.use({ locale });
      for (const [w, h] of SIZES) {
        test(`${w} × ${h}`, async ({ page }) => {
          await page.setViewportSize({ width: w, height: h });
          await page.emulateMedia({ colorScheme: scheme, reducedMotion: 'reduce' });
          await scenario(page);
          const m = await page.evaluate(() => {
            const s = document.querySelector('.screen')!;
            return { sh: s.scrollHeight, ch: s.clientHeight, sw: s.scrollWidth, cw: s.clientWidth, doc: document.documentElement.scrollHeight, docW: document.documentElement.scrollWidth, vh: innerHeight, vw: innerWidth };
          });
          expect(m.sh).toBeLessThanOrEqual(m.ch);
          expect(m.sw).toBeLessThanOrEqual(m.cw);
          expect(m.doc).toBeLessThanOrEqual(m.vh);
          expect(m.docW).toBeLessThanOrEqual(m.vw);
          if (SHOTS) await page.screenshot({ path: `${SHOTS}/rendu-${locale}-${scheme}-${w}x${h}.png` });
        });
      }
    });
  }
}

// ── 2. Aucune trame sous une graduation du graphique ──
for (const scheme of ['light', 'dark'] as const) {
  test(`graduations sans trame dessous, courbe haute dès le bord gauche (${scheme})`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.emulateMedia({ colorScheme: scheme, reducedMotion: 'reduce' });
    await page.clock.install({ time: at(6, 30) });
    await page.goto('/');
    const esp = page.getByRole('button', { name: /^(Ajouter|Add) Espresso/ });
    for (let i = 0; i < 6; i++) await esp.click();
    await page.clock.setSystemTime(at(7, 30));
    await page.clock.runFor(31_000);
    const m = await page.evaluate(() => {
      const svg = document.querySelector<SVGSVGElement>('.dither-chart > svg')!;
      const box = svg.getBoundingClientRect();
      const cell = box.width / svg.viewBox.baseVal.width;
      const cells = ['past', 'future', 'line'].flatMap((c) =>
        [...(svg.querySelector(`.dither-chart__${c}`)?.getAttribute('d') ?? '').matchAll(/M(\d+) (\d+)m/g)].map((x) => ({ x: box.left + Number(x[1]) * cell, y: box.top + Number(x[2]) * cell, cell })));
      return [...document.querySelectorAll<HTMLElement>('.dither-chart__scale')].map((el) => {
        const r = el.getBoundingClientRect();
        const under = cells.filter((c) => c.x < r.right && c.x + c.cell > r.left && c.y < r.bottom && c.y + c.cell > r.top).length;
        const bg = getComputedStyle(el).backgroundColor;
        // peint au-dessus de tous les calques de dessin : après eux dans le DOM, sans z-index inférieur
        const z = (e: Element) => Number(getComputedStyle(e).zIndex) || 0;
        const top = [...el.parentElement!.querySelectorAll('svg')].every((v) => v.compareDocumentPosition(el) & Node.DOCUMENT_POSITION_FOLLOWING && z(el) >= z(v));
        return { under, bg, top, text: el.textContent };
      });
    });
    expect(m.length).toBeGreaterThan(0);
    // le scénario met bien de la courbe sous au moins une graduation : sans quoi le test ne prouverait rien
    expect(m.some((l) => l.under > 0)).toBe(true);
    const card = await token(page, 's1');
    for (const l of m) {
      expect(l.bg, `fond de « ${l.text} »`).toBe(card);
      expect(l.top, `« ${l.text} » au-dessus de la trame`).toBe(true);
    }
    if (SHOTS) await page.locator('.chart-card').screenshot({ path: `${SHOTS}/rendu-graduations-${scheme}.png` });
  });
}

// ── 3. mg : plus petit que la valeur, largeur normale, --muted, sur la ligne de base ──
for (const [w, h, unit] of [[320, 568, 16], [390, 844, 20], [820, 1180, 20], [1440, 900, 20]] as const) {
  test(`unité mg en ${w} × ${h}`, async ({ page }) => {
    await page.setViewportSize({ width: w, height: h });
    await scenario(page);
    const m = await page.evaluate(() => {
      const v = getComputedStyle(document.querySelector('.chart-card__mg')!);
      const u = document.querySelector('.chart-card__unit')!;
      const us = getComputedStyle(u);
      const mgBox = document.createRange();
      mgBox.selectNodeContents(document.querySelector('.chart-card__mg')!);
      return {
        valueSize: parseFloat(v.fontSize), unitSize: parseFloat(us.fontSize), unitVar: us.fontVariationSettings, unitColor: us.color, unitWeight: us.fontWeight,
        align: getComputedStyle(document.querySelector('.chart-card__value')!).alignItems,
        // bas des deux textes : la ligne de base commune les aligne à quelques pixels près
        valueBottom: mgBox.getBoundingClientRect().bottom, unitBottom: u.getBoundingClientRect().bottom,
      };
    });
    expect(m.unitSize).toBe(unit);
    expect(m.unitSize).toBeLessThan(m.valueSize / 1.5);
    expect(m.unitVar).not.toMatch(/wdth['"]?\s+1[1-9]\d/);
    expect(m.unitColor).toBe(await token(page, 'muted'));
    expect(m.align).toBe('baseline');
    expect(Math.abs(m.valueBottom - m.unitBottom)).toBeLessThan(m.valueSize * 0.3);
  });
}

// ── 4. CTA et pas à pas (DESIGN §5.5) ──
for (const [w, h] of [[320, 568], [390, 844]] as const) {
  test(`CTA Ajouter 52 px 17/600 et pas à pas 44 px --s1, ${w} × ${h}`, async ({ page }) => {
    await page.setViewportSize({ width: w, height: h });
    await scenario(page);
    await page.getByRole('button', { name: 'Ajouter une autre boisson ou voir son effet' }).click();
    await page.waitForTimeout(450);
    await page.locator('.add__drink').first().click(); // un CTA actif est en --accent
    const cta = page.locator('.add__cta');
    await expect(cta).toBeVisible();
    const m = await page.evaluate(() => {
      const cs = (sel: string) => {
        const el = document.querySelector(sel)!;
        const s = getComputedStyle(el);
        const r = el.getBoundingClientRect();
        return { w: r.width, h: r.height, bottom: r.bottom, bg: s.backgroundColor, color: s.color, size: s.fontSize, weight: s.fontWeight };
      };
      return { cta: cs('.add__cta'), step: cs('.add__step'), hour: cs('.add__hour'), sheet: document.querySelector('.sheet')!.getBoundingClientRect().bottom, vh: innerHeight };
    });
    expect(m.cta.h).toBe(52);
    expect(m.cta.size).toBe('17px');
    expect(m.cta.weight).toBe('600');
    expect(m.cta.bg).toBe(await token(page, 'accent'));
    expect(m.cta.color).toBe(await token(page, 'on-accent'));
    expect(m.cta.bottom).toBeLessThanOrEqual(m.vh); // le CTA de 52 px tient encore à 320 × 568
    expect(m.step.w).toBe(44);
    expect(m.step.h).toBe(44);
    expect(m.step.bg).toBe(await token(page, 's1'));
    expect(m.hour.size).toBe('17px');
    expect(m.hour.weight).toBe('600');
    if (SHOTS) await page.screenshot({ path: `${SHOTS}/rendu-add-${w}x${h}.png` });
  });
}

test('Modifier : pas à pas 44 px --s1, valeur 17/600, Terminé 17/600', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 });
  await scenario(page);
  await page.locator('.recent__row').first().click();
  await page.waitForTimeout(450);
  const m = await page.evaluate(() => {
    const b = document.querySelector('.edit__stepper button')!;
    const v = document.querySelector('.edit__stepper > span')!;
    const d = document.querySelector('.edit__done')!;
    const r = b.getBoundingClientRect();
    return { w: r.width, h: r.height, bg: getComputedStyle(b).backgroundColor, vs: getComputedStyle(v).fontSize, vw: getComputedStyle(v).fontWeight, ds: getComputedStyle(d).fontSize, dw: getComputedStyle(d).fontWeight, dh: d.getBoundingClientRect().height };
  });
  expect(m).toMatchObject({ w: 44, h: 44, vs: '17px', vw: '600', ds: '17px', dw: '600' });
  expect(m.bg).toBe(await token(page, 's1'));
  expect(m.dh).toBeGreaterThanOrEqual(52);
});

test('Coucher : pas à pas 44 px --s1, valeur 17/600', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 });
  await scenario(page);
  await page.getByRole('button', { name: /^Au coucher/ }).click();
  await page.waitForTimeout(450);
  const m = await page.evaluate(() => {
    const b = document.querySelector('.stepper button')!;
    const v = document.querySelector('.stepper__value')!;
    const r = b.getBoundingClientRect();
    return { w: r.width, h: r.height, bg: getComputedStyle(b).backgroundColor, vs: getComputedStyle(v).fontSize, vw: getComputedStyle(v).fontWeight };
  });
  expect(m).toMatchObject({ w: 44, h: 44, vs: '17px', vw: '600' });
  expect(m.bg).toBe(await token(page, 's1'));
});

// ── 5. En-tête de feuille collé en haut pendant le défilement ──
for (const [w, h] of [[320, 568], [390, 844]] as const) {
  test(`en-tête de feuille fixe pendant le défilement, ${w} × ${h}`, async ({ page }) => {
    await page.setViewportSize({ width: w, height: h });
    await scenario(page);
    await page.getByRole('button', { name: 'Réglages', exact: true }).click();
    await page.waitForTimeout(450);
    const read = () => page.evaluate(() => {
      const body = document.querySelector('.sheet__body')!;
      const head = document.querySelector('.sheet__header')!.getBoundingClientRect();
      return { top: head.top, bottom: head.bottom, scrollTop: body.scrollTop, max: body.scrollHeight - body.clientHeight };
    });
    const before = await read();
    expect(before.max).toBeGreaterThan(50); // la feuille déborde bien : il y a de quoi défiler
    await page.locator('.sheet__body').evaluate((el) => { el.scrollTop = el.scrollHeight; });
    const after = await read();
    expect(after.scrollTop).toBeGreaterThan(before.scrollTop);
    expect(after.top).toBe(before.top);
    expect(after.bottom).toBe(before.bottom);
  });
}

// ── 6. Repli de police : Mona Sans bloquée, rien ne déborde ──
for (const [w, h] of [[320, 568], [390, 844], [1440, 900]] as const) {
  test(`sans le woff2, mise en page intacte en ${w} × ${h}`, async ({ page }) => {
    await page.route('**/*.woff2', (r) => r.abort());
    await page.setViewportSize({ width: w, height: h });
    await scenario(page);
    const m = await page.evaluate(async () => {
      await document.fonts.ready;
      const s = document.querySelector('.screen')!;
      const card = document.querySelector('.chart-card')!.getBoundingClientRect();
      const svg = document.querySelector('.dither-chart svg')!.getBoundingClientRect();
      const title = document.querySelector('.header__title')!;
      return {
        loaded: [...document.fonts].filter((f) => f.status === 'loaded').length,
        sh: s.scrollHeight, ch: s.clientHeight, doc: document.documentElement.scrollHeight, vh: innerHeight, docW: document.documentElement.scrollWidth, vw: innerWidth,
        cutX: title.scrollWidth > title.clientWidth, valueH: document.querySelector('.chart-card__mg')!.getBoundingClientRect().height,
        svgRight: svg.right, cardRight: card.right, family: getComputedStyle(document.body).fontFamily,
      };
    });
    expect(m.loaded).toBe(0); // la police est bien absente : on mesure le repli
    expect(m.family).toMatch(/system-ui/);
    expect(m.sh).toBeLessThanOrEqual(m.ch);
    expect(m.doc).toBeLessThanOrEqual(m.vh);
    expect(m.docW).toBeLessThanOrEqual(m.vw);
    expect(m.cutX).toBe(false);
    expect(m.valueH).toBeLessThan(100);
    expect(m.svgRight).toBeLessThanOrEqual(m.cardRight);
    if (SHOTS) await page.screenshot({ path: `${SHOTS}/rendu-repli-${w}x${h}.png` });
  });
}

// ── 7. Lancement : grain Diffusion 28 × 28 (DESIGN §1.3) ──
test.describe('lancement', () => {
  test.use({ viewport: { width: 390, height: 844 }, skipLaunch: false });
  test('le grain du lancement est la version Diffusion, jamais sous 96 px', async ({ page }) => {
    await page.addInitScript(() => sessionStorage.removeItem('dose-launched'));
    await page.goto('/');
    const mark = page.locator('.launch__mark');
    await expect(mark).toBeVisible();
    const size = (await mark.boundingBox())!.width;
    expect(size).toBeGreaterThanOrEqual(96);
    // toutes les cellules sont posées avant FLY_AT (1 480 ms) : on lit le dessin entre les deux
    await page.waitForTimeout(1150);
    const d = (await page.locator('.launch__px path').getAttribute('d'))!;
    const squares = [...d.matchAll(/M[\d.]+ [\d.]+h([\d.]+)v/g)];
    expect(squares).toHaveLength(beanCells('diffusion').length);
    expect(beanCells('diffusion').length).not.toBe(beanCells('full').length);
    // pixel de 0,88 cellule de la grille 28 × 28 (pas de la grille 24)
    expect(Number(squares[0]![1])).toBeCloseTo((size / 28) * 0.88, 0);
  });
});
