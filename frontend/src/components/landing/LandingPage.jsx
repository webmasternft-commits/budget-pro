import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import SEOHead from '../SEOHead';
import TigerMascot from './TigerMascot';
import MiniDashboard from './MiniDashboard';
import FeatureCard from './FeatureCard';
import DemoWidget from './DemoWidget';
import Stars from './Stars';
import LandingDemoWidget from '../LandingDemoWidget';
import blogService from '../../services/blogService';
import './LandingPage.css';

const navLinks = [
  { id: 'features', label: 'Fonctionnalités' },
  { id: 'demo', label: 'Démo' },
  { id: 'avis', label: 'Avis' },
  { id: 'blog', label: 'Blog' },
];

const BRAND_LOGO = '/mascots/tiger/logo/logobudgetpro.png';
const TIGER_MEDIA = [
  '/mascots/tiger/emotions/tiger-emotion-proud.png',
  '/mascots/tiger/emotions/tiger-emotion-coach.png',
  '/mascots/tiger/levels/tiger-level-3-saver.png',
];
const fallbackPosts = [
  {
    id: 'fallback-1',
    slug: 'comment-epargner-500-euros-par-mois',
    title: 'Comment épargner 500€ par mois même avec un petit salaire',
    excerpt: "Des actions concrètes pour reprendre le contrôle de ton budget sans te priver.",
    category: 'budget',
    coverImage: '/og/landing.png',
    readTime: 6,
  },
  {
    id: 'fallback-2',
    slug: 'budget-methode-50-30-20',
    title: 'La méthode 50/30/20 pour structurer votre budget',
    excerpt: 'La règle la plus simple pour équilibrer dépenses fixes, plaisir et épargne.',
    category: 'guides',
    coverImage: '/og/landing.png',
    readTime: 5,
  },
];

const testimonials = [
  {
    name: 'Léa M.',
    role: 'Freelance design',
    text: "Depuis que j'utilise BudgetPro, je dors mieux. Mon score est passé de 35 à 68 en 3 mois !",
  },
  {
    name: 'Thomas R.',
    role: 'Développeur indépendant',
    text: "Le Tiger Coach m'a donné des conseils super concrets. L'app est addictive avec les badges !",
  },
  {
    name: 'Sophie L.',
    role: 'Consultante marketing',
    text: 'Simple, efficace, et la mascotte tigre rend la gestion de budget beaucoup moins ennuyeuse.',
  },
];

