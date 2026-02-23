import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import StaticHeader from '../components/StaticHeader';
import SEOHead from '../components/SEOHead';
import './StaticPages.css';
import './ResourcePages.css';

const Api = () => {
  const { i18n } = useTranslation();
  const [activeTab, setActiveTab] = useState('overview');
  const isEn = i18n.language === 'en';

  useEffect(() => {
    window.scrollTo(0, 0);
    document.title = isEn 
      ? 'API Documentation - BudgetPro | Developer Integration'
      : 'API Documentation - BudgetPro | Intégration développeurs';
  }, [isEn]);

  const features = [
    {
      icon: 'fa-bolt',
      title: 'REST API',
      description: isEn ? 'Modern RESTful API with standardized JSON responses' : 'API RESTful moderne avec réponses JSON standardisées'
    },
    {
      icon: 'fa-shield-alt',
      title: isEn ? 'JWT Authentication' : 'Authentification JWT',
      description: isEn ? 'Secure authentication with Bearer tokens' : 'Sécurité renforcée avec tokens JWT Bearer'
    },
    {
      icon: 'fa-tachometer-alt',
      title: 'Rate Limiting',
      description: isEn ? 'Built-in rate limiting for optimal usage' : 'Rate limiting intégré pour une utilisation optimale'
    },
    {
      icon: 'fa-book',
      title: isEn ? 'Complete Documentation' : 'Documentation complète',
      description: isEn ? 'Guides, examples and detailed API reference' : 'Guides, exemples et références API détaillées'
    },
    {
      icon: 'fa-lock',
      title: isEn ? 'Subscription Middleware' : 'Middleware Abonnement',
      description: isEn ? 'Automatic plan limits and feature gating' : 'Limites de plan et restrictions de fonctionnalités automatiques'
    },
    {
      icon: 'fa-sync',
      title: 'Webhooks Stripe',
      description: isEn ? 'Real-time payment and subscription notifications' : 'Notifications en temps réel pour paiements et abonnements'
    }
  ];

  const endpoints = [
    { section: isEn ? 'Authentication' : 'Authentification' },
    { method: 'POST', path: '/api/auth/register', description: isEn ? 'Create a new account' : 'Créer un nouveau compte', auth: false },
    { method: 'POST', path: '/api/auth/login', description: isEn ? 'Login and get JWT token' : 'Se connecter et obtenir un token JWT', auth: false },
    { method: 'GET', path: '/api/auth/profile', description: isEn ? 'Get current user profile' : 'Récupérer le profil utilisateur', auth: true },
    { method: 'GET', path: '/api/auth/verify-email', description: isEn ? 'Verify email address (via token)' : 'Vérifier l\'adresse email (via token)', auth: false },
    { method: 'POST', path: '/api/auth/forgot-password', description: isEn ? 'Request password reset email' : 'Demander un email de réinitialisation', auth: false },
    { method: 'POST', path: '/api/auth/reset-password', description: isEn ? 'Reset password with token' : 'Réinitialiser le mot de passe avec token', auth: false },
    { method: 'GET', path: '/api/auth/trial-status', description: isEn ? 'Get trial period status' : 'Récupérer le statut de la période d\'essai', auth: true },

    { section: 'Budgets' },
    { method: 'GET', path: '/api/budgets', description: isEn ? 'List all budgets (supports portfolioId)' : 'Lister tous les budgets (supporte portfolioId)', auth: true },
    { method: 'GET', path: '/api/budgets/:month/:year', description: isEn ? 'Get budget for a specific month' : 'Récupérer le budget d\'un mois spécifique', auth: true },
    { method: 'POST', path: '/api/budgets/:month/:year', description: isEn ? 'Create or update a monthly budget' : 'Créer ou mettre à jour un budget mensuel', auth: true },
    { method: 'DELETE', path: '/api/budgets/:month/:year', description: isEn ? 'Delete a monthly budget' : 'Supprimer un budget mensuel', auth: true },

    { section: isEn ? 'Subscriptions (Stripe)' : 'Abonnements (Stripe)' },
    { method: 'POST', path: '/api/stripe/create-checkout-session', description: isEn ? 'Create a Stripe checkout session' : 'Créer une session Stripe Checkout', auth: true },
    { method: 'POST', path: '/api/stripe/create-portal-session', description: isEn ? 'Open Stripe customer portal' : 'Ouvrir le portail client Stripe', auth: true },
    { method: 'GET', path: '/api/stripe/subscription', description: isEn ? 'Get current subscription details' : 'Récupérer les détails de l\'abonnement', auth: true },
  ];

  const codeExampleLogin = `// Login
const response = await fetch('https://your-backend.com/api/auth/login', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    email: 'user@example.com',
    password: 'your_password'
  })
});

const { data } = await response.json();
const token = data.token;
// → { success: true, data: { token: "eyJ...", user: { ... } } }`;

  const codeExampleBudget = `// Get budget for January 2026
const res = await fetch('https://your-backend.com/api/budgets/Janvier/2026', {
  headers: {
    'Authorization': \`Bearer \${token}\`,
    'Content-Type': 'application/json'
  }
});

const budget = await res.json();
// → { success: true, data: { budget: { month, year, data: { revenus, depensesFixes, ... } } } }

// Save budget
await fetch('https://your-backend.com/api/budgets/Janvier/2026', {
  method: 'POST',
  headers: {
    'Authorization': \`Bearer \${token}\`,
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    data: {
      revenus: [{ type: 'Salaire', prevu: 3000, reel: 3100 }],
      depensesFixes: [{ facture: 'Loyer', prevu: 950, reel: 950 }],
      depensesVariables: [{ achat: 'Courses', prevu: 400, reel: 380 }],
      epargne: [{ type: 'Livret A', prevu: 300, reel: 300 }]
    }
  })
});`;

  return (
    <div className="static-page resource-page api-page">
      <SEOHead
        title={isEn ? 'API Documentation - Developer Integration' : 'API Documentation - Intégration Développeurs'}
        description={isEn ? 'BudgetPro REST API documentation. JWT authentication, budget management endpoints, Stripe integration. Build on top of BudgetPro.' : 'Documentation API REST BudgetPro. Authentification JWT, endpoints gestion de budget, intégration Stripe. Construisez sur BudgetPro.'}
        path="/api"
      />
      <StaticHeader />

      {/* Hero */}
      <section className="resource-hero api-hero">
        <div className="container">
          <div className="resource-hero-content">
            <span className="hero-badge">
              <i className="fas fa-code"></i> API
            </span>
            <h1>{isEn ? 'BudgetPro API for developers' : 'API BudgetPro pour développeurs'}</h1>
            <p>
              {isEn
                ? 'Integrate BudgetPro into your applications. RESTful API with JWT authentication and complete documentation.'
                : 'Intégrez la puissance de BudgetPro dans vos applications. API RESTful avec authentification JWT et documentation complète.'}
            </p>
            <div className="hero-buttons">
              <a href="#documentation" className="btn-primary btn-large">
                <i className="fas fa-book"></i> Documentation
              </a>
              <Link to="/register" className="btn-secondary btn-large">
                <i className="fas fa-rocket"></i> {isEn ? 'Get started' : 'Commencer'}
              </Link>
            </div>
          </div>
          <div className="api-hero-visual">
            <div className="code-window">
              <div className="code-header">
                <span className="dot red"></span>
                <span className="dot yellow"></span>
                <span className="dot green"></span>
                <span className="filename">example.js</span>
              </div>
              <pre className="code-content">
                <code>{`const response = await fetch(
  '/api/budgets/Janvier/2026',
  {
    headers: {
      'Authorization': 'Bearer YOUR_JWT_TOKEN',
      'Content-Type': 'application/json'
    }
  }
);

const { data } = await response.json();`}</code>
              </pre>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="api-features-section">
        <div className="container">
          <div className="section-header">
            <h2>{isEn ? 'An API built for developers' : 'Une API pensée pour les développeurs'}</h2>
            <p>{isEn ? 'Everything you need to build powerful integrations' : 'Tout ce dont vous avez besoin pour créer des intégrations puissantes'}</p>
          </div>
          <div className="api-features-grid">
            {features.map((feature, index) => (
              <div className="api-feature-card" key={index}>
                <div className="feature-icon">
                  <i className={`fas ${feature.icon}`}></i>
                </div>
                <h3>{feature.title}</h3>
                <p>{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Documentation */}
      <section id="documentation" className="api-docs-section">
        <div className="container">
          <div className="section-header">
            <h2>Documentation API</h2>
            <p>{isEn ? 'Complete reference of available endpoints' : 'Référence complète des endpoints disponibles'}</p>
          </div>

          <div className="docs-tabs">
            <button 
              className={`tab-btn ${activeTab === 'overview' ? 'active' : ''}`}
              onClick={() => setActiveTab('overview')}
            >
              {isEn ? 'Overview' : 'Vue d\'ensemble'}
            </button>
            <button 
              className={`tab-btn ${activeTab === 'endpoints' ? 'active' : ''}`}
              onClick={() => setActiveTab('endpoints')}
            >
              Endpoints
            </button>
            <button 
              className={`tab-btn ${activeTab === 'examples' ? 'active' : ''}`}
              onClick={() => setActiveTab('examples')}
            >
              {isEn ? 'Examples' : 'Exemples'}
            </button>
          </div>

          <div className="docs-content">
            {activeTab === 'overview' && (
              <div className="overview-content">
                <div className="info-block">
                  <h3><i className="fas fa-server"></i> Base URL</h3>
                  <code className="code-block">https://your-backend-url.com/api</code>
                </div>
                <div className="info-block">
                  <h3><i className="fas fa-key"></i> {isEn ? 'Authentication' : 'Authentification'}</h3>
                  <p>{isEn ? 'Login to receive a JWT token, then include it in all authenticated requests:' : 'Connectez-vous pour recevoir un token JWT, puis incluez-le dans toutes les requêtes authentifiées :'}</p>
                  <code className="code-block">Authorization: Bearer YOUR_JWT_TOKEN</code>
                </div>
                <div className="info-block">
                  <h3><i className="fas fa-exchange-alt"></i> {isEn ? 'Response Format' : 'Format des réponses'}</h3>
                  <p>{isEn ? 'All responses are JSON with the following structure:' : 'Toutes les réponses sont au format JSON avec la structure suivante :'}</p>
                  <pre className="code-block">{`{
  "success": true,
  "data": { ... },
  "message": "optional message"
}`}</pre>
                </div>
                <div className="info-block">
                  <h3><i className="fas fa-tachometer-alt"></i> Rate Limiting</h3>
                  <p>{isEn 
                    ? 'API requests are rate-limited. Authentication endpoints: 5 req/15min. General: 100 req/15min.'
                    : 'Les requêtes sont limitées. Endpoints d\'authentification : 5 req/15min. Général : 100 req/15min.'}</p>
                </div>
                <div className="info-block">
                  <h3><i className="fas fa-layer-group"></i> {isEn ? 'Plan Limits' : 'Limites par plan'}</h3>
                  <p>{isEn 
                    ? 'Budget creation is limited by subscription plan: Free (12), Plus (60), Pro (unlimited), Enterprise (unlimited).'
                    : 'La création de budgets est limitée par plan : Gratuit (12), Plus (60), Pro (illimité), Entreprise (illimité).'}</p>
                </div>
              </div>
            )}

            {activeTab === 'endpoints' && (
              <div className="endpoints-content">
                <div className="endpoints-list">
                  {endpoints.map((item, index) => (
                    item.section ? (
                      <div className="endpoint-section-title" key={index}>
                        <h4>{item.section}</h4>
                      </div>
                    ) : (
                      <div className="endpoint-item" key={index}>
                        <span className={`method-badge ${item.method.toLowerCase()}`}>
                          {item.method}
                        </span>
                        <code className="endpoint-path">{item.path}</code>
                        <span className="endpoint-desc">{item.description}</span>
                        {item.auth && (
                          <span className="auth-badge" title={isEn ? 'Requires authentication' : 'Authentification requise'}>
                            <i className="fas fa-lock"></i>
                          </span>
                        )}
                      </div>
                    )
                  ))}
                </div>
              </div>
            )}

            {activeTab === 'examples' && (
              <div className="examples-content">
                <h3 style={{ marginBottom: '16px', color: 'var(--text-primary)' }}>
                  {isEn ? '1. Login & get token' : '1. Connexion et récupération du token'}
                </h3>
                <div className="code-window large">
                  <div className="code-header">
                    <span className="dot red"></span>
                    <span className="dot yellow"></span>
                    <span className="dot green"></span>
                    <span className="filename">auth-example.js</span>
                  </div>
                  <pre className="code-content">
                    <code>{codeExampleLogin}</code>
                  </pre>
                </div>

                <h3 style={{ margin: '32px 0 16px', color: 'var(--text-primary)' }}>
                  {isEn ? '2. Manage budgets' : '2. Gérer les budgets'}
                </h3>
                <div className="code-window large">
                  <div className="code-header">
                    <span className="dot red"></span>
                    <span className="dot yellow"></span>
                    <span className="dot green"></span>
                    <span className="filename">budget-example.js</span>
                  </div>
                  <pre className="code-content">
                    <code>{codeExampleBudget}</code>
                  </pre>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="api-cta-section">
        <div className="container">
          <div className="api-cta">
            <h2>{isEn ? 'Ready to get started?' : 'Prêt à commencer ?'}</h2>
            <p>{isEn ? 'Create an account and start using the BudgetPro API.' : 'Créez un compte et commencez à utiliser l\'API BudgetPro.'}</p>
            <div className="cta-buttons">
              <Link to="/register" className="btn-primary btn-large">
                <i className="fas fa-rocket"></i> {isEn ? 'Create account' : 'Créer un compte'}
              </Link>
              <Link to="/contact" className="btn-secondary btn-large">
                <i className="fas fa-envelope"></i> {isEn ? 'Contact us' : 'Nous contacter'}
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="static-footer">
        <div className="container">
          <div className="footer-content">
            <Link to="/" className="footer-logo">
              <i className="fas fa-chart-line"></i>
              <span>BudgetPro</span>
            </Link>
            <div className="footer-links">
              <Link to="/blog">Blog</Link>
              <Link to="/guides">{isEn ? 'Guides' : 'Guides'}</Link>
              <Link to="/api">API</Link>
              <Link to="/support">Support</Link>
              <Link to="/contact">Contact</Link>
            </div>
            <p className="footer-copyright">© 2026 BudgetPro. {isEn ? 'All rights reserved.' : 'Tous droits réservés.'}</p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Api;
