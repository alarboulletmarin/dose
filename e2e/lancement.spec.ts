import { expect, test, type Page } from './test';

// DESIGN §8.1 : chronologie mesurée dans la page (performance.now), sans horloge simulée.
const SHOTS = process.env.SHOTS_DIR;
test.use({ viewport: { width: 390, height: 844 }, locale: 'fr-FR', skipLaunch: false });

type Marks = { start?: number; enter?: number; live?: number; end?: number; lastD?: string; lastAt?: number };

async function record(page: Page) {
  await page.addInitScript(() => {
    sessionStorage.removeItem('dose-launched');
    const marks: Record<string, number | string> = {};
    (window as unknown as { __marks: typeof marks }).__marks = marks;
    new MutationObserver(() => {
      const now = performance.now();
      const launch = document.querySelector('.launch');
      if (launch && marks.start === undefined) marks.start = now;
      if (launch) {
        const d = launch.querySelector('.launch__px path')?.getAttribute('d');
        if (d) { marks.lastD = d; marks.lastAt = now; }
        if (launch.hasAttribute('data-live') && marks.live === undefined) marks.live = now;
      }
      if (document.querySelector('[data-launch="enter"]') && marks.enter === undefined) marks.enter = now;
      if (marks.start !== undefined && !launch && marks.end === undefined) marks.end = now;
    }).observe(document, { subtree: true, childList: true, attributes: true });
  });
}
const marks = (page: Page) => page.evaluate(() => (window as unknown as { __marks: Marks }).__marks);

test('le lancement dure 2,5 s au plus ; les touchers ne passent qu\'à partir de 1 700 ms ; l\'app entre dès 1 520 ms', async ({ page }) => {
  await record(page);
  await page.goto('/');
  const launch = page.locator('.launch');
  await expect(launch).toBeVisible();
  await expect(page.locator('.launch__px path')).toHaveAttribute('d', /M/);
  // avant 1 700 ms : app sous le voile, en attente, inerte
  await page.waitForTimeout(700);
  await expect(page.locator('[data-launch="wait"]')).toBeAttached();
  expect(await page.locator('[data-launch]').evaluate((el) => el.hasAttribute('inert'))).toBe(true);
  expect(await page.locator('.header').evaluate((el) => getComputedStyle(el).opacity)).toBe('0');
  expect(await page.locator('.chart-card .dither-chart > svg').first().evaluate((el) => getComputedStyle(el).clipPath)).toMatch(/inset\(0px 100% 0px 0px\)/);
  if (SHOTS) await page.screenshot({ path: `${SHOTS}/lancement-0700.png` });
  // un toucher sur le dock ne fait rien
  const dock = (await page.locator('.dock__shortcut').first().boundingBox())!;
  await page.mouse.click(dock.x + dock.width / 2, dock.y + dock.height / 2);
  await expect(page.locator('.toast')).toHaveCount(0);
  await expect(launch).toHaveAttribute('data-live', '1', { timeout: 2000 });
  if (SHOTS) await page.screenshot({ path: `${SHOTS}/lancement-1700.png` });
  // dès 1 700 ms : le toucher passe, le lancement dure encore
  await expect(launch).toBeVisible();
  await page.getByRole('button', { name: /^Ajouter Espresso/ }).click();
  await expect(page.locator('.toast')).toBeVisible();
  await expect(launch).toHaveCount(0, { timeout: 1500 });
  const m = await marks(page);
  expect(m.enter! - m.start!).toBeGreaterThan(1450);
  expect(m.enter! - m.start!).toBeLessThan(1700);
  expect(m.live! - m.start!).toBeGreaterThanOrEqual(1650);
  expect(m.live! - m.start!).toBeLessThan(1900);
  expect(m.end! - m.start!).toBeLessThanOrEqual(2500);
  expect(m.end! - m.start!).toBeGreaterThan(2350);
  // les blocs ont fini d'entrer
  expect(await page.locator('.header').evaluate((el) => getComputedStyle(el).opacity)).toBe('1');
  await expect(page.locator('[data-launch]')).toHaveCount(0);
});

test('les pixels finissent dans la courbe, jamais hors de la carte du graphique', async ({ page }) => {
  await record(page);
  await page.goto('/');
  await expect(page.locator('.launch')).toHaveCount(0, { timeout: 4000 });
  const m = await marks(page);
  // dernière image du vol : tous les pixels sont posés dans les cellules de la courbe
  expect(m.end! - m.lastAt!).toBeLessThan(80);
  const svg = (await page.locator('.chart-card .dither-chart > svg').first().boundingBox())!;
  const squares = [...String(m.lastD).matchAll(/M([\d.]+) ([\d.]+)h([\d.]+)/g)].map((s) => ({ x: +s[1]!, y: +s[2]!, size: +s[3]! }));
  expect(squares.length).toBeGreaterThan(150);
  const cell = svg.width / 96;
  for (const s of squares) {
    expect(s.size).toBeCloseTo(cell * 0.8, 0);
    expect(s.x).toBeGreaterThanOrEqual(svg.x - 1);
    expect(s.x + s.size).toBeLessThanOrEqual(svg.x + svg.width + 1);
    expect(s.y).toBeGreaterThanOrEqual(svg.y - 1);
    expect(s.y + s.size).toBeLessThanOrEqual(svg.y + svg.height + 1);
  }
});

test.describe('mouvement réduit', () => {
  test.use({ reducedMotion: 'reduce' });
  test('grain et nom en place, fondu de 300 ms après 1,1 s, pas d\'entrée par blocs', async ({ page }) => {
    await record(page);
    await page.goto('/');
    const launch = page.locator('.launch');
    await expect(launch).toBeVisible();
    await expect(page.locator('.launch__px path')).toHaveAttribute('d', /M/);
    expect(await page.locator('.launch__word').evaluate((el) => getComputedStyle(el).opacity)).toBe('1');
    expect(await page.locator('.header').evaluate((el) => getComputedStyle(el).opacity)).toBe('1');
    expect(await page.locator('[data-launch]').evaluate((el) => el.getAttribute('data-launch'))).toBe('wait');
    await expect(launch).toHaveAttribute('data-fade', '1', { timeout: 2000 });
    await expect(launch).toHaveCount(0, { timeout: 1000 });
    const m = await marks(page);
    expect(m.end! - m.start!).toBeGreaterThan(1350);
    expect(m.end! - m.start!).toBeLessThan(1700);
  });
});

// données lentes (3 s) : le lancement ne les attend pas, il finit dans ses 2,5 s
for (const reduced of [false, true]) {
  test(`données lentes${reduced ? ', mouvement réduit' : ''} : fin en 2,5 s au plus`, async ({ page }) => {
    if (reduced) await page.emulateMedia({ reducedMotion: 'reduce' });
    await record(page);
    await page.addInitScript(() => {
      const get = IDBObjectStore.prototype.get;
      IDBObjectStore.prototype.get = function (key) {
        const req = get.call(this, key);
        const on = Object.getOwnPropertyDescriptor(IDBRequest.prototype, 'onsuccess')!;
        let cb: ((e: Event) => void) | null = null;
        on.set!.call(req, (e: Event) => setTimeout(() => cb?.(e), 3000));
        Object.defineProperty(req, 'onsuccess', { set: (f) => (cb = f), get: () => cb });
        return req;
      };
    });
    await page.goto('/');
    await expect(page.locator('.launch')).toHaveCount(0, { timeout: 3500 });
    const m = await marks(page);
    expect(m.end! - m.start!).toBeLessThanOrEqual(2500);
  });
}
