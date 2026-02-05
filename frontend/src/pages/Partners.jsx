import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useTheme } from '../context/ThemeContext';
import './StaticPages.css';

const Partners = () => {
  const { isDark, toggleTheme } = useTheme();
  const [selectedPartnerType, setSelectedPartnerType] = useState(null);

  useEffect(() => {
    window.scrollTo(0, 0);
    document.title = 'Partenaires - BudgetPro | Programmes de partenariat';
  }, []);

  const partnerTypes = [
    {
      id: 'affiliate',
      icon: 'fa-handshake',
      title: 'Programme Affiliation',
      subtitle: 'Gagnez jusqu\'à 30% de commission',
      description: 'Recommandez BudgetPro à votre audience et gagnez des commissions sur chaque inscription premium.',
      benefits: [
        'Commission récurrente de 30%',
        'Tracking en temps réel',
        'Paiements mensuels',
        'Support dédié'
      ],
      cta: 'Devenir affilié'
    },
    {
      id: 'integration',
      icon: 'fa-plug',
      title: 'Intégration API',
      subtitle: 'Connectez vos services à BudgetPro',
      description: 'Intégrez nos fonctionnalités de gestion budgétaire directement dans votre application.',
      benefits: [
        'API REST complète',
        'Documentation détaillée',
        'Sandbox de test',
        'Support technique prioritaire'
      ],
      cta: 'Accéder à l\'API'
    },
    {
      id: 'reseller',
      icon: 'fa-store',
      title: 'Revendeur',
      subtitle: 'Distribuez BudgetPro',
      description: 'Devenez revendeur officiel et proposez BudgetPro à vos clients avec des conditions préférentielles.',
      benefits: [
        'Tarifs préférentiels',
        'Formation produit',
        'Co-marketing',
        'Portail revendeur dédié'
      ],
      cta: 'Devenir revendeur'
    },
    {
      id: 'enterprise',
      icon: 'fa-building',
      title: 'Entreprise',
      subtitle: 'Solution sur mesure',
      description: 'Déployez BudgetPro pour vos collaborateurs avec des fonctionnalités personnalisées.',
      benefits: [
        'Déploiement white-label',
        'SSO / SAML',
        'SLA premium',
        'Account manager dédié'
      ],
      cta: 'Contacter les ventes'
    }
  ];

  const currentPartners = [
    { name: 'Stripe', logo: 'S', category: 'Paiements' },
    { name: 'Supabase', logo: 'Su', category: 'Infrastructure' },
    { name: 'Vercel', logo: 'V', category: 'Hébergement' },
    { name: 'Railway', logo: 'R', category: 'Backend' },
    { name: 'Cloudflare', logo: 'CF', category: 'Sécurité' },
    { name: 'Google Cloud', logo: 'GC', category: 'Cloud' }
  ];

  const testimonials = [
    {
      quote: "Le programme d'affiliation BudgetPro nous a permis de générer un revenu complémentaire significatif tout en offrant une vraie valeur à notre audience.",
      author: "Marie L.",
      role: "Blog Finance Pratique",
      avatar: "ML"
    },
    {
      quote: "L'intégration de l'API BudgetPro dans notre application comptable a été un vrai succès. Documentation claire et support réactif.",
      author: "Thomas R.",
      role: "CTO, ComptaFlex",
      avatar: "TR"
    }
  ];

  const stats = [
    { number: '150+', label: 'Partenaires actifs' },
    { number: '€500K', label: 'Commissions versées' },
    { number: '98%', label: 'Satisfaction partenaires' },
    { number: '24h', label: 'Temps de réponse moyen' }
  ];

  return (
    <div className="static-page">
      {/* Header */}
      <header className="static-header">
        <div className="container">
          <div className="header-content">
            <Link to="/" className="logo">
              <i className="fas fa-chart-line"></i>
              <span>BudgetPro</span>
            </Link>
            <nav className="nav-menu">
              <Link to="/#features">Fonctionnalités</Link>
              <Link to="/#pricing">Tarifs</Link>
              <Link to="/about">À propos</Link>
              <Link to="/partners" className="active">Partenaires</Link>
            </nav>
            <div className="header-actions">
              <button className="btn-icon-landing" onClick={toggleTheme}>
                <i className={`fas fa-${isDark ? 'sun' : 'moon'}`}></i>
              </button>
              <Link to="/login" className="btn-secondary">Connexion</Link>
              <Link to="/register" className="btn-primary">Essai Gratuit</Link>
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="static-hero">
        <div className="container">
          <div className="hero-badge">
            <i className="fas fa-handshake"></i>
            Partenariats
          </div>
          <h1>Grandissons <span className="gradient-text">ensemble</span></h1>
          <p className="hero-subtitle">
            Rejoignez notre écosystème de partenaires et créez de la valeur ensemble. 
            Affiliation, intégration API, revendeur ou entreprise : trouvez le programme qui vous correspond.
          </p>
        </div>
      </section>

      {/* Stats */}
      <section className="content-section stats-banner">
        <div className="container">
          <div className="stats-row">
            {stats.map((stat, index) => (
              <div className="stat-item" key={index}>
                <div className="stat-number">{stat.number}</div>
                <div className="stat-label">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Partner Types */}
      <section className="content-section">
        <div className="container">
          <div className="section-header">
            <span className="section-badge">Nos programmes</span>
            <h2>Choisissez votre type de partenariat</h2>
            <p>Plusieurs façons de collaborer avec BudgetPro</p>
          </div>
          <div className="partner-types-grid">
            {partnerTypes.map((type) => (
              <div 
                className={`partner-type-card ${selectedPartnerType === type.id ? 'selected' : ''}`} 
                key={type.id}
                onClick={() => setSelectedPartnerType(type.id === selectedPartnerType ? null : type.id)}
              >
                <div className="partner-type-icon">
                  <i className={`fas ${type.icon}`}></i>
                </div>
                <h3>{type.title}</h3>
                <span className="partner-subtitle">{type.subtitle}</span>
                <p>{type.description}</p>
                <ul className="partner-benefits">
                  {type.benefits.map((benefit, index) => (
                    <li key={index}>
                      <i className="fas fa-check"></i>
                      {benefit}
                    </li>
                  ))}
                </ul>
                <button className="btn-primary">
                  {type.cta}
                  <i className="fas fa-arrow-right"></i>
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Current Partners */}
      <section className="content-section bg-alt">
        <div className="container">
          <div className="section-header">
            <span className="section-badge">Ils nous font confiance</span>
            <h2>Nos partenaires technologiques</h2>
            <p>Les meilleures technologies pour le meilleur service</p>
          </div>
          <div className="tech-partners-grid">
            {currentPartners.map((partner, index) => (
              <div className="tech-partner-card" key={index}>
                <div className="tech-partner-logo">{partner.logo}</div>
                <h4>{partner.name}</h4>
                <span className="tech-partner-category">{partner.category}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="content-section">
        <div className="container">
          <div className="section-header">
            <span className="section-badge">Témoignages</span>
            <h2>Ce que disent nos partenaires</h2>
          </div>
          <div className="partner-testimonials">
            {testimonials.map((testimonial, index) => (
              <div className="partner-testimonial-card" key={index}>
                <div className="quote-icon">
                  <i className="fas fa-quote-left"></i>
                </div>
                <p className="testimonial-quote">{testimonial.quote}</p>
                <div className="testimonial-author-info">
                  <div className="testimonial-avatar">{testimonial.avatar}</div>
                  <div>
                    <strong>{testimonial.author}</strong>
                    <span>{testimonial.role}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="content-section bg-alt">
        <div className="container">
          <div className="section-header">
            <span className="section-badge">Comment ça marche</span>
            <h2>Devenez partenaire en 3 étapes</h2>
          </div>
          <div className="steps-grid">
            <div className="step-card">
              <div className="step-number">1</div>
              <h3>Inscrivez-vous</h3>
              <p>Remplissez le formulaire de candidature avec les informations sur votre activité.</p>
            </div>
            <div className="step-card">
              <div className="step-number">2</div>
              <h3>Validation</h3>
              <p>Notre équipe partenaires étudie votre demande et vous recontacte sous 48h.</p>
            </div>
            <div className="step-card">
              <div className="step-number">3</div>
              <h3>Lancez-vous</h3>
              <p>Accédez à votre espace partenaire et commencez à collaborer avec BudgetPro.</p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="static-cta">
        <div className="container">
          <h2>Prêt à devenir partenaire ?</h2>
          <p>Contactez notre équipe partenariats pour discuter de votre projet</p>
          <div className="cta-buttons">
            <a href="mailto:contact@budgetpro.fr" className="btn-primary btn-large">
              <i className="fas fa-envelope"></i>
              Contacter l'équipe
            </a>
            <Link to="/contact" className="btn-secondary btn-large">
              <i className="fas fa-info-circle"></i>
              En savoir plus
            </Link>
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
              <Link to="/about">À propos</Link>
              <Link to="/careers">Carrières</Link>
              <Link to="/contact">Contact</Link>
              <Link to="/partners">Partenaires</Link>
            </div>
            <p className="footer-copyright">© 2026 BudgetPro. Tous droits réservés.</p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Partners;
