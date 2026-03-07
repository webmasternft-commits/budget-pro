import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      injectRegister: null, // Désactive l'injection auto pour éviter le blocage du rendu
      includeAssets: ['favicon.svg', 'robots.txt', 'og-image.jpg', 'mascots/tiger/logo/logobudgetpro.png', 'mascots/tiger/logo/logobudgetpromascote.png'],
      manifest: false, // On utilise le site.webmanifest existant
      workbox: {
        // Fichiers à pré-cacher
        globPatterns: ['**/*.{js,css,html,ico,png,svg,woff2}'],
        // Les images tigres/OG sont lourdes et restent servies en réseau (cache HTTP normal)
        globIgnores: ['**/mascots/tiger/**', '**/og/outils-*.png', '**/og/landing.png', '**/landing/banners/**'],
        // Stratégies de cache runtime
        runtimeCaching: [
          {
            // API calls - Network first (toujours les dernières données)
            urlPattern: /^https:\/\/.*\/api\/.*/i,
            handler: 'NetworkFirst',
            options: {
              cacheName: 'api-cache',
              expiration: {
                maxEntries: 100,
                maxAgeSeconds: 60 * 60 // 1 heure
              },
              networkTimeoutSeconds: 10,
              cacheableResponse: {
                statuses: [0, 200]
              }
            }
          },
          {
            // Google Fonts stylesheets
            urlPattern: /^https:\/\/fonts\.googleapis\.com\/.*/i,
            handler: 'StaleWhileRevalidate',
            options: {
              cacheName: 'google-fonts-stylesheets',
              expiration: {
                maxEntries: 10,
                maxAgeSeconds: 60 * 60 * 24 * 365 // 1 an
              }
            }
          },
          {
            // Google Fonts webfont files
            urlPattern: /^https:\/\/fonts\.gstatic\.com\/.*/i,
            handler: 'CacheFirst',
            options: {
              cacheName: 'google-fonts-webfonts',
              expiration: {
                maxEntries: 30,
                maxAgeSeconds: 60 * 60 * 24 * 365 // 1 an
              },
              cacheableResponse: {
                statuses: [0, 200]
              }
            }
          },
          {
            // Font Awesome CDN
            urlPattern: /^https:\/\/cdnjs\.cloudflare\.com\/.*/i,
            handler: 'CacheFirst',
            options: {
              cacheName: 'cdn-cache',
              expiration: {
                maxEntries: 20,
                maxAgeSeconds: 60 * 60 * 24 * 30 // 30 jours
              },
              cacheableResponse: {
                statuses: [0, 200]
              }
            }
          },
          {
            // Images Unsplash (blog)
            urlPattern: /^https:\/\/images\.unsplash\.com\/.*/i,
            handler: 'CacheFirst',
            options: {
              cacheName: 'images-cache',
              expiration: {
                maxEntries: 60,
                maxAgeSeconds: 60 * 60 * 24 * 7 // 7 jours
              },
              cacheableResponse: {
                statuses: [0, 200]
              }
            }
          }
        ]
      }
    })
  ],
  server: {
    port: 5173,
    open: true
  },
  build: {
    // Optimisations de production
    target: 'es2020',
    minify: 'esbuild',
    rollupOptions: {
      output: {
        // Code splitting manuel pour réduire le bundle principal
        manualChunks(id) {
          // Séparer React core
          if (id.includes('node_modules/react-dom')) {
            return 'vendor-react-dom';
          }
          if (id.includes('node_modules/react/') || id.includes('node_modules/scheduler')) {
            return 'vendor-react';
          }
          // Séparer React Router
          if (id.includes('node_modules/react-router') || id.includes('node_modules/@remix-run')) {
            return 'vendor-router';
          }
          // Séparer Stripe (chargé uniquement si paiement)
          if (id.includes('node_modules/@stripe')) {
            return 'vendor-stripe';
          }
          // Séparer jspdf (chargé uniquement pour export PDF)
          if (id.includes('node_modules/jspdf')) {
            return 'vendor-pdf';
          }
          // Séparer axios
          if (id.includes('node_modules/axios')) {
            return 'vendor-axios';
          }
          // Séparer i18n
          if (id.includes('node_modules/i18next') || id.includes('node_modules/react-i18next')) {
            return 'vendor-i18n';
          }
          // Séparer librairies utilitaires lourdes liées au rendu/export
          if (id.includes('node_modules/html2canvas') || id.includes('node_modules/dompurify')) {
            return 'vendor-dom-utils';
          }
        }
      }
    },
    // Augmenter le seuil d'avertissement
    chunkSizeWarningLimit: 600
  },
  // Optimisations des dépendances
  optimizeDeps: {
    include: ['react', 'react-dom', 'react-router-dom', 'axios']
  },
  // Supprimer les console.log en production
  esbuild: {
    drop: ['console', 'debugger']
  }
})
