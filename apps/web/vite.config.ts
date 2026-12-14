import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';
import { staticHeaders } from './scripts/static-headers.ts';
import { BRAND, BRAND_COLORS, brandHtml } from './src/brand/index.ts';

/** Optional parts of jsPDF that the app never calls (ADR-0019): an empty module instead. */
const unusedPdfPart = fileURLToPath(new URL('src/ui/pdf/unused-part.ts', import.meta.url));

export default defineConfig({
  resolve: {
    alias: {
      html2canvas: unusedPdfPart,
      canvg: unusedPdfPart,
      dompurify: unusedPdfPart,
    },
  },
  build: {
    rolldownOptions: {
      output: {
        // Libraries change rarely, the app often: separate chunks stay cached across releases.
        codeSplitting: {
          groups: [
            {
              name: 'react',
              test: /node_modules[\\/](react|react-dom|react-router|scheduler|cookie-es|@remix-run)[\\/]/,
            },
            { name: 'data', test: /node_modules[\\/](dexie|dexie-react-hooks|zod)[\\/]/ },
          ],
        },
      },
    },
  },
  plugins: [
    react(),
    tailwindcss(),
    {
      // The name in `<title>` and the Home Screen title comes from `src/brand` (ADR-0039).
      name: 'brand-html',
      transformIndexHtml: brandHtml,
    },
    staticHeaders(new URL('public/_headers', import.meta.url)),
    VitePWA({
      // A calm hint instead of a silent swap under the hands of the person (ADR-0041).
      registerType: 'prompt',
      // The app registers the worker itself (`app/service-worker-update.ts`, ADR-0041).
      injectRegister: false,
      workbox: {
        // The very first worker takes the open page at once, so the app works offline without a
        // reload. An update still waits for the tap (no `skipWaiting`, ADR-0041).
        clientsClaim: true,
        // Everything the app needs is precached, so it works in a cellar without reception.
        globPatterns: ['**/*.{js,mjs,css,html,svg,png,woff2,webmanifest}'],
      },
      manifest: {
        name: BRAND.name,
        short_name: BRAND.shortName,
        description: 'Lager, Rezepte, Speisekarte und Zahlen der Küche an einem Ort.',
        lang: 'de-CH',
        display: 'standalone',
        // iPhone, iPad upright and on its side, and the browser: no orientation is forced.
        orientation: 'any',
        categories: ['business', 'food', 'productivity'],
        // Long press on the app icon (Android, desktop): the three things a kitchen does most
        // (after Rettich ADR-0094). iOS does not offer manifest shortcuts.
        shortcuts: [
          { name: 'Wareneingang', short_name: 'Eingang', url: '/stock/receive' },
          { name: 'Abschreiben', short_name: 'Abschreiben', url: '/stock/waste' },
          { name: 'Temperatur erfassen', short_name: 'Temperatur', url: '/haccp' },
        ],
        start_url: '/',
        scope: '/',
        theme_color: BRAND_COLORS.groundLight,
        background_color: BRAND_COLORS.groundLight,
        icons: [
          { src: 'icon.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'any' },
          { src: 'icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
          {
            src: 'icon-maskable-512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'maskable',
          },
        ],
      },
    }),
  ],
});
