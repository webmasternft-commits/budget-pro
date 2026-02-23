import { Component } from 'react';
import { captureError } from '../lib/sentry';
import './ErrorBoundary.css';

class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { 
      hasError: false, 
      error: null,
      errorInfo: null 
    };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    this.setState({ errorInfo });
    
    // Log error to console in development
    if (import.meta.env.DEV) {
      console.error('ErrorBoundary caught an error:', error, errorInfo);
    }
    
    // Envoyer à Sentry
    captureError(error, {
      componentStack: errorInfo?.componentStack,
      boundary: 'ErrorBoundary'
    });
  }

  handleRetry = () => {
    this.setState({ hasError: false, error: null, errorInfo: null });
  };

  handleGoHome = () => {
    window.location.href = '/';
  };

  render() {
    if (this.state.hasError) {
      // Custom fallback UI
      if (this.props.fallback) {
        return this.props.fallback;
      }

      return (
        <div className="error-boundary">
          <div className="error-boundary__content">
            <div className="error-boundary__icon">
              <i className="fas fa-exclamation-triangle"></i>
            </div>
            
            <h1 className="error-boundary__title">Oups ! Une erreur est survenue</h1>
            
            <p className="error-boundary__message">
              Nous sommes désolés, quelque chose s'est mal passé. 
              Notre équipe a été notifiée et travaille à résoudre le problème.
            </p>

            {this.state.error && (
              <details className="error-boundary__details" open>
                <summary>Détails de l'erreur</summary>
                <pre style={{whiteSpace:'pre-wrap',wordBreak:'break-word',fontSize:'12px',maxHeight:'300px',overflow:'auto'}}>{this.state.error.toString()}</pre>
                {this.state.errorInfo && (
                  <pre style={{whiteSpace:'pre-wrap',wordBreak:'break-word',fontSize:'11px',maxHeight:'400px',overflow:'auto'}}>{this.state.errorInfo.componentStack}</pre>
                )}
              </details>
            )}

            <div className="error-boundary__actions">
              <button 
                className="error-boundary__btn error-boundary__btn--primary"
                onClick={this.handleRetry}
              >
                <i className="fas fa-redo"></i>
                Réessayer
              </button>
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
