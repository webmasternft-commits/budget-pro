import { Component } from 'react';
import { captureError, isSentryEnabled } from '../lib/sentry';
import './ErrorBoundary.css';

class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { 
      hasError: false, 
      error: null,
      errorInfo: null,
      sentryEventId: null
    };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidMount() {
    window.addEventListener('error', this.handleGlobalError);
    window.addEventListener('unhandledrejection', this.handleUnhandledRejection);
  }

  componentWillUnmount() {
    window.removeEventListener('error', this.handleGlobalError);
    window.removeEventListener('unhandledrejection', this.handleUnhandledRejection);
  }

  shouldIgnoreError = (value) => {
    const message = String(value || '').toLowerCase();
    return (
      message.includes('resizeobserver loop') ||
      message.includes('non-error promise rejection') ||
      message.includes('aborterror') ||
      message.includes('network error') ||
      message.includes('failed to fetch')
    );
  };

  isHardFailure = (value) => {
    const message = String(value || '').toLowerCase();
    return (
      message.includes('loading chunk') ||
      message.includes('failed to fetch dynamically imported module') ||
      message.includes('vite:preloaderror') ||
      message.includes('dynamically imported module')
    );
  };

  handleGlobalError = (event) => {
    const error = event?.error || new Error(event?.message || 'Erreur javascript non gérée');
    if (this.shouldIgnoreError(error?.message || error)) return;
    const sentryEventId = this.reportError(error, { source: 'window.error' });
    // Ne bascule en fallback global que pour les erreurs critiques de chargement.
    if (this.isHardFailure(error?.message || error)) {
      this.setState({ hasError: true, error, sentryEventId });
    }
  };

  handleUnhandledRejection = (event) => {
    const reason = event?.reason;
    const error = reason instanceof Error
      ? reason
      : new Error(typeof reason === 'string' ? reason : 'Promesse rejetée non gérée');

    if (this.shouldIgnoreError(error?.message || error)) return;
    const sentryEventId = this.reportError(error, { source: 'window.unhandledrejection' });
    // Beaucoup de rejections globales peuvent venir de scripts tiers/adblock.
    // On les remonte à Sentry sans bloquer toute l'application.
    if (this.isHardFailure(error?.message || error)) {
      this.setState({ hasError: true, error, sentryEventId });
    }
  };

  reportError = (error, extraContext = {}) => {
    return captureError(error, {
      ...extraContext,
      path: window.location.pathname,
      href: window.location.href,
      userAgent: navigator.userAgent,
      boundary: 'ErrorBoundary',
    });
  };

  componentDidCatch(error, errorInfo) {
    const sentryEventId = this.reportError(error, {
      componentStack: errorInfo?.componentStack,
    });
    this.setState({ errorInfo, sentryEventId });

    // Log error to console in development
    if (import.meta.env.DEV) {
      console.error('ErrorBoundary caught an error:', error, errorInfo);
    }
  }

  handleRetry = () => {
    this.setState({ hasError: false, error: null, errorInfo: null, sentryEventId: null });
  };

  handleReload = () => {
    window.location.reload();
  };

  handleGoHome = () => {
    window.location.href = '/';
  };

  isChunkOrPreloadError = () => {
    const message = String(this.state.error?.message || this.state.error || '').toLowerCase();
    return (
      message.includes('loading chunk') ||
      message.includes('failed to fetch dynamically imported module') ||
      message.includes('vite:preloaderror') ||
      message.includes('dynamically imported module')
    );
  };

  render() {
    if (this.state.hasError) {
      // Custom fallback UI
      if (this.props.fallback) {
        return this.props.fallback;
      }

      const chunkError = this.isChunkOrPreloadError();
      const title = chunkError
        ? 'Une nouvelle version est disponible'
        : 'Oups ! Une erreur est survenue';
      const message = chunkError
        ? 'Le site vient d’être mis à jour. Rechargez la page pour continuer.'
        : 'Nous sommes désolés, quelque chose s\'est mal passé.';

      return (
        <div className="error-boundary">
          <div className="error-boundary__content">
            <div className="error-boundary__icon">
              <i className={`fas ${chunkError ? 'fa-arrows-rotate' : 'fa-exclamation-triangle'}`}></i>
            </div>
            
            <h1 className="error-boundary__title">{title}</h1>
            
            <p className="error-boundary__message">
              {message}
              {isSentryEnabled()
                ? ' Notre équipe a été notifiée et travaille à résoudre le problème.'
                : ' Veuillez recharger la page pour reprendre votre navigation.'}
            </p>

            {isSentryEnabled() && this.state.sentryEventId && (
              <p className="error-boundary__event-id">
                Référence erreur : <code>{this.state.sentryEventId}</code>
              </p>
            )}

            {import.meta.env.DEV && this.state.error && (
              <details className="error-boundary__details">
                <summary>Détails de l'erreur (développement)</summary>
                <pre>{this.state.error.toString()}</pre>
                {this.state.errorInfo && (
                  <pre>{this.state.errorInfo.componentStack}</pre>
                )}
              </details>
            )}

            <div className="error-boundary__actions">
              <button
                className="error-boundary__btn error-boundary__btn--primary"
                onClick={this.handleReload}
              >
                <i className="fas fa-rotate-right"></i>
                Recharger la page
              </button>
              {!chunkError && (
                <button 
                  className="error-boundary__btn error-boundary__btn--primary"
                  onClick={this.handleRetry}
                >
                  <i className="fas fa-redo"></i>
                  Réessayer
                </button>
              )}
              <button 
                className="error-boundary__btn error-boundary__btn--secondary"
                onClick={this.handleGoHome}
              >
                <i className="fas fa-home"></i>
                Retour à l'accueil
              </button>
            </div>

            <p className="error-boundary__support">
              Si le problème persiste, contactez-nous à{' '}
              <a href="mailto:support@budgetpro.fr">support@budgetpro.fr</a>
            </p>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
