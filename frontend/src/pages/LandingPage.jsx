import { useState, useEffect, useRef, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useTheme } from '../context/ThemeContext';
import SEOHead from '../components/SEOHead';
import PricingCard from '../components/PricingCard';
import LanguageSelector from '../components/LanguageSelector';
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
  const { t, i18n } = useTranslation();
  const { isDark, toggleTheme } = useTheme();
  const [faqOpen, setFaqOpen] = useState(null);
  const [showAllFaqs, setShowAllFaqs] = useState(false);
  const [isAnnual, setIsAnnual] = useState(true); // Annuel par défaut
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [blogPosts, setBlogPosts] = useState(staticBlogPosts);
  const [loadingBlog, setLoadingBlog] = useState(true);
  
  const isEn = i18n.language === 'en';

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
      } catch {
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
      title: t('features.security.title'),
      description: t('features.security.description')
    },
    {
      icon: 'fa-sync',
      title: t('features.sync.title'),
      description: t('features.sync.description')
    },
    {
      icon: 'fa-chart-line',
      title: t('features.analytics.title'),
      description: t('features.analytics.description')
    },
    {
      icon: 'fa-bullseye',
      title: t('features.goals.title'),
      description: t('features.goals.description')
    },
    {
      icon: 'fa-file-export',
      title: t('features.export.title'),
      description: t('features.export.description')
    },
    {
      icon: 'fa-brain',
      title: t('features.ai.title'),
      description: t('features.ai.description')
    }
  ];

  // Textes de pricing selon la langue
  const pricingTexts = {
    freeForever: i18n.language === 'en' ? 'forever' : 'pour toujours',
    perMonth: i18n.language === 'en' ? '/month' : '/mois',
    perYear: i18n.language === 'en' ? '/year' : '/an',
    popular: i18n.language === 'en' ? 'POPULAR' : 'POPULAIRE'
  };

  // Convertir la config centralisée en format pour PricingCard
  const pricingPlans = PRICING_DISPLAY.map(planConfig => {
    const pricing = PRICING[planConfig.plan];
    // Formatage du prix selon la langue : EN = "9.90", FR = "9,90"
    const formatPrice = (price) => {
      if (price === 0) return i18n.language === 'en' ? 'FREE' : 'GRATUIT';
      return i18n.language === 'en' 
        ? price.toFixed(2) 
        : price.toFixed(2).replace('.', ',');
    };
    return {
      name: t(`pricing.${planConfig.plan}.name`),
      monthlyPrice: formatPrice(planConfig.monthlyPrice),
      annualPrice: formatPrice(planConfig.annualPrice),
      period: planConfig.monthlyPrice === 0 ? pricingTexts.freeForever : pricingTexts.perMonth,
      annualPeriod: pricingTexts.perYear,
      description: t(`pricing.${planConfig.plan}.description`),
      planName: planConfig.plan,
      priceId: pricing.stripePriceId?.monthly || null,
      annualPriceId: pricing.stripePriceId?.annual || null,
      features: planConfig.features.filter(f => f.included).map(f => ({
        text: f.text,
        highlight: f.highlight || false
      })),
      notIncluded: planConfig.notIncluded || planConfig.features.filter(f => !f.included).map(f => f.text),
      badge: planConfig.badge || (planConfig.popular ? pricingTexts.popular : null),
      cta: t(`pricing.${planConfig.plan}.cta`),
      ctaSubtext: planConfig.ctaSubtext || null,
      ctaSecondary: planConfig.ctaSecondary || null,
      ctaIcon: planConfig.ctaIcon,
      highlighted: planConfig.popular,
      enterprise: planConfig.enterprise || false,
      savings: planConfig.savings || null,
      trialDays: planConfig.trialDays || null,
      hideTrialBadge: planConfig.hideTrialBadge || false,
      annualMonthlyEquivalent: planConfig.annualMonthlyEquivalent || null,
      annualTotalPrice: planConfig.annualTotalPrice || null,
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
    period: plan.planName === 'free' ? pricingTexts.freeForever : (isAnnual ? pricingTexts.perYear : pricingTexts.perMonth),
    priceId: isAnnual ? plan.annualPriceId : plan.priceId
  }));

  const testimonials = [
    {
      name: t('testimonials.t1.name'),
      role: t('testimonials.t1.role'),
      avatar: 'SM',
      rating: 5,
      text: t('testimonials.t1.text')
    },
    {
      name: t('testimonials.t2.name'),
      role: t('testimonials.t2.role'),
      avatar: 'TD',
      rating: 5,
      text: t('testimonials.t2.text')
    },
    {
      name: t('testimonials.t3.name'),
      role: t('testimonials.t3.role'),
      avatar: 'ML',
      rating: 5,
      text: t('testimonials.t3.text')
    }
  ];

  const faqKeys = Array.from({ length: 30 }, (_, i) => `q${i + 1}`);
  const faqs = faqKeys.map(key => ({
    question: t(`faq.${key}.question`),
    answer: t(`faq.${key}.answer`)
  }));

  const stats = [
    { number: '50K+', label: t('stats.activeUsers') },
    { number: i18n.language === 'en' ? '$2.5M' : '€2.5M', label: t('stats.savingsGenerated') },
    { number: '4.9/5', label: t('stats.averageRating') },
    { number: '99.9%', label: t('stats.uptime') }
  ];

  return (
    <div className="landing-page">
      <SEOHead
        title={isEn ? 'BudgetPro - Free Budget Management App | #1 in France' : 'BudgetPro - Gestion de Budget Gratuite | App #1 France'}
        description={isEn ? 'Free personal and family budget management app. Track your monthly budget, monitor spending, and reach your financial goals.' : 'Application gratuite de gestion de budget personnel et familial. Gérez votre budget mensuel, suivez vos dépenses et atteignez vos objectifs financiers.'}
        path="/"
      />
      {/* Header / Navigation */}
      <header className="landing-header">
        <div className="container">
          <div className="header-content">
            <Link to="/" className="logo">
              <i className="fas fa-chart-line"></i>
              <span>BudgetPro</span>
            </Link>
            <nav className="nav-menu">
              <a href="#features">{t('nav.features')}</a>
              <a href="#no-scan">{isEn ? 'Transparency' : 'Transparence'}</a>
              <a href="#pricing">{t('nav.pricing')}</a>
              <Link to="/blog">{t('common.blog')}</Link>
              <a href="#faq">{t('nav.faq')}</a>
            </nav>
            <div className="header-actions">
              <LanguageSelector />
              <button 
                className="btn-icon-landing" 
                onClick={toggleTheme}
                title={isDark ? t('common.lightMode') : t('common.darkMode')}
                aria-label={isDark ? t('common.lightMode') : t('common.darkMode')}
              >
                <i className={`fas fa-${isDark ? 'sun' : 'moon'}`}></i>
              </button>
              <Link to="/login" className="btn-secondary">{t('common.login')}</Link>
              <Link to="/register" className="btn-primary">{t('common.tryFree')}</Link>
              <button 
                className="mobile-menu-toggle"
                onClick={toggleMobileMenu}
                aria-label={t('nav.openMenu')}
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
            <button className="mobile-nav-close" onClick={closeMobileMenu} aria-label={t('nav.closeMenu')}>
              <i className="fas fa-times"></i>
            </button>
          </div>
          <nav className="mobile-nav-links">
            <a href="#features" onClick={closeMobileMenu}>{t('nav.features')}</a>
            <a href="#no-scan" onClick={closeMobileMenu}>{isEn ? 'Transparency' : 'Transparence'}</a>
            <a href="#pricing" onClick={closeMobileMenu}>{t('nav.pricing')}</a>
            <Link to="/blog" onClick={closeMobileMenu}>{t('common.blog')}</Link>
            <a href="#faq" onClick={closeMobileMenu}>{t('nav.faq')}</a>
          </nav>
          <div className="mobile-nav-actions">
            <LanguageSelector variant="minimal" />
            <Link to="/login" className="btn-secondary" onClick={closeMobileMenu}>
              <i className="fas fa-sign-in-alt"></i>
              {t('common.login')}
            </Link>
            <Link to="/register" className="btn-primary" onClick={closeMobileMenu}>
              <i className="fas fa-rocket"></i>
              {t('common.tryFree')}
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
              <div className="badge">{t('hero.badge')}</div>
              <h1>
                {t('hero.title')} <span className="gradient-text">{t('hero.titleHighlight')}</span> {t('hero.titleEnd')}
              </h1>
              <p className="hero-description">
                {t('hero.description')}
              </p>
              <div className="hero-cta">
                <Link to="/register" className="btn-primary btn-large">
                  <i className="fas fa-rocket"></i>
                  {t('common.startFree')}
                </Link>
                <Link to="/demo" className="btn-secondary btn-large">
                  <i className="fas fa-play"></i>
                  {t('common.watchDemo')}
                </Link>
              </div>
              <div className="hero-trust">
                <div className="trust-item">
                  <i className="fas fa-check-circle"></i>
                  <span>{t('hero.trustFree')}</span>
                </div>
                <div className="trust-item">
                  <i className="fas fa-check-circle"></i>
                  <span>{t('hero.trustNoCard')}</span>
                </div>
                <div className="trust-item">
                  <i className="fas fa-check-circle"></i>
                  <span>{t('hero.trustSetup')}</span>
                </div>
              </div>
              <div className="hero-urgency">
                <div className="urgency-badge">
                  <i className="fas fa-gift"></i>
                  <span>{i18n.language === 'en' ? '7-day free trial on all paid plans — No commitment' : 'Essai gratuit 7 jours sur tous les plans payants — Sans engagement'}</span>
                </div>
              </div>
            </div>
            <div className="hero-image">
              <div className="dashboard-preview">
                <div className="preview-card">
                  <div className="card-header">
                    <span>{t('preview.dashboard')}</span>
                    <span className="live-dot">{t('preview.live')}</span>
                  </div>
                  <div className="preview-stats">
                    <div className="stat-item">
                      <span className="stat-label">{t('preview.income')}</span>
                      <span className="stat-value green">{i18n.language === 'en' ? '+$3,250' : '+3,250€'}</span>
                    </div>
                    <div className="stat-item">
                      <span className="stat-label">{t('preview.expenses')}</span>
                      <span className="stat-value red">{i18n.language === 'en' ? '-$2,180' : '-2,180€'}</span>
                    </div>
                    <div className="stat-item">
                      <span className="stat-label">{t('preview.savings')}</span>
                      <span className="stat-value blue">{i18n.language === 'en' ? '+$1,070' : '+1,070€'}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Social Proof Banner - Animated */}
      <section className="social-proof-banner">
        <div className="container">
          <div className="proof-ticker">
            <div className="proof-item">
              <i className="fas fa-users"></i>
              <span><strong>50K+</strong> {t('stats.activeUsers')}</span>
            </div>
            <div className="proof-divider"></div>
            <div className="proof-item">
              <i className="fas fa-star"></i>
              <span><strong>4.9/5</strong> {t('stats.averageRating')}</span>
            </div>
            <div className="proof-divider"></div>
            <div className="proof-item">
              <i className="fas fa-piggy-bank"></i>
              <span><strong>{i18n.language === 'en' ? '$2.5M' : '2.5M€'}</strong> {t('stats.savingsGenerated')}</span>
            </div>
            <div className="proof-divider"></div>
            <div className="proof-item">
              <i className="fas fa-shield-alt"></i>
              <span><strong>99.9%</strong> {t('stats.uptime')}</span>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works - 3 Steps */}
      <section className="how-it-works-section">
        <div className="container">
          <div className="section-header animate-on-scroll">
            <span className="section-badge">
              <i className="fas fa-magic"></i> {i18n.language === 'en' ? 'Simple' : 'Simple'}
            </span>
            <h2>{i18n.language === 'en' ? 'Get started in 3 steps' : 'Commencez en 3 étapes'}</h2>
            <p>{i18n.language === 'en' ? 'No technical knowledge needed. Ready in 2 minutes.' : 'Aucune connaissance technique requise. Prêt en 2 minutes.'}</p>
          </div>
          <div className="steps-grid">
            <div className="step-card animate-on-scroll">
              <div className="step-number">1</div>
              <div className="step-icon"><i className="fas fa-user-plus"></i></div>
              <h3>{i18n.language === 'en' ? 'Create your account' : 'Créez votre compte'}</h3>
              <p>{i18n.language === 'en' ? 'Free, no credit card required. 30 seconds max.' : 'Gratuit, sans carte bancaire. 30 secondes max.'}</p>
            </div>
            <div className="step-arrow"><i className="fas fa-arrow-right"></i></div>
            <div className="step-card animate-on-scroll" style={{ transitionDelay: '150ms' }}>
              <div className="step-number">2</div>
              <div className="step-icon"><i className="fas fa-edit"></i></div>
              <h3>{i18n.language === 'en' ? 'Enter your budget' : 'Entrez votre budget'}</h3>
              <p>{i18n.language === 'en' ? 'Income, expenses, savings... Everything in one place.' : 'Revenus, dépenses, épargne... Tout au même endroit.'}</p>
            </div>
            <div className="step-arrow"><i className="fas fa-arrow-right"></i></div>
            <div className="step-card animate-on-scroll" style={{ transitionDelay: '300ms' }}>
              <div className="step-number">3</div>
              <div className="step-icon"><i className="fas fa-chart-pie"></i></div>
              <h3>{i18n.language === 'en' ? 'Track & save' : 'Suivez & économisez'}</h3>
              <p>{i18n.language === 'en' ? 'Visualize your finances and save more every month.' : 'Visualisez vos finances et économisez chaque mois.'}</p>
            </div>
          </div>
          <div className="steps-cta">
            <Link to="/register" className="btn-primary btn-large">
              <i className="fas fa-rocket"></i>
              {t('common.startFree')}
            </Link>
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

      {/* Section : Pourquoi nous ne faisons pas de scan agressif */}
      <section id="no-scan" className="no-scan-section">
        <div className="container">
          <div className="section-header animate-on-scroll">
            <span className="section-badge">
              <i className="fas fa-shield-alt"></i> {isEn ? 'Transparency' : 'Transparence'}
            </span>
            <h2>{isEn ? 'Why we don\'t do aggressive bank scanning' : 'Pourquoi nous ne faisons pas de scan agressif'}</h2>
            <p>{isEn 
              ? 'Your finances deserve respect. Here is our approach.' 
              : 'Vos finances méritent le respect. Voici notre approche.'}
            </p>
          </div>
          <div className="no-scan-grid">
            <div className="no-scan-card animate-on-scroll">
              <div className="no-scan-icon"><i className="fas fa-user-shield"></i></div>
              <h3>{isEn ? 'You stay in control' : 'Vous restez aux commandes'}</h3>
              <p>{isEn 
                ? 'No automatic connection to your bank. You decide when to import via CSV.' 
                : 'Pas de connexion automatique à votre banque. Vous décidez quand importer via CSV.'}
              </p>
            </div>
            <div className="no-scan-card animate-on-scroll" style={{ transitionDelay: '100ms' }}>
              <div className="no-scan-icon"><i className="fas fa-database"></i></div>
              <h3>{isEn ? 'No intrusive data collection' : 'Pas de collecte intrusive'}</h3>
              <p>{isEn 
                ? 'We only store what you enter. No tracking of your spending habits.' 
                : 'Nous ne stockons que ce que vous saisissez. Aucun pistage de vos habitudes.'}
              </p>
            </div>
            <div className="no-scan-card animate-on-scroll" style={{ transitionDelay: '200ms' }}>
              <div className="no-scan-icon"><i className="fas fa-hand-holding-heart"></i></div>
              <h3>{isEn ? 'Serious and accessible' : 'Sérieux et accessible'}</h3>
              <p>{isEn 
                ? 'Premium tool, without the aggressive practices. For your peace of mind.' 
                : 'Outil premium, sans les pratiques agressives. Pour votre sérénité.'}
              </p>
            </div>
          </div>
          <p className="no-scan-tagline">{isEn 
            ? 'Your budget, your rules. We accompany you without encroaching.' 
            : 'Votre budget, vos règles. Nous vous accompagnons sans empiéter.'}
          </p>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="features-section">
        <div className="container">
          <div className="section-header animate-on-scroll">
            <span className="section-badge">{t('features.badge')}</span>
            <h2>{t('features.title')}</h2>
            <p>{t('features.subtitle')}</p>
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
            <span className="section-badge">{t('pricing.badge')}</span>
            <h2>{t('pricing.title')}</h2>
            <p>{t('pricing.subtitle')}</p>
          </div>
          
          {/* Toggle Mensuel / Annuel */}
          <div className="pricing-toggle">
            <span className={!isAnnual ? 'active' : ''}>{t('common.monthly')}</span>
            <button 
              className={`toggle-switch ${isAnnual ? 'annual' : ''}`}
              onClick={() => setIsAnnual(!isAnnual)}
              aria-label={t('pricing.toggle')}
            >
              <span className="toggle-slider"></span>
            </button>
            <span className={isAnnual ? 'active' : ''}>
              {t('common.annual')}
              <span className="savings-badge">{t('pricing.savings')}</span>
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
          {/* Réassurance */}
          <div className="pricing-reassurance">
            <span><i className="fas fa-lock"></i> {isEn ? 'Secure payment' : 'Paiement sécurisé'}</span>
            <span><i className="fas fa-mouse-pointer"></i> {isEn ? 'Cancel in 1 click' : 'Résiliation en 1 clic'}</span>
            <span><i className="fas fa-handshake"></i> {isEn ? 'No commitment' : 'Sans engagement'}</span>
            <span><i className="fas fa-flag"></i> {isEn ? 'Data hosted in France' : 'Données hébergées en France'}</span>
          </div>

          {/* Tableau comparatif */}
          <div className="pricing-comparison animate-on-scroll">
            <h3>{isEn ? 'Compare our plans' : 'Comparez nos offres'}</h3>
            <div className="comparison-table-wrapper">
              <table className="comparison-table">
                <thead>
                  <tr>
                    <th>{isEn ? 'Features' : 'Fonctionnalités'}</th>
                    <th>{isEn ? 'Free' : 'Gratuit'}</th>
                    <th className="highlighted">Pro</th>
                    <th>{isEn ? 'Business' : 'Entreprise'}</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>{isEn ? 'Monthly budgets' : 'Budgets mensuels'}</td>
                    <td>1</td>
                    <td className="highlighted">{isEn ? 'Unlimited' : 'Illimités'}</td>
                    <td>{isEn ? 'Unlimited' : 'Illimités'}</td>
                  </tr>
                  <tr>
                    <td>{isEn ? 'History' : 'Historique'}</td>
                    <td>{isEn ? '1 month' : '1 mois'}</td>
                    <td className="highlighted">{isEn ? 'Unlimited' : 'Illimité'}</td>
                    <td>{isEn ? '10 years' : '10 ans'}</td>
                  </tr>
                  <tr>
                    <td>{isEn ? 'Financial health score' : 'Score santé financière'}</td>
                    <td><i className="fas fa-times"></i></td>
                    <td className="highlighted"><i className="fas fa-check"></i></td>
                    <td><i className="fas fa-check"></i></td>
                  </tr>
                  <tr>
                    <td>{isEn ? 'AI advice' : 'Conseils IA'}</td>
                    <td><i className="fas fa-times"></i></td>
                    <td className="highlighted"><i className="fas fa-check"></i></td>
                    <td><i className="fas fa-check"></i></td>
                  </tr>
                  <tr>
                    <td>{isEn ? 'Savings goals' : 'Objectifs d\'épargne'}</td>
                    <td><i className="fas fa-times"></i></td>
                    <td className="highlighted"><i className="fas fa-check"></i></td>
                    <td><i className="fas fa-check"></i></td>
                  </tr>
                  <tr>
                    <td>{isEn ? 'Bank CSV import' : 'Import CSV bancaire'}</td>
                    <td><i className="fas fa-times"></i></td>
                    <td className="highlighted"><i className="fas fa-check"></i></td>
                    <td><i className="fas fa-check"></i></td>
                  </tr>
                  <tr>
                    <td>{isEn ? 'Personal/Business separation' : 'Séparation Perso/Pro'}</td>
                    <td><i className="fas fa-times"></i></td>
                    <td className="highlighted"><i className="fas fa-times"></i></td>
                    <td><i className="fas fa-check"></i></td>
                  </tr>
                  <tr>
                    <td>{isEn ? 'URSSAF tax calculator' : 'Calcul charges URSSAF'}</td>
                    <td><i className="fas fa-times"></i></td>
                    <td className="highlighted"><i className="fas fa-times"></i></td>
                    <td><i className="fas fa-check"></i></td>
                  </tr>
                  <tr>
                    <td>{isEn ? 'Accounting export' : 'Export comptable'}</td>
                    <td><i className="fas fa-times"></i></td>
                    <td className="highlighted"><i className="fas fa-times"></i></td>
                    <td><i className="fas fa-check"></i></td>
                  </tr>
                  <tr>
                    <td>Support</td>
                    <td>{isEn ? 'Community' : 'Communautaire'}</td>
                    <td className="highlighted">{isEn ? 'Priority' : 'Prioritaire'}</td>
                    <td>{isEn ? 'Phone' : 'Téléphonique'}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <div className="pricing-footer">
            <p>{t('pricing.guarantee')}</p>
            <p className="pricing-note">{t('pricing.secure')}</p>
          </div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section id="testimonials" className="testimonials-section">
        <div className="container">
          <div className="section-header animate-on-scroll">
            <span className="section-badge">{t('testimonials.badge')}</span>
            <h2>{t('testimonials.title')}</h2>
            <p>{t('testimonials.subtitle')}</p>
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
          <div className="section-header">
            <span className="section-badge">
              <i className="fas fa-lightbulb"></i> {t('blog.badge')}
            </span>
            <h2>{t('blog.title')}</h2>
            <p>{t('blog.subtitle')}</p>
          </div>
          <div className="blog-grid">
            {blogPosts.map((post) => (
              <Link to={`/blog/${post.slug}`} className="blog-card" key={post.id}>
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
                    <span><i className="fas fa-clock"></i> {post.readTime || 5} {t('common.min')}</span>
                    <span className="blog-card-link">
                      {t('blog.read')} <i className="fas fa-arrow-right"></i>
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
          <div className="blog-cta">
            <Link to="/blog" className="btn-secondary btn-large">
              <i className="fas fa-th-large"></i> {t('common.viewAllArticles')}
            </Link>
          </div>
        </div>
      </section>

      {/* FAQ Section - SEO optimized */}
      <section id="faq" className="faq-section" itemScope itemType="https://schema.org/FAQPage">
        <div className="container">
          <div className="section-header animate-on-scroll">
            <span className="section-badge">{t('faq.badge')}</span>
            <h2>{t('faq.title')}</h2>
            <p>{t('faq.subtitle')}</p>
          </div>
          <div className="faq-grid">
            {(showAllFaqs ? faqs : faqs.slice(0, 8)).map((faq, index) => (
              <div 
                className={`faq-item ${faqOpen === index ? 'open' : ''}`} 
                key={index}
                itemScope
                itemProp="mainEntity"
                itemType="https://schema.org/Question"
              >
                <div className="faq-question" onClick={() => toggleFaq(index)}>
                  <h3 itemProp="name">{faq.question}</h3>
                  <i className="fas fa-chevron-down"></i>
                </div>
                <div className="faq-answer" itemScope itemProp="acceptedAnswer" itemType="https://schema.org/Answer">
                  <p itemProp="text">{faq.answer}</p>
                </div>
              </div>
            ))}
          </div>
          {!showAllFaqs && faqs.length > 8 && (
            <div className="faq-show-more">
              <button onClick={() => setShowAllFaqs(true)} className="btn-show-more">
                <i className="fas fa-plus-circle"></i>
                {i18n.language === 'en' ? `Show ${faqs.length - 8} more questions` : `Voir les ${faqs.length - 8} autres questions`}
              </button>
            </div>
          )}
        </div>
      </section>

      {/* CTA Section */}
      <section className="cta-section">
        <div className="container">
          <div className="cta-content animate-on-scroll">
            <h2>{t('cta.title')}</h2>
            <p>{t('cta.subtitle')}</p>
            <Link to="/register" className="btn-primary btn-large">
              <i className="fas fa-rocket"></i>
              {t('common.startFree')}
            </Link>
            <p className="cta-note">{t('cta.note')}</p>
            <div className="cta-trust-badges">
              <div className="cta-trust-badge">
                <i className="fas fa-shield-alt"></i>
                <span>{i18n.language === 'en' ? 'GDPR compliant' : 'Conforme RGPD'}</span>
              </div>
              <div className="cta-trust-badge">
                <i className="fas fa-lock"></i>
                <span>{i18n.language === 'en' ? 'AES-256 encryption' : 'Chiffrement AES-256'}</span>
              </div>
              <div className="cta-trust-badge">
                <i className="fas fa-server"></i>
                <span>{i18n.language === 'en' ? 'EU servers' : 'Serveurs EU'}</span>
              </div>
              <div className="cta-trust-badge">
                <i className="fas fa-star"></i>
                <span>4.9/5</span>
              </div>
            </div>
          </div>
        </div>
      </section>
      </main>

      {/* Floating CTA - Mobile */}
      <div className="floating-cta-mobile">
        <Link to="/register" className="floating-cta-btn">
          <i className="fas fa-rocket"></i>
          {t('common.startFree')}
        </Link>
      </div>

      {/* Footer */}
      <footer className="landing-footer">
        <div className="container">
          <div className="footer-grid">
            <div className="footer-col">
              <Link to="/" className="footer-logo">
                <i className="fas fa-chart-line"></i>
                <span>BudgetPro</span>
              </Link>
              <p>{t('footer.tagline')}</p>
              <div className="social-links">
                <a href="https://www.instagram.com/budgetprofr/" target="_blank" rel="noopener noreferrer" aria-label="Instagram">
                  <i className="fab fa-instagram"></i>
                </a>
                <a href="https://www.facebook.com/profile.php?id=61578298233209" target="_blank" rel="noopener noreferrer" aria-label="Facebook">
                  <i className="fab fa-facebook"></i>
                </a>
                <a href="https://www.youtube.com/channel/UCfCfhPl-7LQXWjHcIQwaE3Q" target="_blank" rel="noopener noreferrer" aria-label="YouTube">
                  <i className="fab fa-youtube"></i>
                </a>
                <a href="https://www.linkedin.com/company/budgetpro/" target="_blank" rel="noopener noreferrer" aria-label="LinkedIn">
                  <i className="fab fa-linkedin"></i>
                </a>
              </div>
            </div>
            <div className="footer-col">
              <h3>{t('footer.product')}</h3>
              <ul>
                <li><a href="#features">{t('nav.features')}</a></li>
                <li><a href="#pricing">{t('nav.pricing')}</a></li>
                <li><a href="#faq">{t('nav.faq')}</a></li>
                <li><Link to="/support">{t('common.support')}</Link></li>
              </ul>
            </div>
            <div className="footer-col">
              <h3>{t('footer.resources')}</h3>
              <ul>
                <li><Link to="/blog">{t('common.blog')}</Link></li>
                <li><Link to="/about">{t('common.about')}</Link></li>
                <li><Link to="/contact">{t('common.contact')}</Link></li>
              </ul>
            </div>
            <div className="footer-col">
              <h3>{t('footer.legal')}</h3>
              <ul>
                <li><Link to="/terms">{t('footer.terms')}</Link></li>
                <li><Link to="/privacy">{t('footer.privacy')}</Link></li>
                <li><Link to="/cookies">{t('footer.cookies')}</Link></li>
                <li><Link to="/legal">{t('footer.legalNotice')}</Link></li>
              </ul>
            </div>
          </div>
          <div className="footer-bottom">
            <p>{t('footer.copyright')}</p>
            <p>{t('footer.madeWith')}</p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;
