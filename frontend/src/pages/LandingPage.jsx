import { useState, useEffect, useRef, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { useTheme } from '../context/ThemeContext';
import PricingCard from '../components/PricingCard';
import { PRICING_DISPLAY, PRICING } from '../config/subscriptionConfig';
import blogService from '../services/blogService';
import './LandingPage.css';

// Hook pour animation au scroll
const useScrollAnimation = () => {
  const observerRef = useRef(null);
  
  useEffect(() => {
    observerRef.current = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('animate-in');
            observerRef.current.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1, rootMargin: '0px 0px -50px 0px' }
    );

    const elements = document.querySelectorAll('.animate-on-scroll');
    elements.forEach((el) => observerRef.current.observe(el));

    return () => {
      if (observerRef.current) {
        observerRef.current.disconnect();
      }
    };
  }, []);
};

// Articles statiques de fallback
const staticBlogPosts = [
  {
    id: 'static-1',
    slug: 'comment-epargner-500-euros-par-mois',
    title: 'Comment épargner 500€ par mois même avec un petit salaire',
    excerpt: 'Découvrez des astuces concrètes pour économiser jusqu\'à 500€ chaque mois, même avec un budget serré.',
    category: 'epargne',
    readTime: 8,
    coverImage: 'https://images.unsplash.com/photo-1579621970563-ebec7560ff3e?w=800&h=450&fit=crop'
  },
  {
    id: 'static-2',
    slug: '15-achats-quotidien-a-eviter',
    title: '15 achats du quotidien à éviter pour économiser',
    excerpt: 'Ces petites dépenses qui semblent anodines mais qui plombent votre budget chaque mois.',
    category: 'astuces',
    readTime: 6,
    coverImage: 'https://images.unsplash.com/photo-1554224155-6726b3ff858f?w=800&h=450&fit=crop'
  },
  {
    id: 'static-3',
    slug: 'budget-methode-50-30-20',
    title: 'La règle 50/30/20 : gérer son budget simplement',
    excerpt: 'La méthode la plus simple et efficace pour organiser vos finances personnelles.',
    category: 'budget',
    readTime: 5,
    coverImage: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=800&h=450&fit=crop'
  }
];

