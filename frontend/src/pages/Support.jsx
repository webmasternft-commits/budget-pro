import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useTheme } from '../context/ThemeContext';
import './StaticPages.css';
import './ResourcePages.css';

const Support = () => {
  const { isDark, toggleTheme } = useTheme();
  const [searchQuery, setSearchQuery] = useState('');
  const [openFaq, setOpenFaq] = useState(null);

  useEffect(() => {
    window.scrollTo(0, 0);
    document.title = 'Support - BudgetPro | Centre d\'aide';
  }, []);

  const categories = [
    {
      icon: 'fa-rocket',
      title: 'Démarrage',
      description: 'Premiers pas avec BudgetPro',
      articles: 12,
      color: '#667eea'
    },
    {
      icon: 'fa-wallet',
      title: 'Gestion du budget',
      description: 'Créer et gérer vos budgets',
      articles: 18,
      color: '#10b981'
    },
    {
      icon: 'fa-credit-card',
      title: 'Paiements',
      description: 'Abonnements et facturation',
      articles: 8,
      color: '#f59e0b'
    },
    {
      icon: 'fa-user-cog',
      title: 'Compte',
      description: 'Paramètres et sécurité',
      articles: 15,
      color: '#8b5cf6'
    },
    {
      icon: 'fa-mobile-alt',
      title: 'Application mobile',
      description: 'Utiliser BudgetPro sur mobile',
      articles: 10,
      color: '#ec4899'
    },
    {
      icon: 'fa-plug',
      title: 'Intégrations',
      description: 'Connecter vos services',
      articles: 6,
      color: '#06b6d4'
    }
  ];

  const popularArticles = [
    { id: 1, title: 'Comment créer mon premier budget ?', views: 15420 },
    { id: 2, title: 'Importer mes transactions bancaires', views: 12350 },
    { id: 3, title: 'Modifier mon abonnement', views: 9870 },
    { id: 4, title: 'Réinitialiser mon mot de passe', views: 8540 },
    { id: 5, title: 'Exporter mes données en CSV', views: 7230 },
    { id: 6, title: 'Supprimer mon compte', views: 6120 }
  ];

  const faqs = [
    {
      question: 'Comment puis-je annuler mon abonnement ?',
      answer: 'Vous pouvez annuler votre abonnement à tout moment depuis les paramètres de votre compte, section "Abonnement". L\'annulation prendra effet à la fin de votre période de facturation en cours.'
    },
    {
      question: 'Mes données sont-elles sécurisées ?',
      answer: 'Oui, vos données sont chiffrées avec AES-256 au repos et TLS 1.3 en transit. Nous ne stockons jamais vos identifiants bancaires et sommes conformes RGPD. Vos données sont hébergées en Union Européenne.'
    },
    {
      question: 'Puis-je utiliser BudgetPro sur plusieurs appareils ?',
      answer: 'Absolument ! Votre compte BudgetPro est synchronisé automatiquement sur tous vos appareils. Connectez-vous simplement avec le même compte sur votre ordinateur, tablette ou smartphone.'
    },
    {
      question: 'Comment importer mes relevés bancaires ?',
      answer: 'Allez dans Paramètres > Import de données. Vous pouvez importer des fichiers CSV, OFX ou QIF. Le système reconnaît automatiquement le format de la plupart des banques françaises.'
    },
    {
      question: 'Le plan gratuit est-il vraiment gratuit à vie ?',
      answer: 'Oui ! Notre plan gratuit est sans limitation de durée et sans publicité. Vous pouvez l\'utiliser aussi longtemps que vous le souhaitez. Les plans payants offrent des fonctionnalités supplémentaires mais ne sont jamais obligatoires.'
    },
    {
      question: 'Comment contacter le support ?',
      answer: 'Vous pouvez nous contacter via le chat en direct (en bas à droite), par email à support@budgetpro.fr, ou en utilisant le formulaire de contact. Notre équipe répond généralement sous 24h ouvrées.'
    }
  ];

  const contactMethods = [
    {
      icon: 'fa-comments',
      title: 'Chat en direct',
      description: 'Réponse immédiate',
      availability: 'Lun-Ven 9h-18h',
      action: 'Démarrer le chat',
      primary: true
    },
    {
      icon: 'fa-envelope',
      title: 'Email',
      description: 'support@budgetpro.fr',
      availability: 'Réponse sous 24h',
      action: 'Envoyer un email',
      primary: false
    },
    {
      icon: 'fa-book',
      title: 'Documentation',
      description: 'Guides et tutoriels',
      availability: 'Disponible 24/7',
      action: 'Voir les guides',
      link: '/guides',
      primary: false
    }
  ];

  return (
    <div className="static-page resource-page support-page">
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
      <section className="resource-hero support-hero">
        <div className="container">
          <div className="resource-hero-content">
            <span className="hero-badge">
              <i className="fas fa-headset"></i> Support
            </span>
            <h1>Comment pouvons-nous vous aider ?</h1>
            <p>
              Trouvez des réponses rapides à vos questions ou contactez notre équipe.
            </p>
            <div className="search-bar large">
              <i className="fas fa-search"></i>
              <input 
                type="text" 
                placeholder="Rechercher dans le centre d'aide..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              <button className="btn-primary">Rechercher</button>
            </div>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="support-categories-section">
        <div className="container">
          <div className="section-header">
            <h2>Parcourir par catégorie</h2>
            <p>Trouvez rapidement les réponses à vos questions</p>
          </div>
          <div className="support-categories-grid">
            {categories.map((cat, index) => (
              <div className="support-category-card" key={index} style={{ '--accent-color': cat.color }}>
                <div className="category-icon">
                  <i className={`fas ${cat.icon}`}></i>
                </div>
                <h3>{cat.title}</h3>
                <p>{cat.description}</p>
                <span className="article-count">{cat.articles} articles</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Popular Articles */}
      <section className="popular-articles-section">
        <div className="container">
          <div className="popular-articles-layout">
            <div className="popular-articles">
              <h2><i className="fas fa-fire"></i> Articles populaires</h2>
              <ul className="articles-list">
                {popularArticles.map((article) => (
                  <li key={article.id}>
                    <a href="#">
                      <span className="article-title">{article.title}</span>
                      <span className="article-views">
                        <i className="fas fa-eye"></i> {article.views.toLocaleString()}
                      </span>
                    </a>
                  </li>
                ))}
              </ul>
              <a href="#" className="btn-text">
                Voir tous les articles <i className="fas fa-arrow-right"></i>
              </a>
            </div>
            <div className="contact-methods">
              <h2><i className="fas fa-phone-alt"></i> Nous contacter</h2>
              <div className="contact-methods-list">
                {contactMethods.map((method, index) => (
                  <div className={`contact-method-item ${method.primary ? 'primary' : ''}`} key={index}>
                    <div className="method-icon">
                      <i className={`fas ${method.icon}`}></i>
                    </div>
                    <div className="method-info">
                      <h4>{method.title}</h4>
                      <p>{method.description}</p>
                      <span className="availability">{method.availability}</span>
                    </div>
                    {method.link ? (
                      <Link to={method.link} className="btn-secondary btn-small">
                        {method.action}
                      </Link>
                    ) : (
                      <button className={method.primary ? 'btn-primary btn-small' : 'btn-secondary btn-small'}>
                        {method.action}
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="support-faq-section">
        <div className="container">
          <div className="section-header">
            <h2>Questions fréquentes</h2>
            <p>Les réponses aux questions les plus posées</p>
          </div>
          <div className="support-faq-grid">
            {faqs.map((faq, index) => (
              <div 
                className={`support-faq-item ${openFaq === index ? 'open' : ''}`} 
                key={index}
              >
                <div 
                  className="faq-question" 
                  onClick={() => setOpenFaq(openFaq === index ? null : index)}
                >
                  <h3>{faq.question}</h3>
                  <i className="fas fa-chevron-down"></i>
                </div>
                <div className="faq-answer">
                  <p>{faq.answer}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Status */}
      <section className="status-section">
        <div className="container">
          <div className="status-card">
            <div className="status-indicator online">
              <span className="status-dot"></span>
              <span>Tous les systèmes opérationnels</span>
            </div>
            <div className="status-info">
              <span>Disponibilité : 99.98%</span>
              <a href="#">Voir la page de statut</a>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="support-cta-section">
        <div className="container">
          <div className="support-cta">
            <div className="cta-content">
              <h2>Vous n'avez pas trouvé de réponse ?</h2>
              <p>Notre équipe support est disponible pour vous aider personnellement.</p>
            </div>
            <div className="cta-actions">
              <button className="btn-primary btn-large">
                <i className="fas fa-comments"></i> Démarrer un chat
              </button>
              <Link to="/contact" className="btn-secondary btn-large">
                <i className="fas fa-envelope"></i> Envoyer un message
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

export default Support;
