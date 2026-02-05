import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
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
