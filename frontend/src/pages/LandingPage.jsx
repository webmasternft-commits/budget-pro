import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import SEOHead from '../components/SEOHead';
import { useTheme } from '../context/ThemeContext';
import './LandingPage.css';

const NAV_LINKS = [
  { id: 'solution', label: 'Fonctionnalités' },
  { id: 'simulateur', label: 'Simulateur' },
  { id: 'temoignages', label: 'Témoignages' },
  { id: 'pricing', label: 'Tarifs' },
  { id: 'faq', label: 'FAQ' },
];

const PROBLEM_CARDS = [
  {
    icon: 'fa-money-bill-wave',
    title: 'Tu factures 5 000 € mais il te reste combien ?',
    description: 'CA ne veut pas dire revenu net. Charges sociales, impôt, TVA : la réalité est souvent très différente.',
  },
  {
    icon: 'fa-file-invoice-dollar',
    title: 'URSSAF, TVA, CFE, IR : tu provisionnes assez ?',
    description: 'Le stress vient surtout des échéances qui tombent au pire moment. BudgetPro les rend prévisibles.',
  },
  {
    icon: 'fa-table',
    title: 'Tu gères ton budget sur un tableur (ou pas du tout)',
    description: 'Les outils génériques ne sont pas faits pour la vie freelance française.',
  },
];

const SOLUTION_CARDS = [
  {
    icon: 'fa-chart-line',
    title: 'Dashboard de pilotage',
    description: 'CA, charges, tréso : tout en un coup d’œil.',
  },
  {
    icon: 'fa-calculator',
    title: 'Simulateur de revenu net',
    description: 'Compare micro, EURL, SASU et visualise ce qu’il te reste vraiment.',
  },
  {
    icon: 'fa-calendar-check',
    title: 'Calendrier des charges',
    description: 'Rappels URSSAF / TVA / CFE pour ne plus être pris de court.',
  },
  {
    icon: 'fa-robot',
    title: 'Coach IA',
    description: 'Des conseils actionnables selon tes chiffres réels.',
  },
];

const TESTIMONIALS = [
  {
    quote:
      'Avant BudgetPro, je découvrais mes charges URSSAF au dernier moment. Maintenant, je provisionne sereinement.',
    author: 'Thomas L.',
    role: 'Développeur freelance',
  },
  {
    quote:
      'Le simulateur de revenu net m’a ouvert les yeux. Je facturais bien, mais je pilotais mal.',
    author: 'Marie D.',
    role: 'Designer freelance',
  },
  {
    quote:
      'Le coach IA m’a aidé à corriger mes habitudes de trésorerie. L’outil est vite rentabilisé.',
    author: 'Julien R.',
    role: 'Consultant freelance',
  },
];

const COMPARISON_ROWS = [
  { label: 'Vision du revenu net', bp: 'Oui', excel: 'Partielle', none: 'Non' },
  { label: 'Rappels de charges', bp: 'Oui', excel: 'Manuel', none: 'Non' },
  { label: 'Suivi clients', bp: 'Oui', excel: 'Oui', none: 'Non' },
  { label: 'Temps de setup', bp: '5 min', excel: '2h+', none: '0 min' },
];

const PLANS = [
  {
    key: 'essential',
    name: 'Essentiel',
    monthlyPrice: '4,90 €',
    yearlyPrice: '3,90 €',
    yearlyTotal: '46,80 €/an',
    features: [
      'Dashboard complet',
      'Simulateur de revenu net',
      'Calendrier des charges',
      'Suivi de 5 clients max',
      'Budget Health Score',
      'Support email',
    ],
    locked: ['Clients illimités', 'Coach IA illimité', 'Gamification complète', 'Export CSV/PDF'],
    highlight: false,
  },
  {
    key: 'pro',
    name: 'Pro',
    monthlyPrice: '9,90 €',
    yearlyPrice: '7,90 €',
    yearlyTotal: '94,80 €/an',
    features: [
      'Tout Essentiel +',
      'Clients illimités',
      'Coach IA personnalisé',
      'Gamification complète',
      'Alertes avancées',
      'Export CSV/PDF',
      'Support prioritaire',
    ],
    locked: [],
    highlight: true,
  },
];

