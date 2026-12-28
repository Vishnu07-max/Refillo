import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.svg'],
      manifest: {
        name: 'REFILLO — Smart Stock. Simple Dukaan.',
        short_name: 'REFILLO',
        description:
          'Offline-first inventory and stock management for Indian Kirana shops, chemists, hardware and stationery stores.',
        start_url: '/dashboard',
        scope: '/',
        theme_color: '#075B42',
        background_color: '#FFF5DC',
        display: 'standalone',
        icons: [
          {
            src: 'favicon.svg',
            sizes: 'any',
            type: 'image/svg+xml',
            purpose: 'any maskable',
          },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,woff2,woff}'],
        navigateFallback: 'index.html',
      },
    }),
  ],
});
