import React from 'react'
import ReactDOM from 'react-dom/client'
import { HelmetProvider } from 'react-helmet-async'
import { initSentry } from './lib/sentry'
import App from './App.jsx'
import { AuthProvider } from './context/AuthContext.jsx'
import { ThemeProvider } from './context/ThemeContext.jsx'
import { SubscriptionProvider } from './context/SubscriptionContext.jsx'
import { ToastProvider } from './components/Toast.jsx'
import ErrorBoundary from './components/ErrorBoundary.jsx'
import './i18n'
import './index.css'

// Handle Vite CSS preload errors (CDN/deployment race condition)
window.addEventListener('vite:preloadError', (e) => {
  e.preventDefault()
  const reloaded = sessionStorage.getItem('vite-preload-retry')
  if (!reloaded) {
    sessionStorage.setItem('vite-preload-retry', '1')
    window.location.reload()
  }
})

// Initialiser Sentry (monitoring d'erreurs)
initSentry()

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <ErrorBoundary>
      <HelmetProvider>
        <ThemeProvider>
          <AuthProvider>
            <SubscriptionProvider>
              <ToastProvider>
                <App />
              </ToastProvider>
            </SubscriptionProvider>
          </AuthProvider>
        </ThemeProvider>
      </HelmetProvider>
    </ErrorBoundary>
  </React.StrictMode>,
)