const LandingPage = () => {
  const { isDark, toggleTheme } = useTheme();
  const [faqOpen, setFaqOpen] = useState(null);
  const [isAnnual, setIsAnnual] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [blogPosts, setBlogPosts] = useState(staticBlogPosts);
  const [loadingBlog, setLoadingBlog] = useState(true);
  
  // Activer les animations au scroll
  useScrollAnimation();

  // Charger les articles du blog
  useEffect(() => {
    const loadBlogPosts = async () => {
      try {
        const response = await blogService.getAllPosts({ limit: 3 });
        if (response.success && response.data?.posts && response.data.posts.length > 0) {
          // Ajouter des images de fallback aux posts sans image
          const postsWithImages = response.data.posts.map((post, index) => ({
            ...post,
            coverImage: post.coverImage || staticBlogPosts[index % staticBlogPosts.length]?.coverImage
          }));
          setBlogPosts(postsWithImages);
        }
      } catch (error) {
        console.log('Utilisation des articles statiques');
        // Garder les articles statiques par défaut
      } finally {
        setLoadingBlog(false);
      }
    };
    loadBlogPosts();
  }, []);

  const toggleFaq = (index) => {
    setFaqOpen(faqOpen === index ? null : index);
  };
  
  const toggleMobileMenu = () => {
    setMobileMenuOpen(!mobileMenuOpen);
  };
  
  const closeMobileMenu = () => {
    setMobileMenuOpen(false);
  };
  
  // Fermer le menu mobile quand on clique sur un lien
  useEffect(() => {
    if (mobileMenuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileMenuOpen]);

  const features = [
    {
      icon: 'fa-shield-alt',
      title: 'Sécurité Bancaire',
      description: 'Vos données sont chiffrées avec le même niveau de sécurité que les banques. SSL, encryption AES-256.'
    },
    {
      icon: 'fa-sync',
      title: 'Synchronisation Cloud',
      description: 'Accédez à vos budgets depuis n\'importe quel appareil. Synchronisation en temps réel automatique.'
    },
    {
      icon: 'fa-chart-line',
      title: 'Analyses Intelligentes',
      description: 'Visualisez vos dépenses avec des graphiques clairs. Prédictions et recommandations personnalisées.'
    },
    {
      icon: 'fa-bullseye',
      title: 'Objectifs d\'Épargne',
      description: 'Définissez vos objectifs et suivez votre progression. Visualisez le temps estimé pour les atteindre.'
    },
    {
      icon: 'fa-file-export',
      title: 'Export Flexible',
      description: 'Exportez vos données en PDF, Excel ou CSV. Compatible avec tous les logiciels comptables.'
    },
    {
      icon: 'fa-brain',
      title: 'Conseils IA',
      description: 'Recevez des conseils personnalisés basés sur vos habitudes. Optimisez vos finances intelligemment.'
    }
  ];

  // Convertir la config centralisée en format pour PricingCard
  const pricingPlans = PRICING_DISPLAY.map(planConfig => {
    const pricing = PRICING[planConfig.plan];
    // Formatage du prix : 9.90 → "9,90" ou 0 → "0"
    const formatPrice = (price) => {
      if (price === 0) return '0';
      return price.toFixed(2).replace('.', ',');
    };
    return {
      name: planConfig.name,
      monthlyPrice: formatPrice(planConfig.monthlyPrice),
      annualPrice: formatPrice(planConfig.annualPrice),
      period: planConfig.monthlyPrice === 0 ? 'Pour toujours' : '/mois',
      annualPeriod: '/an',
      description: planConfig.description,
      planName: planConfig.plan,
      priceId: pricing.stripePriceId?.monthly || null,
      annualPriceId: pricing.stripePriceId?.annual || null,
      features: planConfig.features.filter(f => f.included).map(f => ({
        text: f.text,
        highlight: f.highlight || false
      })),
      notIncluded: planConfig.notIncluded || planConfig.features.filter(f => !f.included).map(f => f.text),
      badge: planConfig.badge || (planConfig.popular ? 'POPULAIRE' : null),
      cta: planConfig.cta,
      ctaIcon: planConfig.ctaIcon,
      highlighted: planConfig.popular,
      enterprise: planConfig.enterprise || false,
      savings: planConfig.savings || null,
      trialDays: planConfig.trialDays || null,
      color: planConfig.plan === 'free' 
        ? 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
        : planConfig.plan === 'enterprise'
        ? 'linear-gradient(135deg, #8b5cf6 0%, #ec4899 100%)'
        : 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)'
    };
  });

  // Générer les plans avec les prix selon le mode (mensuel/annuel)
  const pricing = pricingPlans.map(plan => ({
    ...plan,
    price: isAnnual ? plan.annualPrice : plan.monthlyPrice,
    period: plan.monthlyPrice === '0' ? 'Pour toujours' : (isAnnual ? '/an' : '/mois'),
    priceId: isAnnual ? plan.annualPriceId : plan.priceId
  }));

  const testimonials = [
    {
      name: 'Sophie Martin',
      role: 'Entrepreneure',
      avatar: 'SM',
      rating: 5,
      text: 'BudgetPro a révolutionné ma gestion financière. J\'ai économisé 30% sur mes dépenses en seulement 3 mois !'
    },
    {
      name: 'Thomas Dubois',
      role: 'Développeur',
      avatar: 'TD',
      rating: 5,
      text: 'Interface intuitive et rapide. La synchronisation cloud est parfaite. Je recommande à 100% !'
    },
    {
      name: 'Marie Lefebvre',
      role: 'Étudiante',
      avatar: 'ML',
      rating: 5,
      text: 'Parfait pour mon budget étudiant. La version gratuite est déjà très complète. Merci BudgetPro !'
    }
  ];

  const faqs = [
    {
      question: 'Puis-je essayer BudgetPro gratuitement ?',
      answer: 'Oui ! Notre plan gratuit est disponible à vie sans carte bancaire. Pour les plans payants, profitez de 14 jours d\'essai gratuit.'
    },
    {
      question: 'Mes données sont-elles sécurisées ?',
      answer: 'Absolument. Nous utilisons un chiffrement AES-256, le même standard que les banques. Vos données sont hébergées sur des serveurs sécurisés en Europe (RGPD compliant).'
    },
    {
      question: 'Puis-je changer de plan à tout moment ?',
      answer: 'Oui, vous pouvez upgrader ou downgrader votre plan à tout moment. Les changements sont effectifs immédiatement et la facturation est ajustée au prorata.'
    },
    {
      question: 'BudgetPro fonctionne-t-il sur mobile ?',
      answer: 'Oui ! BudgetPro est accessible depuis n\'importe quel navigateur mobile. L\'interface est entièrement responsive et optimisée pour les smartphones et tablettes.'
    },
    {
      question: 'Proposez-vous des réductions pour les associations ?',
      answer: 'Oui, nous offrons des réductions jusqu\'à 50% pour les associations, ONG et étudiants. Contactez-nous pour plus d\'informations.'
    },
    {
      question: 'Puis-je annuler mon abonnement ?',
      answer: 'Oui, vous pouvez annuler à tout moment sans frais. Aucun engagement, aucune période minimum. Vos données restent accessibles.'
    }
  ];

  const stats = [
    { number: '50K+', label: 'Utilisateurs Actifs' },
    { number: '€2.5M', label: 'Économies Générées' },
    { number: '4.9/5', label: 'Note Moyenne' },
    { number: '99.9%', label: 'Disponibilité' }
  ];

  return (
    <div className="landing-page">
      {/* Header / Navigation */}
      <header className="landing-header">
        <div className="container">
          <div className="header-content">
            <Link to="/" className="logo">
              <i className="fas fa-chart-line"></i>
              <span>BudgetPro</span>
            </Link>
            <nav className="nav-menu">
              <a href="#features">Fonctionnalités</a>
              <a href="#pricing">Tarifs</a>
              <Link to="/blog">Blog</Link>
              <a href="#faq">FAQ</a>
            </nav>
            <div className="header-actions">
              <button 
                className="btn-icon-landing" 
                onClick={toggleTheme}
                title={isDark ? 'Mode clair' : 'Mode sombre'}
                aria-label={isDark ? 'Activer le mode clair' : 'Activer le mode sombre'}
              >
                <i className={`fas fa-${isDark ? 'sun' : 'moon'}`}></i>
              </button>
              <Link to="/login" className="btn-secondary">Connexion</Link>
              <Link to="/register" className="btn-primary">Essayer Gratuitement</Link>
              <button 
                className="mobile-menu-toggle"
                onClick={toggleMobileMenu}
                aria-label="Ouvrir le menu"
              >
                <i className="fas fa-bars"></i>
              </button>
            </div>
          </div>
        </div>
      </header>
      
      {/* Mobile Navigation */}
      <div className={`mobile-nav ${mobileMenuOpen ? 'open' : ''}`} onClick={closeMobileMenu}>
        <div className="mobile-nav-content" onClick={(e) => e.stopPropagation()}>
          <div className="mobile-nav-header">
            <Link to="/" className="logo" onClick={closeMobileMenu}>
              <i className="fas fa-chart-line"></i>
              <span>BudgetPro</span>
            </Link>
            <button className="mobile-nav-close" onClick={closeMobileMenu} aria-label="Fermer le menu">
              <i className="fas fa-times"></i>
            </button>
          </div>
          <nav className="mobile-nav-links">
            <a href="#features" onClick={closeMobileMenu}>Fonctionnalités</a>
            <a href="#pricing" onClick={closeMobileMenu}>Tarifs</a>
            <Link to="/blog" onClick={closeMobileMenu}>Blog</Link>
            <a href="#faq" onClick={closeMobileMenu}>FAQ</a>
          </nav>
          <div className="mobile-nav-actions">
            <Link to="/login" className="btn-secondary" onClick={closeMobileMenu}>
              <i className="fas fa-sign-in-alt"></i>
              Connexion
            </Link>
            <Link to="/register" className="btn-primary" onClick={closeMobileMenu}>
              <i className="fas fa-rocket"></i>
              Essayer Gratuitement
            </Link>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <main id="main-content">
      {/* Hero Section */}
      <section className="hero-section">
        <div className="container">
          <div className="hero-content">
            <div className="hero-text">
              <div className="badge">🚀 +10,000 nouveaux utilisateurs ce mois</div>
              <h1>
                Prenez le contrôle de <span className="gradient-text">vos finances</span> dès aujourd'hui
              </h1>
              <p className="hero-description">
                BudgetPro est l'application #1 de gestion budgétaire en France.
                Suivez vos dépenses, économisez plus et atteignez vos objectifs financiers 3x plus vite.
              </p>
              <div className="hero-cta">
                <Link to="/register" className="btn-primary btn-large">
                  <i className="fas fa-rocket"></i>
                  Commencer Gratuitement
                </Link>
                <Link to="/demo" className="btn-secondary btn-large">
                  <i className="fas fa-play"></i>
                  Voir la Démo
                </Link>
              </div>
              <div className="hero-trust">
                <div className="trust-item">
                  <i className="fas fa-check-circle"></i>
                  <span>Gratuit à vie</span>
                </div>
                <div className="trust-item">
                  <i className="fas fa-check-circle"></i>
                  <span>Sans carte bancaire</span>
                </div>
                <div className="trust-item">
                  <i className="fas fa-check-circle"></i>
                  <span>Setup en 2 minutes</span>
                </div>
              </div>
            </div>
            <div className="hero-image">
              <div className="dashboard-preview">
                <div className="preview-card">
                  <div className="card-header">
                    <span>Dashboard</span>
                    <span className="live-dot">🟢 Live</span>
                  </div>
                  <div className="preview-stats">
                    <div className="stat-item">
                      <span className="stat-label">Revenus</span>
                      <span className="stat-value green">+3,250€</span>
                    </div>
                    <div className="stat-item">
                      <span className="stat-label">Dépenses</span>
                      <span className="stat-value red">-2,180€</span>
                    </div>
                    <div className="stat-item">
                      <span className="stat-label">Épargne</span>
                      <span className="stat-value blue">+1,070€</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="stats-section">
        <div className="container">
          <div className="stats-grid">
            {stats.map((stat, index) => (
              <div 
                className="stat-card animate-on-scroll" 
                key={index}
                style={{ transitionDelay: `${index * 100}ms` }}
              >
                <div className="stat-number">{stat.number}</div>
                <div className="stat-label">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="features-section">
        <div className="container">
          <div className="section-header animate-on-scroll">
            <span className="section-badge">Fonctionnalités</span>
            <h2>Tout ce dont vous avez besoin pour gérer votre budget</h2>
            <p>Des outils puissants pour une gestion financière simplifiée</p>
          </div>
          <div className="features-grid">
            {features.map((feature, index) => (
              <div 
                className="feature-card animate-on-scroll" 
                key={index}
                style={{ transitionDelay: `${index * 100}ms` }}
              >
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

      {/* Pricing Section */}
      <section id="pricing" className="pricing-section">
        <div className="container">
          <div className="section-header animate-on-scroll">
            <span className="section-badge">Tarifs</span>
            <h2>Un plan pour chaque besoin</h2>
            <p>Commencez gratuitement, upgradez quand vous voulez</p>
          </div>
          
          {/* Toggle Mensuel / Annuel */}
          <div className="pricing-toggle">
            <span className={!isAnnual ? 'active' : ''}>Mensuel</span>
            <button 
              className={`toggle-switch ${isAnnual ? 'annual' : ''}`}
              onClick={() => setIsAnnual(!isAnnual)}
              aria-label="Basculer entre mensuel et annuel"
            >
              <span className="toggle-slider"></span>
            </button>
            <span className={isAnnual ? 'active' : ''}>
              Annuel
              <span className="savings-badge">-17%</span>
            </span>
          </div>

          <div className="pricing-grid">
            {pricing.map((plan, index) => (
              <div 
                key={index} 
                className="animate-on-scroll"
                style={{ transitionDelay: `${index * 150}ms` }}
              >
                <PricingCard plan={plan} isAnnual={isAnnual} />
              </div>
            ))}
          </div>
          <div className="pricing-footer">
            <p>💳 Tous les plans incluent une garantie satisfait ou remboursé de 30 jours</p>
            <p className="pricing-note">🔒 Paiement sécurisé • Sans engagement • Annulation à tout moment</p>
          </div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section id="testimonials" className="testimonials-section">
        <div className="container">
          <div className="section-header animate-on-scroll">
            <span className="section-badge">Témoignages</span>
            <h2>Ils nous font confiance</h2>
            <p>Découvrez ce que disent nos utilisateurs</p>
          </div>
          <div className="testimonials-grid">
            {testimonials.map((testimonial, index) => (
              <div 
                className="testimonial-card animate-on-scroll" 
                key={index}
                style={{ transitionDelay: `${index * 150}ms` }}
              >
                <div className="testimonial-rating">
                  {[...Array(testimonial.rating)].map((_, i) => (
                    <i className="fas fa-star" key={i}></i>
                  ))}
                </div>
                <p className="testimonial-text">"{testimonial.text}"</p>
                <div className="testimonial-author">
                  <div className="author-avatar">{testimonial.avatar}</div>
                  <div className="author-info">
                    <div className="author-name">{testimonial.name}</div>
                    <div className="author-role">{testimonial.role}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Blog/Tips Section */}
      <section id="blog" className="blog-section">
        <div className="container">
          <div className="section-header animate-on-scroll">
            <span className="section-badge">
              <i className="fas fa-lightbulb"></i> Astuces
            </span>
            <h2>Conseils pour mieux gérer votre argent</h2>
            <p>Découvrez nos derniers articles pour optimiser vos finances</p>
          </div>
          <div className="blog-grid">
            {blogPosts.map((post) => (
              <Link to={`/blog/${post.slug}`} className="blog-card animate-on-scroll" key={post.id}>
                <div className="blog-card-image">
                  {post.coverImage ? (
                    <img src={post.coverImage} alt={post.title} loading="lazy" />
                  ) : (
                    <div className="blog-card-placeholder">
                      <i className="fas fa-newspaper"></i>
                    </div>
                  )}
                  <span className="blog-card-category">{post.category}</span>
                </div>
                <div className="blog-card-content">
                  <h3>{post.title}</h3>
                  <p>{post.excerpt}</p>
                  <div className="blog-card-meta">
                    <span><i className="fas fa-clock"></i> {post.readTime || 5} min</span>
                    <span className="blog-card-link">
                      Lire <i className="fas fa-arrow-right"></i>
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
          <div className="blog-cta animate-on-scroll">
            <Link to="/blog" className="btn-secondary btn-large">
              <i className="fas fa-th-large"></i> Voir tous les articles
            </Link>
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section id="faq" className="faq-section">
        <div className="container">
          <div className="section-header animate-on-scroll">
            <span className="section-badge">FAQ</span>
            <h2>Questions Fréquentes</h2>
            <p>Tout ce que vous devez savoir sur BudgetPro</p>
          </div>
          <div className="faq-grid">
            {faqs.map((faq, index) => (
              <div 
                className={`faq-item ${faqOpen === index ? 'open' : ''}`} 
                key={index}
              >
                <div className="faq-question" onClick={() => toggleFaq(index)}>
                  <h3>{faq.question}</h3>
                  <i className={`fas fa-chevron-down`}></i>
                </div>
                <div className="faq-answer">
                  <p>{faq.answer}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="cta-section">
        <div className="container">
          <div className="cta-content animate-on-scroll">
            <h2>Prêt à transformer votre gestion financière ?</h2>
            <p>Rejoignez 50,000+ utilisateurs qui économisent déjà avec BudgetPro</p>
            <Link to="/register" className="btn-primary btn-large">
              <i className="fas fa-rocket"></i>
              Commencer Gratuitement
            </Link>
            <p className="cta-note">✓ Gratuit à vie • ✓ Sans carte bancaire • ✓ Setup en 2 min</p>
          </div>
        </div>
      </section>
      </main>

      {/* Footer */}
      <footer className="landing-footer">
        <div className="container">
          <div className="footer-grid">
            <div className="footer-col">
              <Link to="/" className="footer-logo">
                <i className="fas fa-chart-line"></i>
                <span>BudgetPro</span>
              </Link>
              <p>L'application #1 de gestion budgétaire en France</p>
              <div className="social-links">
                <a href="https://twitter.com/budgetpro" target="_blank" rel="noopener noreferrer" aria-label="Twitter">
                  <i className="fab fa-twitter"></i>
                </a>
                <a href="https://facebook.com/budgetpro" target="_blank" rel="noopener noreferrer" aria-label="Facebook">
                  <i className="fab fa-facebook"></i>
                </a>
                <a href="https://linkedin.com/company/budgetpro" target="_blank" rel="noopener noreferrer" aria-label="LinkedIn">
                  <i className="fab fa-linkedin"></i>
                </a>
                <a href="https://instagram.com/budgetpro" target="_blank" rel="noopener noreferrer" aria-label="Instagram">
                  <i className="fab fa-instagram"></i>
                </a>
              </div>
            </div>
            <div className="footer-col">
              <h3>Produit</h3>
              <ul>
                <li><a href="#features">Fonctionnalités</a></li>
                <li><a href="#pricing">Tarifs</a></li>
                <li><a href="#faq">FAQ</a></li>
                <li><Link to="/support">Support</Link></li>
              </ul>
            </div>
            <div className="footer-col">
              <h3>Ressources</h3>
              <ul>
                <li><Link to="/blog">Blog</Link></li>
                <li><Link to="/about">À propos</Link></li>
                <li><Link to="/contact">Contact</Link></li>
              </ul>
            </div>
            <div className="footer-col">
              <h3>Légal</h3>
              <ul>
                <li><Link to="/terms">CGU</Link></li>
                <li><Link to="/privacy">Confidentialité</Link></li>
                <li><Link to="/cookies">Cookies</Link></li>
                <li><Link to="/legal">Mentions légales</Link></li>
              </ul>
            </div>
          </div>
          <div className="footer-bottom">
            <p>&copy; 2026 BudgetPro. Tous droits réservés.</p>
            <p>Made with ❤️ in France</p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;
