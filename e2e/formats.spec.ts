import { expect, test, type Page } from './test';

const at = new Date(2026, 11, 4, 14, 20);

async function open(page: Page) {
  await page.clock.install({ time: at });
  await page.goto('/');
  await page.clock.runFor(2600);
  await expect(page.locator('.launch')).toHaveCount(0);
  await expect(page.locator('.screen')).toBeVisible();
}

for (const [width, height] of [[768, 1024], [1024, 768], [1280, 800], [1440, 900]] as const) {
  test(`format ${width} × ${height} : zéro scroll et cartes sans chevauchement`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await open(page);
    expect(await page.locator('.screen').evaluate((el) => ({
      vertical: el.scrollHeight <= el.clientHeight,
      horizontal: el.scrollWidth <= el.clientWidth,
      document: document.documentElement.scrollHeight <= innerHeight,
    }))).toEqual({ vertical: true, horizontal: true, document: true });
    if (process.env.SHOTS_DIR) await page.screenshot({ path: `${process.env.SHOTS_DIR}/formats-${width}.png` });
    const selectors = ['.header', '.chart-card', '.bed-row', '.recent', width >= 1024 ? '.add-panel' : '.dock'];
    const boxes = await Promise.all(selectors.map((s) => page.locator(s).boundingBox()));
    for (const box of boxes) {
      expect(box).not.toBeNull();
      expect(box!.y).toBeGreaterThanOrEqual(0);
      expect(box!.y + box!.height).toBeLessThanOrEqual(height);
      expect(box!.x + box!.width).toBeLessThanOrEqual(width);
    }
    for (let i = 0; i < boxes.length; i++) {
      for (let j = i + 1; j < boxes.length; j++) {
        const a = boxes[i]!;
        const b = boxes[j]!;
        const overlap = Math.min(a.x + a.width, b.x + b.width) - Math.max(a.x, b.x) > 1
          && Math.min(a.y + a.height, b.y + b.height) - Math.max(a.y, b.y) > 1;
        expect(overlap).toBe(false);
      }
    }
  });
}

test('le panneau permanent ajoute une boisson et les dialogues restent centrés', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await open(page);
  await page.locator('.add-panel .add__drink[data-drink="esp"]').click();
  await page.locator('.add-panel .add__cta').click();
  await expect(page.locator('.recent__row')).toHaveCount(1);
  await expect(page.locator('.add-panel')).toBeVisible();
  await page.getByRole('button', { name: 'Réglages', exact: true }).click();
  const dialog = page.getByRole('dialog');
  await expect(dialog).toBeVisible();
  const box = (await dialog.boundingBox())!;
  expect(box.width).toBe(640);
  expect(Math.abs(box.x + box.width / 2 - 640)).toBeLessThan(1);
  await expect(dialog).toHaveCSS('transform', 'none');
});

test.describe('mobile', () => {
  test.use({ viewport: { width: 390, height: 844 }, locale: 'fr-FR', skipLaunch: false });

  test('le lancement disparaît après le chargement, une seule fois par session', async ({ page }) => {
    await page.clock.install({ time: at });
    await page.goto('/');
    await expect(page.locator('.launch')).toBeVisible();
    await page.clock.runFor(2600);
    await expect(page.locator('.launch')).toHaveCount(0);
    await page.reload();
    await expect(page.locator('.screen')).toBeVisible();
    await expect(page.locator('.launch')).toHaveCount(0);
  });

  test('mouvement réduit : lancement, ajout, badge et feuille sans animation', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.clock.install({ time: at });
    await page.goto('/');
    await expect(page.locator('.launch')).toBeVisible();
    await expect(page.locator('.launch rect').first()).toHaveCSS('animation-name', 'none');
    await page.clock.runFor(1200);
    await expect(page.locator('.launch')).toHaveCount(0);
    await page.getByRole('button', { name: /^Ajouter Espresso/ }).click();
    await page.getByRole('button', { name: 'Réglages', exact: true }).click();
    await expect(page.getByRole('dialog')).toBeVisible();
    // sauf les toasts : en mouvement réduit le fondu reste (DESIGN §5.4)
    expect(await page.evaluate(() => Array.from(document.querySelectorAll('*')).filter((el) => !el.closest('.toast')).every((el) => {
      const css = getComputedStyle(el);
      // on garde les fondus d'opacité (décision V4-1) : plus aucun déplacement animé
      return css.animationName === 'none' && css.transitionProperty.split(',').every((s) => ['opacity', 'visibility'].includes(s.trim()));
    }))).toBe(true);
  });
});

test.describe('English', () => {
  test.use({ locale: 'en-US', viewport: { width: 1280, height: 800 } });
  test('translated screens and twelve-hour clock', async ({ page }) => {
    await open(page);
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
    await expect(page.locator('.add__hour')).toHaveText(/2:20 pm/i);
    const noKeys = async () => {
      const text = await page.locator('body').innerText();
      expect(text).not.toMatch(/\b(?:app|header|read|bed|intakes|dock|add|sheet|settings|learn|sources|legal|footer|news|toast)\.[a-zA-Z][\w.]*/);
    };
    await noKeys();
    await page.locator('.add-panel .add__drink[data-drink="esp"]').click();
    await noKeys();
    await page.getByRole('button', { name: 'Settings', exact: true }).click();
    await expect(page.getByRole('dialog')).toBeVisible();
    await noKeys();
    for (const name of ['Learn', 'Legal notice and credits']) {
      await page.keyboard.press('Escape');
      await page.getByRole('button', { name, exact: true }).first().click();
      await expect(page.getByRole('dialog')).toBeVisible();
      await noKeys();
    }
  });
});

for (const [width, height] of [[390, 844], [320, 568]] as const) {
  for (const colorScheme of ['light', 'dark'] as const) {
    test(`capture ${width} × ${height} ${colorScheme}`, async ({ page }) => {
      await page.setViewportSize({ width, height });
      await page.emulateMedia({ colorScheme });
      await open(page);
      if (process.env.SHOTS_DIR) await page.screenshot({ path: `${process.env.SHOTS_DIR}/formats-${width}-${colorScheme}.png` });
    });
  }
}
