import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  plugins: [react(), VitePWA({
    registerType: 'autoUpdate',
    manifest: {
      name: 'ARIHANT SALES', short_name: 'ARIHANT', description: 'Wholesale payal ordering',
      start_url: '/', display: 'standalone', background_color: '#FBF8F1', theme_color: '#1a1208',
      icons: [{ src: '/icon-192.png', sizes: '192x192', type: 'image/png' },
              { src: '/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any maskable' }] },
    // Supabase traffic (orders, sessions, customer data) is never cached by the service worker.
    workbox: { navigateFallback: '/index.html', runtimeCaching: [{ urlPattern: ({ url }) => url.hostname.endsWith('.supabase.co'), handler: 'NetworkOnly' }] },
  })],
});