const LandingPage = () => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [blogPosts, setBlogPosts] = useState(fallbackPosts);

  useEffect(() => {
    const onEscape = (event) => {
      if (event.key === 'Escape') setMobileOpen(false);
    };
    window.addEventListener('keydown', onEscape);
    return () => window.removeEventListener('keydown', onEscape);
  }, []);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) entry.target.classList.add('is-visible');
        });
      },
      { threshold: 0.14 }
    );
    const targets = document.querySelectorAll('.lp-reveal');
    targets.forEach((target) => observer.observe(target));
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileOpen]);

  useEffect(() => {
    const loadPosts = async () => {
      try {
        const response = await blogService.getAllPosts({ limit: 3, offset: 0 });
        const postsPayload = response?.data?.posts || [];
        if (response?.success && postsPayload.length > 0) {
          setBlogPosts(postsPayload);
        }
      } catch {
        setBlogPosts(fallbackPosts);
      }
    };
    loadPosts();
  }, []);

  const jsonLd = useMemo(
    () => ({
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'WebApplication',
          name: 'BudgetPro',
          url: 'https://budgetpro.fr',
          applicationCategory: 'FinanceApplication',
          operatingSystem: 'Web',
          offers: { '@type': 'Offer', price: '0', priceCurrency: 'EUR' },
        },
        {
          '@type': 'FAQPage',
          mainEntity: [],
        },
      ],
    }),
    []
  );

  return (
    <div className="lp-page">
      <SEOHead
        title="Gérez votre budget comme un pro | BudgetPro"
        description="Suivez vos dépenses, planifiez votre épargne et améliorez votre score financier avec BudgetPro. Gratuit, sans inscription."
        path="/"
        canonicalPath="/"
        image="https://budgetpro.fr/og/landing.png"
        jsonLd={jsonLd}
      />

      <header className="lp-nav">
        <div className="lp-container lp-nav__inner">
          <a href="#top" className="lp-brand" aria-label="BudgetPro accueil">
            <img src={BRAND_LOGO} alt="Logo BudgetPro" className="lp-brand__logo" />
            <span>BudgetPro</span>
          </a>

          <nav className="lp-nav__links" aria-label="Navigation principale">
            {navLinks.map((link) => (
              <a key={link.id} href={`#${link.id}`}>
                {link.label}
              </a>
            ))}
            <Link to="/outils">Outils</Link>
            <a href="#demo" className="lp-btn lp-btn--primary lp-btn--compact">
              Commencer
            </a>
          </nav>

          <button className="lp-nav__hamburger" onClick={() => setMobileOpen((v) => !v)} aria-label="Ouvrir le menu">
            ☰
          </button>
        </div>
      </header>

      <div className={`lp-mobile-menu ${mobileOpen ? 'is-open' : ''}`} onClick={() => setMobileOpen(false)}>
        <div className="lp-mobile-menu__panel" onClick={(event) => event.stopPropagation()}>
          <div className="lp-mobile-menu__head">
            <span>Menu</span>
            <button onClick={() => setMobileOpen(false)} aria-label="Fermer le menu">
              ✕
            </button>
          </div>
          {navLinks.map((link) => (
            <a key={link.id} href={`#${link.id}`} onClick={() => setMobileOpen(false)}>
              {link.label}
            </a>
          ))}
          <Link to="/outils" onClick={() => setMobileOpen(false)}>
            Outils
          </Link>
          <Link to="/blog" onClick={() => setMobileOpen(false)}>
            Blog complet
          </Link>
          <a href="#demo" className="lp-btn lp-btn--primary lp-btn--block" onClick={() => setMobileOpen(false)}>
            Commencer gratuitement →
          </a>
        </div>
      </div>

      <main id="top">
        <section className="lp-hero">
          <div className="lp-container lp-hero__grid">
            <div className="lp-hero__content">
              <span className="lp-chip">🐯 Nouveau : Score de santé financière gratuit</span>
              <h1>
                Gérez votre budget <br />
                <span>comme un pro !</span>
              </h1>
              <p>
                Suivez vos dépenses, planifiez vos projets et prenez le contrôle de votre argent. Votre coach tigre vous guide pas à pas.
              </p>
              <div className="lp-hero__actions">
                <a href="#demo" className="lp-btn lp-btn--primary">
                  Commencer gratuitement →
                </a>
                <a href="#demo" className="lp-btn lp-btn--outline">
                  Voir la démo
                </a>
              </div>
              <div className="lp-proof-inline">
                <div className="lp-avatars" aria-hidden="true">
                  <span>A</span>
                  <span>B</span>
                  <span>C</span>
                  <span>D</span>
                </div>
                <Stars />
                <small>Confidentiel, rapide, sans engagement</small>
              </div>
            </div>

            <div className="lp-hero__visual">
              <div className="lp-halo" />
              <TigerMascot emotion="proud" size={220} />
              <img src={TIGER_MEDIA[0]} alt="Tigre BudgetPro fier" className="lp-hero__tiger-media" loading="eager" decoding="async" />
              <MiniDashboard />
            </div>
          </div>
        </section>

        <div className="lp-trustbar">
          <div className="lp-container">
            <span>🔒 Données sécurisées</span>
            <span>🇫🇷 Made in France</span>
            <span>💸 100% gratuit</span>
            <span>⚡ Résultat instantané</span>
          </div>
        </div>

        <section id="features" className="lp-section">
          <div className="lp-container">
            <p className="lp-kicker">FONCTIONNALITÉS</p>
            <h2>
              Et ça se passe <span>tip top</span> !
            </h2>
            <div className="lp-features-grid">
              <FeatureCard
                icon="📊"
                title="Suivez vos dépenses"
                description="Analysez où va votre argent et identifiez les postes de dépenses importants."
                emotion="focused"
              />
              <FeatureCard
                icon="🎯"
                title="Anticipez vos projets"
                description="Planifiez vos objectifs et voyez votre épargne progresser pas à pas."
                emotion="happy"
                delay={150}
              />
              <FeatureCard
                icon="🏆"
                title="Vos finances sous contrôle"
                description="Restez zen en gardant un œil sur vos finances en temps réel."
                emotion="celebrate"
                delay={300}
              />
            </div>
            <div className="lp-tiger-strip">
              {TIGER_MEDIA.map((src, index) => (
                <img key={src} src={src} alt={`Illustration tigre BudgetPro ${index + 1}`} loading="lazy" decoding="async" />
              ))}
            </div>
          </div>
        </section>

        <section id="avis" className="lp-section lp-section--alt">
          <div className="lp-container lp-proof-grid">
            <div>
              <p className="lp-kicker">TÉMOIGNAGES</p>
              <h2>
                Rejoignez des freelances qui utilisent deja <span>BudgetPro</span>
              </h2>
              <p className="lp-subtext">Votre argent mérite le meilleur outil.</p>
              <div className="lp-testimonials">
                {testimonials.map((item) => (
                  <article key={item.name} className="lp-testimonial-card lp-reveal">
                    <div className="lp-testimonial-card__head">
                      <div>
                        <strong>{item.name}</strong>
                        <span>{item.role}</span>
                      </div>
                      <Stars />
                    </div>
                    <p>"{item.text}"</p>
                  </article>
                ))}
              </div>
              <a href="#demo" className="lp-btn lp-btn--primary">
                Commencer gratuitement →
              </a>
            </div>
            <div className="lp-proof-mascot">
              <div className="lp-halo lp-halo--amber" />
              <TigerMascot emotion="boss" size={200} />
            </div>
          </div>
        </section>

        <section id="demo" className="lp-section">
          <div className="lp-container">
            <p className="lp-kicker">DÉMO GRATUITE</p>
            <h2>
              Testez votre <span>santé financière</span>
            </h2>
            <p className="lp-subtext lp-subtext--center">
              Remplissez vos chiffres et découvrez votre score en 30 secondes. Aucun compte requis.
            </p>
            <h3 className="lp-subsection-title">Simulateur express (local)</h3>
            <DemoWidget />
            <h3 className="lp-subsection-title">Démo connectée backend (score + gap + partage)</h3>
            <LandingDemoWidget source="landing-v2" />
          </div>
        </section>

        <section id="blog" className="lp-section lp-section--alt">
          <div className="lp-container">
            <p className="lp-kicker">BLOG</p>
            <h2>Conseils budget, épargne et score financier</h2>
            <p className="lp-subtext">Le blog et les guides restent intégrés : contenu éditorial + outils actionnables.</p>
            <div className="lp-blog-grid">
              {blogPosts.map((post) => (
                <Link key={post.id || post.slug} to={`/blog/${post.slug}`} className="lp-blog-card">
                  <img src={post.coverImage || '/og/landing.png'} alt={post.title} loading="lazy" decoding="async" />
                  <div>
                    <span>{post.category || 'blog'}</span>
                    <h3>{post.title}</h3>
                    <p>{post.excerpt || 'Lire l’article complet sur le blog BudgetPro.'}</p>
                  </div>
                </Link>
              ))}
            </div>
            <div className="lp-blog-actions">
              <Link to="/blog" className="lp-btn lp-btn--outline">Voir tout le blog</Link>
              <Link to="/outils" className="lp-btn lp-btn--primary">Explorer les outils</Link>
            </div>
          </div>
        </section>

        <section className="lp-final-cta">
          <div className="lp-container lp-final-cta__content">
            <TigerMascot emotion="celebrate" size={140} className="lp-pulse" />
            <h2>Prêt à gérer votre budget comme un pro ?</h2>
            <p>Rejoignez des milliers de freelances qui ont repris le contrôle de leurs finances.</p>
            <Link to="/signup" className="lp-btn lp-btn--inverted">
              Créer mon compte gratuitement →
            </Link>
          </div>
        </section>
      </main>

      <footer className="lp-footer">
        <div className="lp-container lp-footer__inner">
          <div>
            <img src={BRAND_LOGO} alt="Logo BudgetPro" className="lp-footer__logo" loading="lazy" decoding="async" />
            <strong>BudgetPro</strong>
            <p>Gérez votre budget comme un pro. Made with 🐯 in France.</p>
          </div>
          <nav aria-label="Liens de pied de page">
            <Link to="/outils">Outils gratuits</Link>
            <Link to="/terms">CGU</Link>
            <Link to="/privacy">Confidentialité</Link>
            <Link to="/contact">Contact</Link>
          </nav>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;
