import { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useTheme } from '../context/ThemeContext';
import SEOHead from '../components/SEOHead';
import PricingCard from '../components/PricingCard';
import LanguageSelector from '../components/LanguageSelector';
import LandingDemoWidget from '../components/LandingDemoWidget';
import { Button } from '../components/ui';
import FEATURE_FLAGS from '../config/featureFlags';
import { PRICING_DISPLAY, PRICING } from '../config/subscriptionConfig';
import { trackLandingCtaClick } from '../lib/analytics';
import blogService from '../services/blogService';
import './LandingPage.css';
import './LandingPage-aurora.css';

const BRAND_LOGO = '/mascots/tiger/logo/logobudgetpro.png';
const HERO_TIGER = '/mascots/tiger/emotions/tiger-emotion-proud.webp';
const HERO_BANNER = '/landing/banners/banner-1.webp';
const STEPS_TIGER_IMAGE = '/landing/banners/banner-steps.png';
const TRANSPARENCY_BANNER = '/landing/banners/banner-transparency.png';
const TIGER_LEVELS = [
  { key: 'survivor', src: '/mascots/tiger/levels/tiger-level-1-survivor.png', fr: 'Niveau 1 - Survivant', en: 'Level 1 - Survivor' },
  { key: 'spender', src: '/mascots/tiger/levels/tiger-level-2-spender.png', fr: 'Niveau 2 - Depensier', en: 'Level 2 - Spender' },
  { key: 'saver', src: '/mascots/tiger/levels/tiger-level-3-saver.png', fr: 'Niveau 3 - Epargnant', en: 'Level 3 - Saver' },
  { key: 'strategist', src: '/mascots/tiger/levels/tiger-level-4-strategist.png', fr: 'Niveau 4 - Strategiste', en: 'Level 4 - Strategist' },
  { key: 'sage', src: '/mascots/tiger/levels/tiger-level-5-sage.png', fr: 'Niveau 5 - Sage', en: 'Level 5 - Sage' },
  { key: 'master', src: '/mascots/tiger/levels/tiger-level-6-master.png', fr: 'Niveau 6 - Maitre', en: 'Level 6 - Master' },
];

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
    slug: 'economiser-500-euros-par-mois',
    title: 'Comment épargner 500€ par mois même avec un petit salaire',
    excerpt: 'Découvrez des astuces concrètes pour économiser jusqu\'à 500€ chaque mois, même avec un budget serré.',
    category: 'epargne',
    readTime: 8,
    coverImage: 'https://images.unsplash.com/photo-1579621970563-ebec7560ff3e?w=800&h=450&fit=crop'
  },
  {
    id: 'static-2',
    slug: '10-erreurs-premier-salaire',
    title: '15 achats du quotidien à éviter pour économiser',
    excerpt: 'Ces petites dépenses qui semblent anodines mais qui plombent votre budget chaque mois.',
    category: 'astuces',
    readTime: 6,
    coverImage: 'https://images.unsplash.com/photo-1554224155-6726b3ff858f?w=800&h=450&fit=crop'
  },
  {
    id: 'static-3',
    slug: 'regle-50-30-20-guide-complet',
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
  const [isAnnual, setIsAnnual] = useState(false); // Mensuel par défaut
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState('');
  const [blogPosts, setBlogPosts] = useState(staticBlogPosts);
  const [loadingBlog, setLoadingBlog] = useState(true);
  const headerRef = useRef(null);
  
  const isEn = i18n.language === 'en';
  const hasDemoModule = FEATURE_FLAGS.SCORE_MODULE_ENABLED;
  const navSectionIds = useMemo(() => ['features', 'confidentialite', 'pricing', 'blog', 'faq'], []);
  const navItems = useMemo(() => ([
    { id: 'features', label: 'Fonctionnalités' },
    { id: 'confidentialite', label: 'Confidentialité' },
    { id: 'pricing', label: 'Tarifs' },
    { id: 'blog', label: 'Blog' },
    { id: 'faq', label: 'FAQ' },
  ]), []);

  const getHeaderOffset = useCallback(() => {
    const headerHeight = headerRef.current?.offsetHeight || 88;
    return headerHeight + 12;
  }, []);

  const heroDescription = isEn
    ? 'See where your money goes in 30 seconds. Track expenses clearly, cut hidden leaks, and follow a practical action plan.'
    : 'Visualisez où part votre argent en 30 secondes. Suivez vos dépenses, coupez les fuites et avancez avec un plan d action concret.';
  const heroBenefits = [
    isEn ? 'Real-time expense tracking' : 'Suivi des dépenses en temps réel',
    isEn ? '1 to 3 quick savings opportunities each month' : '1 à 3 économies rapides à appliquer chaque mois',
    isEn ? 'Simple action plan you can follow' : 'Plan d action simple, priorisé et actionnable',
  ];
  const primaryCtaLabel = isEn ? 'Get my free score (30 sec)' : 'Tester mon score gratuit (30 sec)';
  const secondaryCtaLabel = isEn ? 'See Pro plans' : 'Voir les tarifs Pro';
  const demoBudgetLabel = isEn ? 'View demo' : 'Voir la démo';
  const trustPoints = [
    {
      icon: 'fa-credit-card',
      title: isEn ? 'Free start' : 'Démarrage gratuit',
      text: isEn ? 'Try the score first, then choose your plan.' : 'Commencez avec le score gratuit, puis choisissez votre plan.',
    },
    {
      icon: 'fa-bolt',
      title: isEn ? 'Fast setup' : 'Mise en route rapide',
      text: isEn ? 'Your budget space is ready in under a minute.' : 'Votre espace budget est prêt en moins d une minute.',
    },
    {
      icon: 'fa-mouse-pointer',
      title: isEn ? 'Flexible' : 'Flexible',
      text: isEn ? 'Manage or cancel your subscription anytime.' : 'Gérez ou annulez votre abonnement à tout moment.',
    },
  ];

  // Activer les animations au scroll
  useScrollAnimation();

  // Charger les articles du blog
  useEffect(() => {
    const loadBlogPosts = async () => {
      try {
        const response = await blogService.getAllPosts({ limit: 3 });
        const postsPayload = response?.data?.posts || [];
        if (response.success && postsPayload.length > 0) {
          // Ajouter des images de fallback aux posts sans image
          const postsWithImages = postsPayload.map((post, index) => ({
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
  
  const closeMobileMenu = useCallback(() => {
    setMobileMenuOpen(false);
  }, []);

  const scrollToSection = useCallback((sectionId, closeMenu = false) => (event) => {
    event.preventDefault();
    const section = document.getElementById(sectionId);
    if (!section) return;

    if (closeMenu) {
      closeMobileMenu();
    }

    requestAnimationFrame(() => {
      const top = section.getBoundingClientRect().top + window.scrollY - getHeaderOffset();
      window.scrollTo({ top: Math.max(top, 0), behavior: 'smooth' });
      setActiveSection(sectionId);
    });
  }, [closeMobileMenu, getHeaderOffset]);
  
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

  useEffect(() => {
    const applyHeaderOffset = () => {
      const offset = getHeaderOffset();
      document.documentElement.style.setProperty('--landing-header-offset', `${offset}px`);
    };

    applyHeaderOffset();
    window.addEventListener('resize', applyHeaderOffset);
    return () => window.removeEventListener('resize', applyHeaderOffset);
  }, [getHeaderOffset]);

  const updateActiveSection = useCallback(() => {
    const currentScroll = window.scrollY + getHeaderOffset() + 12;
    let current = '';

    navSectionIds.forEach((id) => {
      const section = document.getElementById(id);
      if (section && currentScroll >= section.offsetTop) {
        current = id;
      }
    });

    setActiveSection(current);
  }, [getHeaderOffset, navSectionIds]);

  useEffect(() => {
    updateActiveSection();
    window.addEventListener('scroll', updateActiveSection, { passive: true });
    window.addEventListener('resize', updateActiveSection);
    return () => {
      window.removeEventListener('scroll', updateActiveSection);
      window.removeEventListener('resize', updateActiveSection);
    };
  }, [updateActiveSection]);

  const trackLandingCta = useCallback((placement, destination, ctaType = 'primary') => {
    trackLandingCtaClick({
      placement,
      destination,
      ctaType,
      source: hasDemoModule ? 'landing_demo' : 'landing',
    });
  }, [hasDemoModule]);

  const features = [
    {
      icon: 'fa-chart-line',
      title: 'Suivi des dépenses intelligent',
      description: 'Visualisez instantanément où part votre argent chaque mois. Catégorisation automatique et graphiques clairs.',
    },
    {
      icon: 'fa-piggy-bank',
      title: 'Objectifs d\'épargne',
      description: 'Définissez vos objectifs et suivez votre progression. Économisez plus facilement grâce au suivi visuel.',
    },
    {
      icon: 'fa-cloud',
      title: 'Accessible partout',
      description: 'Gérez votre budget personnel depuis votre ordinateur, tablette ou smartphone. Synchronisation instantanée.',
    },
    {
      icon: 'fa-shield-alt',
      title: 'Vos données protégées',
      description: 'Conforme RGPD, hébergement en France. Vos finances personnelles restent confidentielles.',
    },
    {
      icon: 'fa-file-export',
      title: 'Exports PDF et CSV',
      description: 'Téléchargez vos rapports de budget pour votre comptable ou vos archives personnelles.',
    },
    {
      icon: 'fa-brain',
      title: 'Conseils IA personnalisés',
      description: 'Recevez des recommandations adaptées à votre situation pour optimiser votre gestion de budget.',
    },
  ];

  // Textes de pricing selon la langue
  const pricingTexts = {
    freeForever: 'pour toujours',
    perMonth: ' / mois',
    perYear: ' / an',
    popular: 'Recommandé',
  };

  const computeAnnualDiscountPercent = (monthlyPrice, annualPrice) => {
    const monthly = Number(monthlyPrice || 0);
    const annual = Number(annualPrice || 0);
    if (monthly <= 0 || annual <= 0) return 0;
    const yearlyMonthlyTotal = monthly * 12;
    const discount = ((yearlyMonthlyTotal - annual) / yearlyMonthlyTotal) * 100;
    return Math.max(0, Math.round(discount));
  };

  // Convertir la config centralisée en format pour PricingCard
  const pricingPlans = PRICING_DISPLAY.map(planConfig => {
    const pricing = PRICING[planConfig.plan];
    // Formatage du prix selon la langue : EN = "9.90", FR = "9,90"
    const formatPrice = (price) => {
      if (price === 0) return 'GRATUIT';
      return price.toFixed(2).replace('.', ',');
    };
    return {
      name: planConfig.name,
      monthlyPrice: formatPrice(planConfig.monthlyPrice),
      annualPrice: formatPrice(planConfig.annualPrice),
      period: planConfig.monthlyPrice === 0 ? pricingTexts.freeForever : pricingTexts.perMonth,
      annualPeriod: pricingTexts.perYear,
      description: planConfig.description,
      planName: planConfig.plan,
      priceId: pricing.stripePriceId?.monthly || null,
      annualPriceId: pricing.stripePriceId?.annual || null,
      features: planConfig.features.filter(f => f.included).map(f => ({
        text: f.text,
        highlight: f.highlight || false
      })),
      notIncluded: planConfig.notIncluded || planConfig.features.filter(f => !f.included).map(f => f.text),
      badge: planConfig.badge || (planConfig.popular ? pricingTexts.popular : null),
      cta: planConfig.cta,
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
      annualDiscountPercent: computeAnnualDiscountPercent(planConfig.monthlyPrice, planConfig.annualPrice),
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
  const businessPlan = PRICING_DISPLAY.find((plan) => plan.plan === 'enterprise');
  const annualBusinessDiscount = businessPlan
    ? computeAnnualDiscountPercent(businessPlan.monthlyPrice, businessPlan.annualPrice)
    : 0;

  const faqKeys = Array.from({ length: 30 }, (_, i) => `q${i + 1}`);
  const faqs = faqKeys.map(key => ({
    question: t(`faq.${key}.question`),
    answer: t(`faq.${key}.answer`)
  }));

  const stats = [
    {
      number: '30 sec',
      label: 'Pour créer votre premier budget et voir où part votre argent.',
    },
    {
      number: '100%',
      label: 'Gratuit pour démarrer. Passez Pro seulement si vous le souhaitez.',
    },
    {
      number: '0€',
      label: 'Aucune carte bancaire requise. Aucun engagement.',
    },
    {
      number: '24/7',
      label: 'Accès à votre budget personnel depuis n\'importe quel appareil.',
    },
  ];

  // JSON-LD Structured Data
  const jsonLdData = useMemo(() => {
    const webApp = {
      '@context': 'https://schema.org',
      '@type': 'WebApplication',
      name: 'BudgetPro',
      url: 'https://budgetpro.fr',
      description: isEn
        ? 'Budget management application with financial health score, AI coach and gamification.'
        : 'Application de gestion de budget avec score de santé financière, coach IA et gamification.',
      applicationCategory: 'FinanceApplication',
      operatingSystem: 'Web',
      offers: {
        '@type': 'Offer',
        price: '0',
        priceCurrency: 'EUR',
        description: isEn ? 'Free financial health score' : 'Score de santé financière gratuit',
      },
    };
    const faqPage = {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: faqs.slice(0, 10).map((faq) => ({
        '@type': 'Question',
        name: faq.question,
        acceptedAnswer: {
          '@type': 'Answer',
          text: faq.answer,
        },
      })),
    };
    return [webApp, faqPage];
  }, [isEn, faqs]);

  return (
    <div className="landing-page">
      <SEOHead
        title={isEn ? 'BudgetPro - Free Budget Management App' : 'BudgetPro - Gestion de Budget Gratuite'}
        description={isEn ? 'Free personal and family budget management app. Track your monthly budget, monitor spending, and reach your financial goals.' : 'Application gratuite de gestion de budget personnel et familial. Gérez votre budget mensuel, suivez vos dépenses et atteignez vos objectifs financiers.'}
        path="/"
        jsonLd={jsonLdData}
      />
      {/* Header / Navigation */}
      <header className="landing-header" ref={headerRef}>
        <div className="container">
          <div className="header-content">
            <Link to="/" className="logo" aria-label="Accueil BudgetPro">
              <img src={BRAND_LOGO} alt="Logo BudgetPro" className="brand-logo" />
            </Link>
            <nav className="nav-menu">
              {navItems.map((item) => (
                <a
                  key={item.id}
                  href={`#${item.id}`}
                  onClick={scrollToSection(item.id)}
                  className={activeSection === item.id ? 'active' : ''}
                >
                  {item.label}
                </a>
              ))}
            </nav>
            <div className="header-actions">
              <LanguageSelector />
              <Button
                className="btn-icon-landing"
                variant="ghost"
                size="medium"
                onClick={toggleTheme}
                title={isDark ? t('common.lightMode') : t('common.darkMode')}
                ariaLabel={isDark ? t('common.lightMode') : t('common.darkMode')}
                icon={`fa-${isDark ? 'sun' : 'moon'}`}
              />
              <Link
                to="/demo"
                className="header-demo-link"
                onClick={() => trackLandingCta('header', 'demo_app', 'secondary')}
              >
                {demoBudgetLabel}
              </Link>
              <Link to="/login" className="header-login-link">{t('common.login')}</Link>
              <Button as="a" href="#demo-widget" className="btn-secondary" variant="secondary" size="medium" onClick={() => trackLandingCta('header', 'demo_widget', 'primary')}>
                {primaryCtaLabel}
              </Button>
              <Button as={Link} to="/pricing" className="btn-primary" variant="primary" size="medium" onClick={() => trackLandingCta('header', 'pricing', 'secondary')}>
                {secondaryCtaLabel}
              </Button>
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
            <Link to="/" className="logo" onClick={closeMobileMenu} aria-label="Accueil BudgetPro">
              <img src={BRAND_LOGO} alt="Logo BudgetPro" className="brand-logo" />
            </Link>
            <button className="mobile-nav-close" onClick={closeMobileMenu} aria-label={t('nav.closeMenu')}>
              <i className="fas fa-times"></i>
            </button>
          </div>
          <nav className="mobile-nav-links">
            {navItems.map((item) => (
              <a
                key={item.id}
                href={`#${item.id}`}
                onClick={scrollToSection(item.id, true)}
                className={activeSection === item.id ? 'active' : ''}
              >
                {item.label}
              </a>
            ))}
          </nav>
          <div className="mobile-nav-actions">
            <LanguageSelector variant="minimal" />
            <Button
              as={Link}
              to="/login"
              className="btn-secondary"
              variant="secondary"
              size="medium"
              onClick={closeMobileMenu}
              icon="fa-sign-in-alt"
            >
              {t('common.login')}
            </Button>
            <Button
              as="a"
              href="#demo-widget"
              className="btn-secondary"
              variant="secondary"
              size="medium"
              onClick={(event) => {
                trackLandingCta('mobile_menu', 'demo_widget', 'primary');
                scrollToSection('demo-widget', true)(event);
              }}
              icon="fa-play"
            >
              {primaryCtaLabel}
            </Button>
            <Button
              as={Link}
              to="/pricing"
              className="btn-primary"
              variant="primary"
              size="medium"
              onClick={() => {
                trackLandingCta('mobile_menu', 'pricing', 'secondary');
                closeMobileMenu();
              }}
              icon="fa-rocket"
            >
              {secondaryCtaLabel}
            </Button>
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
              <div className="badge">{isEn ? 'Budget planning app' : 'Application française de gestion de budget'}</div>
              <h1>{isEn ? 'Take back control of your money' : 'Reprenez le contrôle de vos finances'}</h1>
              <p className="hero-description">
                {heroDescription}
              </p>
              <div className="hero-cta">
                <Button as="a" href="#demo-widget" className="btn-primary btn-large" variant="primary" size="large" icon="fa-play" onClick={() => trackLandingCta('hero', 'demo_widget', 'primary')}>
                  {primaryCtaLabel}
                </Button>
                <Button as={Link} to="/pricing" className="btn-secondary btn-large" variant="secondary" size="large" icon="fa-rocket" onClick={() => trackLandingCta('hero', 'pricing', 'secondary')}>
                  {secondaryCtaLabel}
                </Button>
              </div>
              <div className="hero-trust">
                {heroBenefits.map((item) => (
                  <div className="trust-item" key={item}>
                    <i className="fas fa-check-circle"></i>
                    <span>{item}</span>
                  </div>
                ))}
              </div>
              <p className="cta-note">{isEn ? 'Free score • Secure checkout • Cancel anytime' : 'Score gratuit • Paiement sécurisé • Annulation à tout moment'}</p>
              <div className="cta-trust-block" aria-label="Informations de confiance">
                {trustPoints.map((point) => (
                  <div className="cta-trust-block-item" key={point.title}>
                    <div className="cta-trust-block-icon" aria-hidden="true">
                      <i className={`fas ${point.icon}`}></i>
                    </div>
                    <div>
                      <h3>{point.title}</h3>
                      <p>{point.text}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div className="hero-image">
              <img
                src={HERO_BANNER}
                alt="Illustration BudgetPro tigre"
                className="hero-banner-image"
                loading="eager"
                decoding="async"
                fetchPriority="high"
                width="1536"
                height="1024"
              />
              <img
                src={HERO_TIGER}
                alt="Mascotte tigre BudgetPro"
                className="hero-tiger-image"
                loading="eager"
                decoding="async"
                fetchPriority="high"
                width="1536"
                height="1024"
              />
            </div>
          </div>
        </div>
      </section>

      {FEATURE_FLAGS.SCORE_MODULE_ENABLED ? (
        <section className="demo-spotlight-section">
          <div className="container">
            <div className="demo-spotlight-head animate-on-scroll">
              <span className="section-badge">
                <i className="fas fa-bolt"></i> Test gratuit
              </span>
              <h2>Évaluez votre santé financière en 30 secondes</h2>
              <p>
                Découvrez votre score et recevez des conseils personnalisés pour mieux gérer vos finances.
              </p>
            </div>
            <LandingDemoWidget source="landing-main" />
          </div>
        </section>
      ) : null}

      {/* Social Proof Banner - Animated */}
      <section className="social-proof-banner">
        <div className="container">
          <div className="proof-ticker">
            <div className="proof-item">
              <i className="fas fa-credit-card"></i>
              <span><strong>Démarrage gratuit</strong> sans engagement</span>
            </div>
            <div className="proof-divider"></div>
            <div className="proof-item">
              <i className="fas fa-bolt"></i>
              <span><strong>Accès immédiat</strong> dès l’activation</span>
            </div>
            <div className="proof-divider"></div>
            <div className="proof-item">
              <i className="fas fa-shield-alt"></i>
              <span><strong>Confidentialité</strong> par conception</span>
            </div>
            <div className="proof-divider"></div>
            <div className="proof-item">
              <i className="fas fa-mouse-pointer"></i>
              <span><strong>Annulation en 1 clic</strong> à tout moment</span>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works - 3 Steps */}
      <section className="how-it-works-section">
        <div className="container">
          <div className="section-header animate-on-scroll">
            <span className="section-badge">
              <i className="fas fa-magic"></i> Prise en main immédiate
            </span>
            <h2>Commencez à gérer votre budget en 3 étapes</h2>
            <p>Pas besoin d'être expert en finances. Créez votre premier budget en quelques clics.</p>
          </div>
          <div className="steps-illustration animate-on-scroll">
            <img
              src={STEPS_TIGER_IMAGE}
              alt={isEn ? 'Tiger guide for 3 easy steps' : 'Tigre guide pour démarrer en 3 étapes'}
              loading="lazy"
              decoding="async"
            />
          </div>
          <div className="steps-grid">
            <div className="step-card animate-on-scroll">
              <div className="step-number">1</div>
              <div className="step-icon"><i className="fas fa-user-plus"></i></div>
              <h3>Créez votre compte gratuit</h3>
              <p>Sans carte bancaire, sans engagement. Prêt en 30 secondes.</p>
            </div>
            <div className="step-arrow"><i className="fas fa-arrow-right"></i></div>
            <div className="step-card animate-on-scroll" style={{ transitionDelay: '150ms' }}>
              <div className="step-number">2</div>
              <div className="step-icon"><i className="fas fa-edit"></i></div>
              <h3>Renseignez votre budget</h3>
              <p>Ajoutez revenus et dépenses. L'application s'occupe des calculs.</p>
            </div>
            <div className="step-arrow"><i className="fas fa-arrow-right"></i></div>
            <div className="step-card animate-on-scroll" style={{ transitionDelay: '300ms' }}>
              <div className="step-number">3</div>
              <div className="step-icon"><i className="fas fa-chart-pie"></i></div>
              <h3>Suivez vos progrès</h3>
              <p>Visualisez vos économies et atteignez vos objectifs financiers.</p>
            </div>
          </div>
          <div className="steps-cta">
            <Button as="a" href="#demo-widget" className="btn-primary btn-large" variant="primary" size="large" icon="fa-play" onClick={() => trackLandingCta('steps', 'demo_widget', 'primary')}>
              {primaryCtaLabel}
            </Button>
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
      <section id="confidentialite" className="no-scan-section">
        <div className="container">
          <div className="section-header animate-on-scroll">
            <span className="section-badge">
              <i className="fas fa-shield-alt"></i> Vie privée respectée
            </span>
            <h2>Vos données financières restent les vôtres</h2>
            <p>Contrairement aux apps qui scannent vos comptes, nous respectons votre vie privée.</p>
          </div>
          <div className="transparency-banner-wrap animate-on-scroll">
            <img
              src={TRANSPARENCY_BANNER}
              alt="Illustration confidentialité"
              className="transparency-banner-image"
              loading="lazy"
              decoding="async"
            />
          </div>
          <div className="no-scan-grid">
            <div className="no-scan-card animate-on-scroll">
              <div className="no-scan-icon"><i className="fas fa-user-shield"></i></div>
              <h3>Vous gardez le contrôle</h3>
              <p>Aucune connexion bancaire obligatoire. Import CSV optionnel si vous le souhaitez.</p>
            </div>
            <div className="no-scan-card animate-on-scroll" style={{ transitionDelay: '100ms' }}>
              <div className="no-scan-icon"><i className="fas fa-database"></i></div>
              <h3>Données minimales</h3>
              <p>Nous ne stockons que ce que vous saisissez. Pas de tracking de vos habitudes.</p>
            </div>
            <div className="no-scan-card animate-on-scroll" style={{ transitionDelay: '200ms' }}>
              <div className="no-scan-icon"><i className="fas fa-hand-holding-heart"></i></div>
              <h3>Conforme RGPD</h3>
              <p>Hébergement en France. Suppression de vos données sur simple demande.</p>
            </div>
          </div>
          <p className="no-scan-tagline">Gérer ses finances ne devrait pas compromettre sa vie privée.</p>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="features-section">
        <div className="container">
          <div className="section-header animate-on-scroll">
            <span className="section-badge">Fonctionnalités</span>
            <h2>Tout ce dont vous avez besoin pour gérer vos finances</h2>
            <p>Une application budget complète et intuitive. Suivez vos dépenses, épargnez plus et atteignez vos objectifs.</p>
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
            <span className="section-badge">Tarifs transparents</span>
            <h2>Choisissez l'offre qui vous correspond</h2>
            <p>Commencez gratuitement, puis passez à Pro pour débloquer toutes les fonctionnalités. Essai 7 jours sans engagement.</p>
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
            <span className={`annual-choice ${isAnnual ? 'active' : ''}`}>
              {t('common.annual')}
              <span className="savings-badge">{t('pricing.savings')}</span>
              {annualBusinessDiscount > 0 && (
                <span className="annual-discount-note">Économisez {annualBusinessDiscount}%</span>
              )}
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
            <span><i className="fas fa-credit-card"></i> Sans carte bancaire</span>
            <span><i className="fas fa-bolt"></i> Accès immédiat</span>
            <span><i className="fas fa-mouse-pointer"></i> Annulation en 1 clic</span>
          </div>

          {/* Tableau comparatif */}
          <div className="pricing-comparison animate-on-scroll">
            <h3>Comparez nos offres</h3>
            <div className="comparison-table-wrapper">
              <table className="comparison-table">
                <thead>
                  <tr>
                    <th>Fonctionnalités</th>
                    <th>Gratuit</th>
                    <th className="highlighted">Pro</th>
                    <th>Business (Freelance)</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>Budgets mensuels</td>
                    <td>1</td>
                    <td className="highlighted">Illimités</td>
                    <td>Illimités</td>
                  </tr>
                  <tr>
                    <td>Historique</td>
                    <td>1 mois</td>
                    <td className="highlighted">Illimité</td>
                    <td>10 ans</td>
                  </tr>
                  <tr>
                    <td>Score santé financière</td>
                    <td><i className="fas fa-times"></i></td>
                    <td className="highlighted"><i className="fas fa-check"></i></td>
                    <td><i className="fas fa-check"></i></td>
                  </tr>
                  <tr>
                    <td>Conseils IA</td>
                    <td><i className="fas fa-times"></i></td>
                    <td className="highlighted"><i className="fas fa-check"></i></td>
                    <td><i className="fas fa-check"></i></td>
                  </tr>
                  <tr>
                    <td>Objectifs d'épargne</td>
                    <td><i className="fas fa-times"></i></td>
                    <td className="highlighted"><i className="fas fa-check"></i></td>
                    <td><i className="fas fa-check"></i></td>
                  </tr>
                  <tr>
                    <td>Import CSV bancaire</td>
                    <td><i className="fas fa-times"></i></td>
                    <td className="highlighted"><i className="fas fa-check"></i></td>
                    <td><i className="fas fa-check"></i></td>
                  </tr>
                  <tr>
                    <td>Séparation Perso/Pro</td>
                    <td><i className="fas fa-times"></i></td>
                    <td className="highlighted"><i className="fas fa-times"></i></td>
                    <td><i className="fas fa-check"></i></td>
                  </tr>
                  <tr>
                    <td>Calcul charges URSSAF</td>
                    <td><i className="fas fa-times"></i></td>
                    <td className="highlighted"><i className="fas fa-times"></i></td>
                    <td><i className="fas fa-check"></i></td>
                  </tr>
                  <tr>
                    <td>Export comptable</td>
                    <td><i className="fas fa-times"></i></td>
                    <td className="highlighted"><i className="fas fa-times"></i></td>
                    <td><i className="fas fa-check"></i></td>
                  </tr>
                  <tr>
                    <td>Support</td>
                    <td>Communautaire</td>
                    <td className="highlighted">Prioritaire</td>
                    <td>Téléphonique</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <div className="pricing-footer">
            <p>Sans carte bancaire • Accès immédiat • Annulation en 1 clic</p>
          </div>
        </div>
      </section>

      {/* Teaser Gamification Section */}
      {FEATURE_FLAGS.SCORE_MODULE_ENABLED && (
        <section id="gamification" className="gamification-teaser-section">
          <div className="container">
            <div className="section-header animate-on-scroll">
              <span className="section-badge">
                <i className="fas fa-trophy"></i> {isEn ? 'Gamification' : 'Gamification'}
              </span>
              <h2>{isEn ? 'Go further with your account' : 'Allez plus loin avec votre compte'}</h2>
              <p>{isEn ? 'Features reserved for registered members.' : 'Fonctionnalités réservées aux membres inscrits.'}</p>
            </div>
            <div className="gamification-grid">
              <div className="gamification-card animate-on-scroll">
                <div className="gamification-card-icon">
                  <i className="fas fa-brain"></i>
                </div>
                <h3>{isEn ? 'Personalized AI Coach' : 'Coach IA personnalisé'}</h3>
                <p>{isEn ? 'Get a 14-day action plan tailored to your profile.' : 'Recevez un plan d\'action sur 14 jours adapté à votre profil.'}</p>
                <div className="gamification-card-preview">
                  <span className="mission-item locked"><i className="fas fa-lock"></i> {isEn ? 'Preview for members' : 'Aperçu réservé aux membres'}</span>
                </div>
              </div>
              <div className="gamification-card animate-on-scroll" style={{ transitionDelay: '100ms' }}>
                <div className="gamification-card-icon">
                  <i className="fas fa-tasks"></i>
                </div>
                <h3>{isEn ? 'Weekly Missions' : 'Missions hebdomadaires'}</h3>
                <p>{isEn ? 'Micro-actions each week to improve your score.' : 'Des micro-actions chaque semaine pour améliorer votre score.'}</p>
                <div className="gamification-card-missions">
                  <span className="mission-item locked"><i className="fas fa-lock"></i> {isEn ? 'Track expenses' : 'Suivre dépenses'}</span>
                  <span className="mission-item locked"><i className="fas fa-lock"></i> {isEn ? 'Save €50' : 'Épargner 50€'}</span>
                </div>
              </div>
              <div className="gamification-card animate-on-scroll" style={{ transitionDelay: '200ms' }}>
                <div className="gamification-card-icon">
                  <i className="fas fa-medal"></i>
                </div>
                <h3>{isEn ? 'Badges & Progress' : 'Badges & progression'}</h3>
                <p>{isEn ? '15 badges to unlock. Become Tiger Master 🐯' : '15 badges à débloquer. Devenez Maître Tigre 🐯'}</p>
                <div className="gamification-card-badges">
                  <span className="badge-item">🏆</span>
                  <span className="badge-item">⭐</span>
                  <span className="badge-item locked">🔒</span>
                  <span className="badge-item locked">🔒</span>
                  <span className="badge-item locked">🔒</span>
                </div>
              </div>
              <div className="gamification-card animate-on-scroll" style={{ transitionDelay: '300ms' }}>
                <div className="gamification-card-icon">
                  <i className="fas fa-fire"></i>
                </div>
                <h3>{isEn ? 'Streak & Tracking' : 'Serie et suivi'}</h3>
                <p>{isEn ? 'Track your consistency day by day.' : 'Suivez votre régularité jour après jour.'}</p>
                <div className="gamification-card-streak">
                  <span className="streak-flame">🔥</span>
                  <span className="streak-count">0 {isEn ? 'days' : 'jours'}</span>
                </div>
              </div>
            </div>
            <div className="gamification-evolutions animate-on-scroll">
              <div className="gamification-evolutions-head">
                <h3>{isEn ? 'Tiger Evolutions' : 'Évolutions du tigre'}</h3>
                <p>{isEn ? 'Unlock each evolution as your score improves.' : 'Débloquez chaque évolution à mesure que votre score progresse.'}</p>
              </div>
              <div className="gamification-evolutions-grid">
                {TIGER_LEVELS.map((level) => (
                  <div className="gamification-evolution-card" key={level.key}>
                    <img src={level.src} alt={isEn ? `${level.en} tiger` : `Tigre ${level.fr}`} loading="lazy" decoding="async" />
                    <span>{isEn ? level.en : level.fr}</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="gamification-cta">
              <Button as={Link} to="/pricing" className="btn-primary btn-large" variant="primary" size="large" icon="fa-rocket" onClick={() => trackLandingCta('gamification', 'pricing', 'secondary')}>
                {secondaryCtaLabel}
              </Button>
            </div>
          </div>
        </section>
      )}

      {/* Pourquoi BudgetPro */}
      <section className="testimonials-section">
        <div className="container">
          <div className="section-header animate-on-scroll">
            <span className="section-badge">Pourquoi nous choisir</span>
            <h2>L'application budget qui respecte ses utilisateurs</h2>
            <p>Rejoignez les Français qui ont choisi BudgetPro pour gérer leurs finances personnelles.</p>
          </div>
          <div className="testimonials-grid">
            <div className="testimonial-card animate-on-scroll">
              <p className="testimonial-text">Prise en main en 2 minutes</p>
            </div>
            <div className="testimonial-card animate-on-scroll" style={{ transitionDelay: '120ms' }}>
              <p className="testimonial-text">Vos données restent privées</p>
            </div>
            <div className="testimonial-card animate-on-scroll" style={{ transitionDelay: '240ms' }}>
              <p className="testimonial-text">Sans engagement, résiliez quand vous voulez</p>
            </div>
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
            <Button as={Link} to="/blog" className="btn-secondary btn-large" variant="secondary" size="large" icon="fa-th-large">
              {t('common.viewAllArticles')}
            </Button>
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
              <Button onClick={() => setShowAllFaqs(true)} className="btn-show-more" variant="secondary" size="large" icon="fa-plus-circle">
                {i18n.language === 'en' ? `Show ${faqs.length - 8} more questions` : `Voir les ${faqs.length - 8} autres questions`}
              </Button>
            </div>
          )}
        </div>
      </section>

      {/* CTA Section */}
      <section className="cta-section">
        <div className="container">
          <div className="cta-content animate-on-scroll">
            <h2>Prêt à reprendre le contrôle de votre budget ?</h2>
            <p>Rejoignez BudgetPro gratuitement et commencez à mieux gérer vos finances dès aujourd'hui.</p>
            <div className="cta-buttons">
              <Button as="a" href="#demo-widget" className="btn-primary btn-large" variant="primary" size="large" icon="fa-play" onClick={() => trackLandingCta('final_cta', 'demo_widget', 'primary')}>
                {primaryCtaLabel}
              </Button>
              <Button as={Link} to="/pricing" className="btn-secondary btn-large" variant="secondary" size="large" icon="fa-rocket" onClick={() => trackLandingCta('final_cta', 'pricing', 'secondary')}>
                {secondaryCtaLabel}
              </Button>
            </div>
            <p className="cta-note">Sans carte bancaire • Accès immédiat • Annulation en 1 clic</p>
          </div>
        </div>
      </section>
      </main>

      {/* Floating CTA - Mobile */}
      <div className="floating-cta-mobile">
        <Button as="a" href="#demo-widget" className="floating-cta-btn" variant="primary" size="large" icon="fa-play" onClick={() => trackLandingCta('floating_mobile', 'demo_widget', 'primary')}>
          {primaryCtaLabel}
        </Button>
      </div>

      {/* Footer */}
      <footer className="landing-footer">
        <div className="container">
          <div className="footer-grid">
            <div className="footer-col">
              <Link to="/" className="footer-logo" aria-label="Accueil BudgetPro">
                <img src={BRAND_LOGO} alt="Logo BudgetPro" className="brand-logo" />
              </Link>
              <p>L'application de gestion de budget qui vous aide à suivre vos dépenses, économiser plus et atteindre vos objectifs financiers.</p>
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
                <li><Link to="/outils">{isEn ? 'Free tools' : 'Outils gratuits'}</Link></li>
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
            <p>Produit conçu pour une gestion de budget claire et responsable.</p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;