const FAQ_ITEMS = [
  {
    question: 'BudgetPro remplace-t-il mon comptable ?',
    answer:
      'Non. BudgetPro est un outil de pilotage quotidien. Ton comptable reste indispensable pour les obligations fiscales et légales.',
  },
  {
    question: 'Est-ce adapté à la micro-entreprise ?',
    answer:
      'Oui, BudgetPro est pensé pour micro-entreprise, EURL, SASU et portage salarial.',
  },
  {
    question: 'Mes données sont-elles sécurisées ?',
    answer:
      'Oui. Les données sont protégées et les paiements sont gérés de manière sécurisée via Stripe.',
  },
  {
    question: 'Je peux annuler quand je veux ?',
    answer:
      'Oui, sans engagement. Tu peux arrêter ton abonnement depuis ton espace.',
  },
];

const useRevealOnScroll = () => {
  const observerRef = useRef(null);

  useEffect(() => {
    observerRef.current = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observerRef.current?.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: '0px 0px -48px 0px' }
    );

    document.querySelectorAll('.reveal').forEach((node) => observerRef.current.observe(node));
    return () => observerRef.current?.disconnect();
  }, []);
};

const LandingPage = () => {
  const { isDark, toggleTheme } = useTheme();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [openFaq, setOpenFaq] = useState(null);
  const [isAnnual, setIsAnnual] = useState(false);
  const [dashboardImageError, setDashboardImageError] = useState(false);
  const headerRef = useRef(null);

  useRevealOnScroll();

  useEffect(() => {
    document.body.style.overflow = mobileMenuOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileMenuOpen]);

  const jsonLd = useMemo(
    () => [
      {
        '@context': 'https://schema.org',
        '@type': 'WebApplication',
        name: 'BudgetPro',
        applicationCategory: 'BusinessApplication',
        operatingSystem: 'Web',
        url: 'https://budgetpro.fr',
        description: 'BudgetPro aide les freelances à piloter leur trésorerie, leurs charges et leur revenu net.',
      },
    ],
    []
  );

  const handleAnchorClick = (id) => (event) => {
    event.preventDefault();
    const section = document.getElementById(id);
    if (!section) return;
    const offset = (headerRef.current?.offsetHeight || 84) + 8;
    const top = section.getBoundingClientRect().top + window.scrollY - offset;
    window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
    setMobileMenuOpen(false);
  };

  return (
    <div className="landing-v2">
      <SEOHead
        title="BudgetPro | Freelance, sais-tu vraiment combien tu gagnes ?"
        description="Pilote ton activité freelance avec une vision claire du revenu net, des charges et de la trésorerie."
        path="/"
        jsonLd={jsonLd}
      />

      <header className="landing-v2-header" ref={headerRef}>
        <div className="landing-v2-container header-row">
          <Link to="/" className="brand">
            <span className="brand-mark">B</span>
            <span className="brand-text">BudgetPro</span>
          </Link>

          <nav className="desktop-nav">
            {NAV_LINKS.map((item) => (
              <a key={item.id} href={`#${item.id}`} onClick={handleAnchorClick(item.id)}>
                {item.label}
              </a>
            ))}
            <Link to="/blog">Blog</Link>
            <Link to="/demo">Démo</Link>
            <Link to="/login">Connexion</Link>
          </nav>

          <div className="header-actions-v2">
            <button
              type="button"
              className="theme-toggle-v2"
              onClick={toggleTheme}
              aria-label={isDark ? 'Passer en mode clair' : 'Passer en mode sombre'}
            >
              <i className={`fas ${isDark ? 'fa-sun' : 'fa-moon'}`}></i>
            </button>
            <Link className="cta cta-primary" to="/register">
              S’inscrire
            </Link>
            <button
              type="button"
              className="mobile-toggle-v2"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label="Ouvrir le menu"
            >
              <i className="fas fa-bars"></i>
            </button>
          </div>
        </div>
      </header>

      <div className={`mobile-menu-v2 ${mobileMenuOpen ? 'open' : ''}`}>
        {NAV_LINKS.map((item) => (
          <a key={item.id} href={`#${item.id}`} onClick={handleAnchorClick(item.id)}>
            {item.label}
          </a>
        ))}
        <Link to="/blog" onClick={() => setMobileMenuOpen(false)}>
          Blog
        </Link>
        <Link to="/demo" onClick={() => setMobileMenuOpen(false)}>
          Démo
        </Link>
        <Link to="/login" onClick={() => setMobileMenuOpen(false)}>
          Connexion
        </Link>
        <Link className="cta cta-primary" to="/register" onClick={() => setMobileMenuOpen(false)}>
          S’inscrire
        </Link>
      </div>

      <main>
        <section className="hero-v2">
          <div className="landing-v2-container hero-grid-v2">
            <div className="reveal">
              <p className="hero-badge-v2">Nouveau : Coach IA intégré</p>
              <h1>
                Freelance, sais-tu vraiment <span>combien tu gagnes</span> ?
              </h1>
              <p className="hero-copy-v2">
                BudgetPro t’aide à calculer ton vrai revenu net, anticiper tes charges et piloter ta trésorerie.
              </p>
              <div className="hero-cta-v2">
                <Link className="cta cta-accent" to="/register">
                  Commencer maintenant
                </Link>
                <Link className="cta cta-secondary" to="/demo">
                  Voir la démo
                </Link>
              </div>
            </div>
            <div className="hero-visual-v2 reveal">
              <div className="dashboard-mock">
                <h3>Vue BudgetPro</h3>
                <p>+2 340 € net ce mois</p>
                <ul>
                  <li>Charges anticipées</li>
                  <li>Score de santé : 72/100</li>
                  <li>Alertes clients actives</li>
                </ul>
              </div>
            </div>
          </div>
        </section>

        <section className="section-v2 section-alt-v2" id="probleme">
          <div className="landing-v2-container">
            <div className="section-head-v2 reveal">
              <h2>Le flou financier du freelance</h2>
              <p>Tu n’es pas seul : la plupart des indépendants naviguent à vue.</p>
            </div>
            <div className="card-grid-v2 three">
              {PROBLEM_CARDS.map((card) => (
                <article className="info-card-v2 reveal" key={card.title}>
                  <span className="info-card-icon-v2"><i className={`fas ${card.icon}`}></i></span>
                  <h3>{card.title}</h3>
                  <p>{card.description}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="section-v2" id="solution">
          <div className="landing-v2-container">
            <div className="section-head-v2 reveal">
              <h2>Tout ce qu’il te faut pour piloter ton budget freelance</h2>
            </div>
            <div className="dashboard-preview-v2 reveal">
              <h3>Aperçu du dashboard BudgetPro</h3>
              {!dashboardImageError ? (
                <img
                  src="/landing/dashboard-preview.png"
                  alt="Capture d’écran du dashboard BudgetPro"
                  loading="lazy"
                  onError={() => setDashboardImageError(true)}
                />
              ) : (
                <div className="dashboard-mock">
                  <h3>Vue Dashboard</h3>
                  <p>Revenu net projeté + trésorerie</p>
                  <ul>
                    <li>Charges anticipées</li>
                    <li>Suivi clients et alertes</li>
                    <li>Objectifs mensuels</li>
                  </ul>
                </div>
              )}
            </div>
            <div className="card-grid-v2 two">
              {SOLUTION_CARDS.map((card) => (
                <article className="feature-card-v2 reveal" key={card.title}>
                  <i className={`fas ${card.icon}`}></i>
                  <h3>{card.title}</h3>
                  <p>{card.description}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="section-v2 section-alt-v2" id="simulateur">
          <div className="landing-v2-container reveal">
            <div className="simulator-box-v2">
              <h2>Simule ton revenu net en 30 secondes</h2>
              <p>Teste le module revenu pour comparer les statuts et estimer ton net réel.</p>
              <Link className="cta cta-primary" to="/outils/simulateur-revenu-net">
                Ouvrir le simulateur
              </Link>
            </div>
          </div>
        </section>

        <section className="section-v2" id="temoignages">
          <div className="landing-v2-container">
            <div className="section-head-v2 reveal">
              <h2>Ils pilotent déjà leur budget avec BudgetPro</h2>
            </div>
            <div className="card-grid-v2 three">
              {TESTIMONIALS.map((item) => (
                <article className="testimonial-v2 reveal" key={item.author}>
                  <p>"{item.quote}"</p>
                  <strong>{item.author}</strong>
                  <span>{item.role}</span>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="section-v2" id="comparatif">
          <div className="landing-v2-container reveal">
            <div className="section-head-v2">
              <h2>BudgetPro vs tableur</h2>
            </div>
            <div className="comparison-v2">
              <table>
                <thead>
                  <tr>
                    <th>Critère</th>
                    <th>BudgetPro</th>
                    <th>Excel</th>
                    <th>Sans outil</th>
                  </tr>
                </thead>
                <tbody>
                  {COMPARISON_ROWS.map((row) => (
                    <tr key={row.label}>
                      <td>{row.label}</td>
                      <td>{row.bp}</td>
                      <td>{row.excel}</td>
                      <td>{row.none}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        <section className="section-v2 section-alt-v2" id="pricing">
          <div className="landing-v2-container">
            <div className="section-head-v2 reveal">
              <h2>Un prix simple, sans surprise</h2>
            </div>
            <div className="billing-toggle-v2 reveal">
              <span className={!isAnnual ? 'active' : ''}>Mensuel</span>
              <button
                type="button"
                aria-pressed={isAnnual}
                onClick={() => setIsAnnual((prev) => !prev)}
                aria-label="Basculer en annuel"
              >
                <span></span>
              </button>
              <span className={isAnnual ? 'active' : ''}>Annuel</span>
              <small>Économise 20 %</small>
            </div>

            <div className="card-grid-v2 two">
              {PLANS.map((plan) => (
                <article className={`price-card-v2 reveal ${plan.highlight ? 'highlight' : ''}`} key={plan.key}>
                  {plan.highlight ? <div className="popular-pill">Populaire</div> : null}
                  <h3>{plan.name}</h3>
                  <div className="price-line">
                    <strong>{isAnnual ? plan.yearlyPrice : plan.monthlyPrice}</strong>
                    <span>/mois</span>
                  </div>
                  <p className="price-note">{isAnnual ? `Facturé ${plan.yearlyTotal}` : `ou ${plan.yearlyPrice}/mois en annuel`}</p>

                  <ul className="feature-list-v2">
                    {plan.features.map((item) => (
                      <li key={item}>
                        <i className="fas fa-check"></i>
                        <span>{item}</span>
                      </li>
                    ))}
                    {plan.locked.map((item) => (
                      <li key={item} className="locked">
                        <i className="fas fa-lock"></i>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>

                  <Link className={`cta ${plan.highlight ? 'cta-accent' : 'cta-primary'}`} to={`/register?plan=${plan.key}`}>
                    Choisir ce plan
                  </Link>
                  <p className="price-reassure">Sans engagement · Annulable en 1 clic · Paiement sécurisé</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="section-v2" id="faq">
          <div className="landing-v2-container">
            <div className="section-head-v2 reveal">
              <h2>Questions fréquentes</h2>
            </div>
            <div className="faq-v2 reveal">
              {FAQ_ITEMS.map((item, index) => {
                const isOpen = openFaq === index;
                return (
                  <article key={item.question} className={`faq-item-v2 ${isOpen ? 'open' : ''}`}>
                    <button type="button" onClick={() => setOpenFaq(isOpen ? null : index)}>
                      <span>{item.question}</span>
                      <i className="fas fa-chevron-down"></i>
                    </button>
                    <div className="faq-answer-v2">
                      <p>{item.answer}</p>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        <section className="section-v2 footer-cta-v2">
          <div className="landing-v2-container reveal">
            <h2>Prêt à savoir combien tu gagnes vraiment ?</h2>
            <p>Rejoins les freelances qui reprennent le contrôle de leurs finances.</p>
            <div className="hero-cta-v2">
              <Link className="cta cta-accent" to="/register">
                Démarrer maintenant
              </Link>
              <Link className="cta cta-secondary" to="/demo">
                Voir la démo
              </Link>
            </div>
          </div>
        </section>
      </main>

      <footer className="landing-v2-footer">
        <div className="landing-v2-container landing-v2-footer-grid">
          <div className="footer-brand-v2">
            <Link to="/" className="brand">
              <span className="brand-mark">B</span>
              <span className="brand-text">BudgetPro</span>
            </Link>
            <p>Le copilote budgétaire des freelances français.</p>
          </div>

          <div className="footer-links-col-v2">
            <h3>Produit</h3>
            <a href="#solution" onClick={handleAnchorClick('solution')}>Fonctionnalités</a>
            <a href="#pricing" onClick={handleAnchorClick('pricing')}>Tarifs</a>
            <Link to="/demo">Démo</Link>
            <Link to="/outils/simulateur-revenu-net">Simulateur net</Link>
          </div>

          <div className="footer-links-col-v2">
            <h3>Ressources</h3>
            <Link to="/blog">Blog</Link>
            <Link to="/guides">Guides</Link>
            <Link to="/support">Support</Link>
            <Link to="/contact">Contact</Link>
          </div>

          <div className="footer-links-col-v2">
            <h3>Légal</h3>
            <Link to="/privacy">Confidentialité</Link>
            <Link to="/terms">Conditions</Link>
            <Link to="/cookies">Cookies</Link>
            <Link to="/legal">Mentions légales</Link>
          </div>
        </div>
        <div className="landing-v2-footer-bottom">
          <p>© 2026 BudgetPro. Tous droits réservés.</p>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;
