/// <reference types="vitest/config" />
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';
import { readFileSync } from 'node:fs';

const pkg = JSON.parse(readFileSync('./package.json', 'utf-8')) as { version: string };

export default defineConfig({
  define: { __APP_VERSION__: JSON.stringify(pkg.version) },
  resolve: { alias: { '@': '/src' } },
  plugins: [
    react(),
    VitePWA({
      // prompt : une nouvelle version attend l'accord (toast « Recharger »), jamais de rechargement imposé
      registerType: 'prompt',
      includeAssets: ['favicon.svg', 'favicon-32.png', 'favicon-16.png', 'apple-touch-icon.png'],
      manifest: {
        name: 'tadose',
        short_name: 'tadose',
        description: 'Vois ce que tu bois.',
        lang: 'fr',
        categories: ['health', 'lifestyle'],
        display: 'standalone',
        start_url: '/',
        scope: '/',
        background_color: '#0D0A08',
        theme_color: '#0D0A08',
        // PNG seulement : iOS élit un SVG « sizes: any » sans le rastériser (leçon de zoned)
        icons: [
          { src: 'icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
          { src: 'icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,ico,png,svg,woff2}'],
        // l'image de partage ne sert qu'aux réseaux : pas dans le cache hors ligne
        globIgnores: ['og.png'],
        cleanupOutdatedCaches: true,
        navigateFallback: '/index.html',
        // ni skipWaiting ni clientsClaim : seule l'action « Recharger » active une nouvelle version
      },
    }),
  ],
  // les tests de journée et de changement d'heure supposent l'heure de Paris, CI comprise (UTC)
  test: { env: { TZ: 'Europe/Paris' }, include: ['src/**/*.test.ts', 'scripts/**/*.test.ts'] },
});
