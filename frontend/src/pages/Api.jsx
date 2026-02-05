import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useTheme } from '../context/ThemeContext';
import './StaticPages.css';
import './ResourcePages.css';

const Api = () => {
  const { isDark, toggleTheme } = useTheme();
  const [activeTab, setActiveTab] = useState('overview');

  useEffect(() => {
    window.scrollTo(0, 0);
    document.title = 'API Documentation - BudgetPro | Intégration développeurs';
  }, []);

  const features = [
    {
      icon: 'fa-bolt',
      title: 'REST API',
      description: 'API RESTful moderne avec réponses JSON standardisées'
    },
    {
      icon: 'fa-shield-alt',
      title: 'Authentification OAuth 2.0',
      description: 'Sécurité renforcée avec tokens JWT et refresh tokens'
    },
    {
      icon: 'fa-tachometer-alt',
      title: 'Rate Limiting',
      description: '1000 requêtes/minute pour une utilisation optimale'
    },
    {
      icon: 'fa-book',
      title: 'Documentation complète',
      description: 'Guides, exemples et références API détaillées'
    },
    {
      icon: 'fa-code',
      title: 'SDKs officiels',
      description: 'Bibliothèques pour JavaScript, Python et PHP'
    },
    {
      icon: 'fa-sync',
      title: 'Webhooks',
      description: 'Notifications en temps réel pour vos intégrations'
    }
  ];

  const endpoints = [
    {
      method: 'GET',
      path: '/api/v1/transactions',
      description: 'Liste toutes les transactions',
      auth: true
    },
    {
      method: 'POST',
      path: '/api/v1/transactions',
      description: 'Créer une nouvelle transaction',
      auth: true
    },
    {
      method: 'GET',
      path: '/api/v1/budgets',
      description: 'Liste tous les budgets',
      auth: true
    },
    {
      method: 'GET',
      path: '/api/v1/categories',
      description: 'Liste les catégories disponibles',
      auth: true
    },
    {
      method: 'GET',
      path: '/api/v1/statistics',
      description: 'Récupère les statistiques',
      auth: true
    },
    {
      method: 'GET',
      path: '/api/v1/accounts',
      description: 'Liste les comptes bancaires',
      auth: true
    }
  ];

  const codeExample = `// Installation
npm install @budgetpro/sdk

// Initialisation
import { BudgetPro } from '@budgetpro/sdk';

const client = new BudgetPro({
  apiKey: 'votre_api_key'
});

// Récupérer les transactions
const transactions = await client.transactions.list({
  startDate: '2026-01-01',
  endDate: '2026-01-31',
  category: 'alimentation'
});

// Créer une transaction
const newTransaction = await client.transactions.create({
  amount: -45.50,
  description: 'Courses supermarché',
  category: 'alimentation',
  date: '2026-02-05'
});

console.log(transactions);
console.log(newTransaction);`;

  const pricing = [
    {
      name: 'Free',
      price: '0€',
      requests: '100 req/jour',
      features: ['Endpoints de lecture', 'Support communautaire', '1 application']
    },
    {
      name: 'Developer',
      price: '29€/mois',
      requests: '10,000 req/jour',
      features: ['Tous les endpoints', 'Webhooks', '5 applications', 'Support email'],
      popular: true
    },
    {
      name: 'Enterprise',
      price: 'Sur devis',
      requests: 'Illimité',
      features: ['Volume illimité', 'SLA 99.9%', 'Support dédié', 'IP dédiée']
    }
  ];

  return (
    <div className="static-page resource-page api-page">
      {/* Header */}
      <header className="static-header">
        <div className="container">
          <div className="header-content">
            <Link to="/" className="logo">
              <i className="fas fa-chart-line"></i>
              <span>BudgetPro</span>
            </Link>
            <nav className="nav-menu">
              <Link to="/">Accueil</Link>
              <Link to="/about">À propos</Link>
              <Link to="/contact">Contact</Link>
            </nav>
            <div className="header-actions">
              <button 
                className="btn-icon-landing" 
                onClick={toggleTheme}
                aria-label="Changer le thème"
              >
                <i className={`fas ${isDark ? 'fa-sun' : 'fa-moon'}`}></i>
              </button>
              <Link to="/login" className="btn-secondary">Connexion</Link>
              <Link to="/register" className="btn-primary">S'inscrire</Link>
            </div>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="resource-hero api-hero">
        <div className="container">
          <div className="resource-hero-content">
            <span className="hero-badge">
              <i className="fas fa-code"></i> API
            </span>
            <h1>API BudgetPro pour développeurs</h1>
            <p>
              Intégrez la puissance de BudgetPro dans vos applications. 
              API RESTful, documentation complète et SDKs officiels.
            </p>
            <div className="hero-buttons">
              <a href="#documentation" className="btn-primary btn-large">
                <i className="fas fa-book"></i> Documentation
              </a>
              <a href="#pricing" className="btn-secondary btn-large">
                <i className="fas fa-key"></i> Obtenir une clé API
              </a>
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
  'https://api.budgetpro.fr/v1/transactions',
  {
    headers: {
      'Authorization': 'Bearer YOUR_API_KEY'
    }
  }
);

const data = await response.json();`}</code>
              </pre>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="api-features-section">
        <div className="container">
          <div className="section-header">
            <h2>Une API pensée pour les développeurs</h2>
            <p>Tout ce dont vous avez besoin pour créer des intégrations puissantes</p>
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
            <p>Référence complète des endpoints disponibles</p>
          </div>

          <div className="docs-tabs">
            <button 
              className={`tab-btn ${activeTab === 'overview' ? 'active' : ''}`}
              onClick={() => setActiveTab('overview')}
            >
              Vue d'ensemble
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
              Exemples
            </button>
          </div>

          <div className="docs-content">
            {activeTab === 'overview' && (
              <div className="overview-content">
                <div className="info-block">
                  <h3><i className="fas fa-server"></i> Base URL</h3>
                  <code className="code-block">https://api.budgetpro.fr/v1</code>
                </div>
                <div className="info-block">
                  <h3><i className="fas fa-key"></i> Authentification</h3>
                  <p>Toutes les requêtes doivent inclure votre clé API dans le header :</p>
                  <code className="code-block">Authorization: Bearer YOUR_API_KEY</code>
                </div>
                <div className="info-block">
                  <h3><i className="fas fa-exchange-alt"></i> Format des réponses</h3>
                  <p>Toutes les réponses sont au format JSON avec la structure suivante :</p>
                  <pre className="code-block">{`{
  "success": true,
  "data": { ... },
  "meta": {
    "page": 1,
    "total": 100
  }
}`}</pre>
                </div>
              </div>
            )}

            {activeTab === 'endpoints' && (
              <div className="endpoints-content">
                <div className="endpoints-list">
                  {endpoints.map((endpoint, index) => (
                    <div className="endpoint-item" key={index}>
                      <span className={`method-badge ${endpoint.method.toLowerCase()}`}>
                        {endpoint.method}
                      </span>
                      <code className="endpoint-path">{endpoint.path}</code>
                      <span className="endpoint-desc">{endpoint.description}</span>
                      {endpoint.auth && (
                        <span className="auth-badge">
                          <i className="fas fa-lock"></i>
                        </span>
                      )}
                    </div>
                  ))}
                </div>
                <a href="#" className="btn-text">
                  Voir tous les endpoints <i className="fas fa-arrow-right"></i>
                </a>
              </div>
            )}

            {activeTab === 'examples' && (
              <div className="examples-content">
                <div className="code-window large">
                  <div className="code-header">
                    <span className="dot red"></span>
                    <span className="dot yellow"></span>
                    <span className="dot green"></span>
                    <span className="filename">sdk-example.js</span>
                  </div>
                  <pre className="code-content">
                    <code>{codeExample}</code>
                  </pre>
                </div>
                <div className="sdk-badges">
                  <span className="sdk-badge">
                    <i className="fab fa-js"></i> JavaScript
                  </span>
                  <span className="sdk-badge">
                    <i className="fab fa-python"></i> Python
                  </span>
                  <span className="sdk-badge">
                    <i className="fab fa-php"></i> PHP
                  </span>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="api-pricing-section">
        <div className="container">
          <div className="section-header">
            <h2>Tarifs API</h2>
            <p>Choisissez le plan adapté à vos besoins</p>
          </div>
          <div className="api-pricing-grid">
            {pricing.map((plan, index) => (
              <div className={`api-pricing-card ${plan.popular ? 'popular' : ''}`} key={index}>
                {plan.popular && <span className="popular-badge">Populaire</span>}
                <h3>{plan.name}</h3>
                <div className="price">{plan.price}</div>
                <div className="requests">{plan.requests}</div>
                <ul className="plan-features">
                  {plan.features.map((feature, i) => (
                    <li key={i}><i className="fas fa-check"></i> {feature}</li>
                  ))}
                </ul>
                <button className={plan.popular ? 'btn-primary' : 'btn-secondary'}>
                  {plan.name === 'Enterprise' ? 'Nous contacter' : 'Commencer'}
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="api-cta-section">
        <div className="container">
          <div className="api-cta">
            <h2>Prêt à intégrer BudgetPro ?</h2>
            <p>Créez un compte développeur et obtenez votre clé API en quelques minutes.</p>
            <div className="cta-buttons">
              <Link to="/register" className="btn-primary btn-large">
                <i className="fas fa-rocket"></i> Créer un compte
              </Link>
              <Link to="/contact" className="btn-secondary btn-large">
                <i className="fas fa-envelope"></i> Nous contacter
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
              <Link to="/guides">Guides</Link>
              <Link to="/api">API</Link>
              <Link to="/support">Support</Link>
              <Link to="/contact">Contact</Link>
            </div>
            <p className="footer-copyright">© 2026 BudgetPro. Tous droits réservés.</p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Api;
