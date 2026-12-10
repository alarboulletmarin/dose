import { expect, test } from './test';

const formats = [[320, 568], [375, 553], [375, 667], [390, 844], [430, 932], [820, 1180], [1280, 800], [1440, 900]] as const;

for (const [width, height] of formats) for (const colorScheme of ['light', 'dark'] as const) {
  test(`${width} × ${height} ${colorScheme}: dock decoration and text clearance`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.emulateMedia({ colorScheme });
    await page.clock.install({ time: new Date(2026, 11, 4, 14, 20) });
    await page.goto('/');
    await expect(page.locator('.dock')).toBeVisible();
    const plume = page.locator('.dock-plume');
    if (width >= 1024) {
      await expect(plume).toHaveCount(0);
      expect(await page.locator('.dock').evaluate(el => getComputedStyle(el, '::before').display)).toBe('none');
      if (process.env.SHOTS_DIR) await page.screenshot({ path: `${process.env.SHOTS_DIR}/dock-${width}-${height}-${colorScheme}.png` });
    } else {
      await expect(plume).toHaveCSS('opacity', '1');
      await expect(plume).toHaveAttribute('aria-hidden', 'true');
      await expect(plume).toHaveCSS('pointer-events', 'none');
      await expect(plume).toHaveCSS('height', '57px');
      await expect(plume.locator('path')).toHaveCount(1);
      expect(await page.locator('.dock').evaluate(el => getComputedStyle(el, '::before').backgroundImage)).toContain('data:image/svg+xml');
      for (let i = 0; i < 4; i++) await page.locator('.dock__shortcut').first().click();
      await expect(plume).toHaveCSS('opacity', '0');
      await page.clock.runFor(6000);
      await expect(plume).toHaveCSS('opacity', '1');
      // pas de trame sous du texte : là où un texte croise le panache, c'est le texte qui est dessus
      const covered = await page.evaluate(() => {
        const svg = document.querySelector<SVGElement>('.dock-plume')!;
        const p = svg.getBoundingClientRect();
        svg.style.pointerEvents = 'auto';
        // textes, et cartes entières (Coucher, prises) : le panache passe dessous
        const leaves = [...document.querySelectorAll('.screen *')].filter((el) => !el.closest('.dock') && (el.matches('.card, .bed-row') || [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent!.trim())));
        const bad: string[] = [];
        let crossing = 0;
        for (const el of leaves) {
          const r = el.getBoundingClientRect();
          const top = Math.max(p.top, r.top);
          const bottom = Math.min(p.bottom, r.bottom);
          if (bottom <= top || r.width === 0) continue;
          crossing++;
          const hit = document.elementFromPoint(r.left + r.width / 2, (top + bottom) / 2);
          if (hit && hit.closest('.dock-plume')) bad.push(el.textContent!.trim());
        }
        svg.style.pointerEvents = '';
        return { bad, crossing };
      });
      expect(covered.bad).toEqual([]);
      if (process.env.SHOTS_DIR) await page.screenshot({ path: `${process.env.SHOTS_DIR}/dock-${width}-${height}-${colorScheme}.png` });
      const path = await plume.locator('path').getAttribute('d');
      await page.clock.runFor(1000);
      await expect(plume.locator('path')).toHaveAttribute('d', path!);
    }
  });
}

test('picked time hides the plume, returning to now restores it; reduced motion is instant', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  const plume = page.locator('.dock-plume');
  await expect(plume).toHaveCSS('transition-duration', '0s');
  await page.getByRole('slider', { name: 'Choisir une heure sur la courbe' }).focus();
  await page.keyboard.press('ArrowLeft');
  await expect(page.locator('.dock__band')).toBeVisible();
  await expect(plume).toHaveCSS('opacity', '0');
  await page.locator('.dock__now').click();
  await expect(plume).toHaveCSS('opacity', '1');
});
