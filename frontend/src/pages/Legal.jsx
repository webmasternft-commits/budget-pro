import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useTheme } from '../context/ThemeContext';
import './StaticPages.css';
import './LegalPages.css';

const Legal = () => {
  const { isDark, toggleTheme } = useTheme();

  useEffect(() => {
    window.scrollTo(0, 0);
    document.title = 'Mentions Légales - BudgetPro';
  }, []);

  const lastUpdated = '5 février 2026';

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
            <div className="legal-icon legal">
              <i className="fas fa-gavel"></i>
            </div>
            <h1>Mentions Légales</h1>
            <p className="legal-subtitle">
              Informations légales obligatoires conformément à la loi française
            </p>
            <div className="legal-meta">
              <span><i className="fas fa-calendar-alt"></i> Dernière mise à jour : {lastUpdated}</span>
            </div>
          </div>
        </div>
      </section>

      {/* Content */}
      <section className="legal-content">
        <div className="container">
          <div className="legal-article">
            
            <article className="legal-section">
              <h2><span className="section-number">1.</span> Éditeur du site</h2>
              <p>
                Le site BudgetPro accessible à l'adresse <strong>https://budgetpro.fr</strong> est 
                édité par :
              </p>
              
              <div className="info-card">
                <div className="info-header">
                  <i className="fas fa-building"></i>
                  <h3>BudgetPro SAS</h3>
                </div>
                <div className="info-content">
                  <div className="info-row">
                    <span className="info-label">Forme juridique</span>
                    <span className="info-value">Société par Actions Simplifiée (SAS)</span>
                  </div>
                  <div className="info-row">
                    <span className="info-label">Capital social</span>
                    <span className="info-value">10 000 €</span>
                  </div>
                  <div className="info-row">
                    <span className="info-label">Siège social</span>
                    <span className="info-value">Paris, France</span>
                  </div>
                  <div className="info-row">
                    <span className="info-label">RCS</span>
                    <span className="info-value">Paris B XXX XXX XXX</span>
                  </div>
                  <div className="info-row">
                    <span className="info-label">SIRET</span>
                    <span className="info-value">XXX XXX XXX XXXXX</span>
                  </div>
                  <div className="info-row">
                    <span className="info-label">TVA Intracommunautaire</span>
                    <span className="info-value">FR XX XXX XXX XXX</span>
                  </div>
                  <div className="info-row">
                    <span className="info-label">Code APE</span>
                    <span className="info-value">6201Z - Programmation informatique</span>
                  </div>
                </div>
              </div>
            </article>

            <article className="legal-section">
              <h2><span className="section-number">2.</span> Directeur de la publication</h2>
              <p>
                Le directeur de la publication du site est le représentant légal de la société 
                BudgetPro SAS.
              </p>
              <div className="contact-info compact">
                <p>Contact : <a href="mailto:contact@budgetpro.fr">contact@budgetpro.fr</a></p>
              </div>
            </article>

            <article className="legal-section">
              <h2><span className="section-number">3.</span> Hébergement</h2>
              
              <div className="hosting-grid">
                <div className="info-card">
                  <div className="info-header">
                    <i className="fas fa-globe"></i>
                    <h3>Site Web (Frontend)</h3>
                  </div>
                  <div className="info-content">
                    <div className="info-row">
                      <span className="info-label">Hébergeur</span>
                      <span className="info-value">Vercel Inc.</span>
                    </div>
                    <div className="info-row">
                      <span className="info-label">Adresse</span>
                      <span className="info-value">340 S Lemon Ave #4133, Walnut, CA 91789, USA</span>
                    </div>
                    <div className="info-row">
                      <span className="info-label">Site web</span>
                      <span className="info-value">
                        <a href="https://vercel.com" target="_blank" rel="noopener noreferrer">vercel.com</a>
                      </span>
                    </div>
                  </div>
                </div>

                <div className="info-card">
                  <div className="info-header">
                    <i className="fas fa-server"></i>
                    <h3>Application (Backend)</h3>
                  </div>
                  <div className="info-content">
                    <div className="info-row">
                      <span className="info-label">Hébergeur</span>
                      <span className="info-value">Railway Corporation</span>
                    </div>
                    <div className="info-row">
                      <span className="info-label">Site web</span>
                      <span className="info-value">
                        <a href="https://railway.app" target="_blank" rel="noopener noreferrer">railway.app</a>
                      </span>
                    </div>
                  </div>
                </div>

                <div className="info-card">
                  <div className="info-header">
                    <i className="fas fa-database"></i>
                    <h3>Base de données</h3>
                  </div>
                  <div className="info-content">
                    <div className="info-row">
                      <span className="info-label">Hébergeur</span>
                      <span className="info-value">Supabase Inc.</span>
                    </div>
                    <div className="info-row">
                      <span className="info-label">Localisation</span>
                      <span className="info-value">Union Européenne</span>
                    </div>
                    <div className="info-row">
                      <span className="info-label">Site web</span>
                      <span className="info-value">
                        <a href="https://supabase.com" target="_blank" rel="noopener noreferrer">supabase.com</a>
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </article>

            <article className="legal-section">
              <h2><span className="section-number">4.</span> Propriété intellectuelle</h2>
              <p>
                L'ensemble des contenus présents sur le site BudgetPro (textes, images, graphismes, 
                logo, icônes, sons, logiciels, etc.) est protégé par les dispositions du Code de la 
                Propriété Intellectuelle et appartient à BudgetPro SAS ou fait l'objet d'une 
                autorisation d'utilisation.
              </p>
              
              <h3>4.1 Marques et logos</h3>
              <p>
                BudgetPro® est une marque déposée. Toute reproduction, représentation, modification, 
                publication ou adaptation de tout ou partie des éléments du site, quel que soit le 
                moyen ou le procédé utilisé, est interdite, sauf autorisation écrite préalable.
              </p>
              
              <h3>4.2 Contenus utilisateurs</h3>
              <p>
                Les utilisateurs conservent la propriété de leurs données personnelles et financières 
                saisies dans l'application. BudgetPro dispose d'une licence d'utilisation limitée 
                au fonctionnement du service.
              </p>
              
              <h3>4.3 Open Source</h3>
              <p>
                BudgetPro utilise des bibliothèques et frameworks open source. Les licences 
                respectives sont disponibles sur demande.
              </p>
            </article>

            <article className="legal-section">
              <h2><span className="section-number">5.</span> Protection des données personnelles</h2>
              <p>
                Conformément au Règlement Général sur la Protection des Données (RGPD) et à la loi 
                Informatique et Libertés, BudgetPro assure la protection des données personnelles 
                de ses utilisateurs.
              </p>
              
              <div className="info-card highlight">
                <div className="info-header">
                  <i className="fas fa-user-shield"></i>
                  <h3>Délégué à la Protection des Données (DPO)</h3>
                </div>
                <div className="info-content">
                  <p>
                    Pour toute question relative à vos données personnelles, vous pouvez contacter 
                    notre DPO :
                  </p>
                  <p>
                    <strong>Email :</strong>{' '}
                    <a href="mailto:contact@budgetpro.fr">contact@budgetpro.fr</a>
                  </p>
                </div>
              </div>
              
              <p>
                Pour plus d'informations sur le traitement de vos données, consultez notre{' '}
                <Link to="/privacy">Politique de Confidentialité</Link>.
              </p>
            </article>

            <article className="legal-section">
              <h2><span className="section-number">6.</span> Cookies</h2>
              <p>
                Le site BudgetPro utilise des cookies pour améliorer l'expérience utilisateur et 
                mesurer l'audience. Vous pouvez gérer vos préférences à tout moment.
              </p>
              <p>
                Pour en savoir plus, consultez notre{' '}
                <Link to="/cookies">Politique des Cookies</Link>.
              </p>
            </article>

            <article className="legal-section">
              <h2><span className="section-number">7.</span> Conditions d'utilisation</h2>
              <p>
                L'utilisation du site et des services BudgetPro est soumise à nos{' '}
                <Link to="/terms">Conditions Générales d'Utilisation</Link>.
              </p>
              <p>
                En accédant au site, l'utilisateur accepte sans réserve les présentes mentions 
                légales ainsi que les CGU.
              </p>
            </article>

            <article className="legal-section">
              <h2><span className="section-number">8.</span> Responsabilité</h2>
              
              <h3>8.1 Contenu du site</h3>
              <p>
                BudgetPro s'efforce d'assurer l'exactitude et la mise à jour des informations 
                diffusées sur le site, dont elle se réserve le droit de corriger le contenu à tout 
                moment. Cependant, BudgetPro ne peut garantir l'exactitude, la précision ou 
                l'exhaustivité des informations.
              </p>
              
              <h3>8.2 Disponibilité du service</h3>
              <p>
                BudgetPro s'engage à mettre tout en œuvre pour assurer la disponibilité du service. 
                Toutefois, des interruptions pour maintenance ou mises à jour peuvent survenir.
              </p>
              
              <h3>8.3 Liens hypertextes</h3>
              <p>
                Le site peut contenir des liens vers d'autres sites. BudgetPro n'exerce aucun 
                contrôle sur ces sites et décline toute responsabilité quant à leur contenu.
              </p>
              
              <div className="legal-warning">
                <i className="fas fa-exclamation-triangle"></i>
                <p>
                  BudgetPro ne fournit pas de conseils financiers. Les décisions financières prises 
                  sur la base des informations du service relèvent de la seule responsabilité de 
                  l'utilisateur.
                </p>
              </div>
            </article>

            <article className="legal-section">
              <h2><span className="section-number">9.</span> Droit applicable et juridiction</h2>
              <p>
                Les présentes mentions légales sont régies par le droit français. En cas de litige, 
                et après tentative de résolution amiable, les tribunaux français seront seuls 
                compétents.
              </p>
              
              <h3>9.1 Médiation</h3>
              <p>
                Conformément à l'article L.612-1 du Code de la consommation, le consommateur peut 
                recourir à un médiateur de la consommation en vue de la résolution amiable du litige.
              </p>
            </article>

            <article className="legal-section">
              <h2><span className="section-number">10.</span> Crédits</h2>
              
              <h3>10.1 Conception et développement</h3>
              <p>Site conçu et développé par l'équipe BudgetPro.</p>
              
              <h3>10.2 Technologies utilisées</h3>
              <div className="tech-credits">
                <span className="tech-badge">React</span>
                <span className="tech-badge">Vite</span>
                <span className="tech-badge">Node.js</span>
                <span className="tech-badge">Express</span>
                <span className="tech-badge">PostgreSQL</span>
                <span className="tech-badge">Prisma</span>
                <span className="tech-badge">Stripe</span>
              </div>
              
              <h3>10.3 Icônes et polices</h3>
              <ul className="legal-list">
                <li>Icônes : <a href="https://fontawesome.com" target="_blank" rel="noopener noreferrer">Font Awesome</a> (Licence commerciale)</li>
                <li>Police : <a href="https://fonts.google.com/specimen/Inter" target="_blank" rel="noopener noreferrer">Inter</a> (SIL Open Font License)</li>
              </ul>
            </article>

            <article className="legal-section">
              <h2><span className="section-number">11.</span> Contact</h2>
              <p>
                Pour toute question concernant les présentes mentions légales, vous pouvez nous 
                contacter :
              </p>
              
              <div className="contact-grid">
                <div className="contact-item">
                  <i className="fas fa-envelope"></i>
                  <div>
                    <h4>Email général</h4>
                    <a href="mailto:contact@budgetpro.fr">contact@budgetpro.fr</a>
                  </div>
                </div>
                <div className="contact-item">
                  <i className="fas fa-gavel"></i>
                  <div>
                    <h4>Questions juridiques</h4>
                    <a href="mailto:contact@budgetpro.fr">contact@budgetpro.fr</a>
                  </div>
                </div>
                <div className="contact-item">
                  <i className="fas fa-user-shield"></i>
                  <div>
                    <h4>Protection des données</h4>
                    <a href="mailto:contact@budgetpro.fr">contact@budgetpro.fr</a>
                  </div>
                </div>
                <div className="contact-item">
                  <i className="fas fa-shield-alt"></i>
                  <div>
                    <h4>Sécurité</h4>
                    <a href="mailto:contact@budgetpro.fr">contact@budgetpro.fr</a>
                  </div>
                </div>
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
            <Link to="/cookies" className="related-card">
              <i className="fas fa-cookie-bite"></i>
              <span>Politique des Cookies</span>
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

export default Legal;
