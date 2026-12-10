import { defineConfig } from '@playwright/test';

// les tests construisent leurs dates côté Node : même fuseau que le navigateur (timezoneId), sinon 14h20 devient 15h20 sur une CI en UTC
process.env.TZ = 'Europe/Paris';

export default defineConfig({
  testDir: 'e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  // le service worker n'existe qu'en build de production
  webServer: { command: 'pnpm build && pnpm preview --port 4173 --strictPort', url: 'http://localhost:4173', reuseExistingServer: !process.env.CI },
  use: { baseURL: 'http://localhost:4173', channel: 'chrome', timezoneId: 'Europe/Paris', locale: 'fr-FR' },
});
