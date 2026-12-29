import { defineConfig } from 'vite';
import { svelte } from '@sveltejs/vite-plugin-svelte';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  // Relative Pfade, damit die App auf GitHub Pages in einem Unterordner laufen kann
  base: './',
  plugins: [
    svelte(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['icon-192.png', 'icon-512.png'],
      manifest: {
        name: "Destiny's Closet",
        short_name: "Closet",
        description: 'Digitaler Kleiderschrank',
        lang: 'de',
        start_url: './',
        scope: './',
        display: 'standalone',
        orientation: 'any',
        background_color: '#f5efe6',
        theme_color: '#f5efe6',
        icons: [
          { src: 'icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' }
        ]
      },
      workbox: {
        globPatterns: ['**/*.{js,mjs,css,html,png,svg,ico,webmanifest}'],
        maximumFileSizeToCacheInBytes: 3 * 1024 * 1024,
        // Model for background removal: downloaded once, then available offline
        runtimeCaching: [
          {
            urlPattern: /^https:\/\/staticimgly\.com\//,
            handler: 'CacheFirst',
            options: {
              cacheName: 'background-removal-model',
              cacheableResponse: { statuses: [200] }
            }
          }
        ]
      }
    })
  ]
});
