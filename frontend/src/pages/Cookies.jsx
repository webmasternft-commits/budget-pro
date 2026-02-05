import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useTheme } from '../context/ThemeContext';
import './StaticPages.css';
import './LegalPages.css';

const Cookies = () => {
  const { isDark, toggleTheme } = useTheme();
  const [cookiePreferences, setCookiePreferences] = useState({
    necessary: true,
    analytics: false,
    marketing: false,
  });
  const [showSavedMessage, setShowSavedMessage] = useState(false);

  useEffect(() => {
    window.scrollTo(0, 0);
    document.title = 'Politique des Cookies - BudgetPro';
    
    // Charger les préférences existantes (synchronisé avec CookieConsent)
    const savedPrefs = localStorage.getItem('cookieConsent');
    if (savedPrefs) {
      try {
        const parsed = JSON.parse(savedPrefs);
        setCookiePreferences({
          necessary: true,
          analytics: parsed.analytics || false,
          marketing: parsed.marketing || false,
        });
      } catch (e) {
        // Ignore parsing errors
      }
    }
  }, []);

  const handlePreferenceChange = (type) => {
    if (type === 'necessary') return; // Les cookies nécessaires ne peuvent pas être désactivés
    setCookiePreferences(prev => ({
      ...prev,
      [type]: !prev[type]
    }));
  };

  const savePreferences = () => {
    const toSave = {
      ...cookiePreferences,
      timestamp: new Date().toISOString()
    };
    localStorage.setItem('cookieConsent', JSON.stringify(toSave));
    setShowSavedMessage(true);
    setTimeout(() => setShowSavedMessage(false), 3000);
  };

  const acceptAll = () => {
    const allAccepted = {
      necessary: true,
      analytics: true,
      marketing: true,
      timestamp: new Date().toISOString()
    };
    setCookiePreferences(allAccepted);
    localStorage.setItem('cookieConsent', JSON.stringify(allAccepted));
    setShowSavedMessage(true);
    setTimeout(() => setShowSavedMessage(false), 3000);
  };

  const rejectAll = () => {
    const onlyNecessary = {
      necessary: true,
      analytics: false,
      marketing: false,
      timestamp: new Date().toISOString()
    };
    setCookiePreferences(onlyNecessary);
    localStorage.setItem('cookieConsent', JSON.stringify(onlyNecessary));
    setShowSavedMessage(true);
    setTimeout(() => setShowSavedMessage(false), 3000);
  };

  const lastUpdated = '5 février 2026';

  const cookiesList = [
    {
      category: 'Cookies strictement nécessaires',
      type: 'necessary',
      description: 'Ces cookies sont indispensables au fonctionnement du site et ne peuvent pas être désactivés.',
      cookies: [
        { name: 'token', purpose: 'Authentification utilisateur (JWT)', duration: 'Session', provider: 'BudgetPro' },
        { name: 'cookieConsent', purpose: 'Stockage de vos préférences cookies (RGPD)', duration: '1 an', provider: 'BudgetPro' },
        { name: 'theme', purpose: 'Mode sombre/clair', duration: '1 an', provider: 'BudgetPro' }
      ]
    },
    {
      category: 'Cookies analytiques',
      type: 'analytics',
      description: 'Ces cookies nous permettent de mesurer l\'audience et d\'améliorer nos services.',
      cookies: [
        { name: '_ga', purpose: 'Identification Google Analytics', duration: '2 ans', provider: 'Google' },
        { name: '_gid', purpose: 'Identification Google Analytics', duration: '24 heures', provider: 'Google' },
        { name: '_gat', purpose: 'Limitation du taux de requêtes', duration: '1 minute', provider: 'Google' }
      ]
    },
    {
      category: 'Cookies marketing',
      type: 'marketing',
      description: 'Ces cookies sont utilisés pour vous proposer des publicités personnalisées.',
      cookies: [
        { name: '_fbp', purpose: 'Pixel Facebook', duration: '3 mois', provider: 'Meta' },
        { name: 'fr', purpose: 'Publicités Facebook', duration: '3 mois', provider: 'Meta' }
      ]
    }
  ];

  return (
    <div className="static-page legal-page">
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
      <section className="legal-hero">
        <div className="container">
          <div className="legal-hero-content">
            <div className="legal-icon cookies">
              <i className="fas fa-cookie-bite"></i>
            </div>
            <h1>Politique des Cookies</h1>
            <p className="legal-subtitle">
              Tout savoir sur les cookies utilisés par BudgetPro et comment les gérer
            </p>
            <div className="legal-meta">
              <span><i className="fas fa-calendar-alt"></i> Dernière mise à jour : {lastUpdated}</span>
              <span><i className="fas fa-clock"></i> Temps de lecture : 8 min</span>
            </div>
          </div>
        </div>
      </section>

      {/* Cookie Preferences Panel */}
      <section className="cookie-preferences-section">
        <div className="container">
          <div className="cookie-preferences-card">
            <h3><i className="fas fa-sliders-h"></i> Gérer vos préférences</h3>
            <p>Personnalisez les cookies que vous acceptez d'utiliser sur BudgetPro.</p>
            
            <div className="cookie-toggles">
              {cookiesList.map((cat) => (
                <div className="cookie-toggle-item" key={cat.type}>
                  <div className="toggle-info">
                    <h4>{cat.category}</h4>
                    <p>{cat.description}</p>
                  </div>
                  <label className={`toggle-switch ${cat.type === 'necessary' ? 'disabled' : ''}`}>
                    <input 
                      type="checkbox" 
                      checked={cookiePreferences[cat.type]}
                      onChange={() => handlePreferenceChange(cat.type)}
                      disabled={cat.type === 'necessary'}
                    />
                    <span className="toggle-slider"></span>
                  </label>
                </div>
              ))}
            </div>
            
            <div className="cookie-actions">
              <button className="btn-secondary" onClick={rejectAll}>
                <i className="fas fa-times"></i> Refuser tout
              </button>
              <button className="btn-secondary" onClick={savePreferences}>
                <i className="fas fa-save"></i> Enregistrer mes choix
              </button>
              <button className="btn-primary" onClick={acceptAll}>
                <i className="fas fa-check"></i> Accepter tout
              </button>
            </div>
            
            {showSavedMessage && (
              <div className="cookie-saved-message">
                <i className="fas fa-check-circle"></i>
                Vos préférences ont été enregistrées avec succès.
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Content */}
      <section className="legal-content">
        <div className="container">
          <div className="legal-article">
            
            <article className="legal-section">
              <h2><span className="section-number">1.</span> Qu'est-ce qu'un cookie ?</h2>
              <p>
                Un cookie est un petit fichier texte déposé sur votre appareil (ordinateur, smartphone, 
                tablette) lorsque vous visitez un site web. Les cookies permettent au site de se 
                souvenir de vos actions et préférences pendant une période donnée.
              </p>
              <div className="legal-highlight">
                <i className="fas fa-info-circle"></i>
                <p>
                  Les cookies ne contiennent pas de virus et ne peuvent pas accéder aux informations 
                  stockées sur votre appareil.
                </p>
              </div>
            </article>

            <article className="legal-section">
              <h2><span className="section-number">2.</span> Pourquoi utilisons-nous des cookies ?</h2>
              <p>BudgetPro utilise des cookies pour :</p>
              <ul className="legal-list">
                <li><strong>Assurer le fonctionnement</strong> : authentification, sécurité, session</li>
                <li><strong>Mémoriser vos préférences</strong> : thème, langue, paramètres</li>
                <li><strong>Analyser l'utilisation</strong> : comprendre comment vous utilisez notre application</li>
                <li><strong>Améliorer nos services</strong> : identifier les problèmes et optimiser l'expérience</li>
              </ul>
            </article>

            <article className="legal-section">
              <h2><span className="section-number">3.</span> Types de cookies utilisés</h2>
              
              {cookiesList.map((category, index) => (
                <div className="cookie-category" key={category.type}>
                  <h3>
                    <span className="category-badge" data-type={category.type}>
                      {category.type === 'necessary' && <i className="fas fa-lock"></i>}
                      {category.type === 'analytics' && <i className="fas fa-chart-pie"></i>}
                      {category.type === 'marketing' && <i className="fas fa-bullhorn"></i>}
                    </span>
                    {category.category}
                  </h3>
                  <p>{category.description}</p>
                  
                  <div className="cookies-table-wrapper">
                    <table className="legal-table cookies-table">
                      <thead>
                        <tr>
                          <th>Nom</th>
                          <th>Finalité</th>
                          <th>Durée</th>
                          <th>Fournisseur</th>
                        </tr>
                      </thead>
                      <tbody>
                        {category.cookies.map((cookie, i) => (
                          <tr key={i}>
                            <td><code>{cookie.name}</code></td>
                            <td>{cookie.purpose}</td>
                            <td>{cookie.duration}</td>
                            <td>{cookie.provider}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              ))}
            </article>

            <article className="legal-section">
              <h2><span className="section-number">4.</span> Comment gérer les cookies ?</h2>
              
              <h3>4.1 Via notre panneau de préférences</h3>
              <p>
                Utilisez le panneau de gestion des cookies en haut de cette page pour personnaliser 
                vos préférences à tout moment.
              </p>
              
              <h3>4.2 Via votre navigateur</h3>
              <p>
                Vous pouvez également configurer votre navigateur pour accepter ou refuser les cookies. 
                Voici comment procéder selon votre navigateur :
              </p>
              
              <div className="browser-list">
                <a href="https://support.google.com/chrome/answer/95647" target="_blank" rel="noopener noreferrer" className="browser-item">
                  <i className="fab fa-chrome"></i>
                  <span>Google Chrome</span>
                </a>
                <a href="https://support.mozilla.org/fr/kb/cookies-informations-sites-enregistrent" target="_blank" rel="noopener noreferrer" className="browser-item">
                  <i className="fab fa-firefox"></i>
                  <span>Mozilla Firefox</span>
                </a>
                <a href="https://support.apple.com/fr-fr/guide/safari/sfri11471/mac" target="_blank" rel="noopener noreferrer" className="browser-item">
                  <i className="fab fa-safari"></i>
                  <span>Safari</span>
                </a>
                <a href="https://support.microsoft.com/fr-fr/microsoft-edge/supprimer-les-cookies-dans-microsoft-edge-63947406-40ac-c3b8-57b9-2a946a29ae09" target="_blank" rel="noopener noreferrer" className="browser-item">
                  <i className="fab fa-edge"></i>
                  <span>Microsoft Edge</span>
                </a>
              </div>
              
              <div className="legal-warning">
                <i className="fas fa-exclamation-triangle"></i>
                <p>
                  <strong>Attention :</strong> Le blocage de certains cookies peut affecter le bon 
                  fonctionnement de BudgetPro et limiter les fonctionnalités disponibles.
                </p>
              </div>
            </article>

            <article className="legal-section">
              <h2><span className="section-number">5.</span> Cookies tiers</h2>
              <p>
                Certains cookies sont déposés par des services tiers pour nous aider à analyser 
                l'utilisation de notre application :
              </p>
              
              <div className="third-party-grid">
                <div className="third-party-card">
                  <img src="https://www.google.com/favicon.ico" alt="Google" className="third-party-logo" />
                  <h4>Google Analytics</h4>
                  <p>Mesure d'audience et analyse du comportement utilisateur</p>
                  <a href="https://policies.google.com/privacy" target="_blank" rel="noopener noreferrer">
                    Politique de confidentialité
                  </a>
                </div>
                <div className="third-party-card">
                  <img src="https://stripe.com/favicon.ico" alt="Stripe" className="third-party-logo" />
                  <h4>Stripe</h4>
                  <p>Traitement sécurisé des paiements</p>
                  <a href="https://stripe.com/privacy" target="_blank" rel="noopener noreferrer">
                    Politique de confidentialité
                  </a>
                </div>
              </div>
            </article>

            <article className="legal-section">
              <h2><span className="section-number">6.</span> Durée de conservation</h2>
              <p>
                La durée de conservation des cookies varie selon leur type. Les cookies de session 
                sont supprimés à la fermeture du navigateur, tandis que les cookies persistants 
                peuvent être conservés jusqu'à 2 ans.
              </p>
              <p>
                Conformément aux recommandations de la CNIL, nous nous engageons à ne pas conserver 
                les cookies plus de 13 mois.
              </p>
            </article>

            <article className="legal-section">
              <h2><span className="section-number">7.</span> Vos droits</h2>
              <p>
                Conformément au RGPD et à la loi Informatique et Libertés, vous disposez d'un droit 
                d'accès, de rectification et de suppression des données collectées via les cookies.
              </p>
              <p>
                Pour exercer ces droits, contactez-nous à{' '}
                <a href="mailto:contact@budgetpro.fr">contact@budgetpro.fr</a>.
              </p>
            </article>

            <article className="legal-section">
              <h2><span className="section-number">8.</span> Modifications</h2>
              <p>
                Cette politique des cookies peut être mise à jour pour refléter les changements dans 
                nos pratiques. Nous vous informerons de toute modification significative.
              </p>
              
              <div className="contact-info">
                <h4>Contact</h4>
                <p>Pour toute question concernant les cookies :</p>
                <p>Email : <a href="mailto:contact@budgetpro.fr">contact@budgetpro.fr</a></p>
              </div>
            </article>

          </div>
        </div>
      </section>

      {/* Related Links */}
      <section className="legal-related">
        <div className="container">
          <h3>Documents connexes</h3>
          <div className="related-links">
            <Link to="/terms" className="related-card">
              <i className="fas fa-file-contract"></i>
              <span>Conditions Générales d'Utilisation</span>
            </Link>
            <Link to="/privacy" className="related-card">
              <i className="fas fa-user-shield"></i>
              <span>Politique de Confidentialité</span>
            </Link>
            <Link to="/legal" className="related-card">
              <i className="fas fa-gavel"></i>
              <span>Mentions Légales</span>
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
              <Link to="/terms">CGU</Link>
              <Link to="/privacy">Confidentialité</Link>
              <Link to="/cookies">Cookies</Link>
              <Link to="/legal">Mentions légales</Link>
              <Link to="/contact">Contact</Link>
            </div>
            <p className="footer-copyright">© 2026 BudgetPro. Tous droits réservés.</p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Cookies;
