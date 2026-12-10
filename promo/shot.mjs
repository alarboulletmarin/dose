// Capture réelle de l'écran pour l'image de partage : node promo/shot.mjs (preview sur :4180)
import { chromium } from '@playwright/test';
const b = await chromium.launch({ channel: 'chrome' });
const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, colorScheme: 'dark', locale: 'fr-FR', timezoneId: 'Europe/Paris', reducedMotion: 'reduce' });
const page = await ctx.newPage();
await page.clock.install({ time: new Date(2026, 11, 4, 8, 0) });
await page.goto(process.env.URL ?? 'http://localhost:4180/');
await page.clock.runFor(4000);
await page.getByRole('button', { name: /^Passer/ }).first().click({ timeout: 3000 }).catch(() => {});
await page.getByRole('button', { name: /^Ajouter Espresso/ }).click();
await page.clock.runFor(150 * 60_000);
await page.getByRole('button', { name: /^Ajouter Double/ }).click();
await page.clock.runFor(230 * 60_000);
await page.mouse.click(5, 5);
await page.clock.runFor(10_000);
await page.locator('.chart-card').screenshot({ path: 'promo/shots/chart-dark.png' });
await b.close();
