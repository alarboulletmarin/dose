// Rend promo/og.html en public/og.png (1200 × 630) : node promo/render.mjs
import { chromium } from '@playwright/test';
import { fileURLToPath } from 'node:url';
const b = await chromium.launch({ channel: 'chrome' });
const page = await b.newPage({ viewport: { width: 1200, height: 630 } });
await page.goto(new URL('og.html', import.meta.url).href);
await page.evaluate(() => document.fonts.ready);
await page.screenshot({ path: fileURLToPath(new URL('../public/og.png', import.meta.url)) });
await b.close();
