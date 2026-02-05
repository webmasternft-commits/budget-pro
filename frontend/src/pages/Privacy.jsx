import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useTheme } from '../context/ThemeContext';
import './StaticPages.css';
import './LegalPages.css';

const Privacy = () => {
  const { isDark, toggleTheme } = useTheme();

  useEffect(() => {
    window.scrollTo(0, 0);
    document.title = 'Politique de Confidentialité - BudgetPro';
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
            <div className="legal-icon privacy">
              <i className="fas fa-user-shield"></i>
            </div>
            <h1>Politique de Confidentialité</h1>
            <p className="legal-subtitle">
              Comment nous collectons, utilisons et protégeons vos données personnelles
            </p>
            <div className="legal-meta">
              <span><i className="fas fa-calendar-alt"></i> Dernière mise à jour : {lastUpdated}</span>
              <span><i className="fas fa-clock"></i> Temps de lecture : 12 min</span>
            </div>
          </div>
        </div>
      </section>

      {/* RGPD Badge */}
      <section className="rgpd-banner">
        <div className="container">
          <div className="rgpd-card">
            <div className="rgpd-icon">
              <i className="fas fa-shield-alt"></i>
            </div>
            <div className="rgpd-content">
              <h3>Conforme au RGPD</h3>
              <p>
                BudgetPro respecte le Règlement Général sur la Protection des Données (RGPD) et 
                la loi Informatique et Libertés. Vos données sont hébergées en Union Européenne.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Table of Contents */}
      <section className="legal-toc">
        <div className="container">
          <div className="toc-card">
            <h3><i className="fas fa-list"></i> Sommaire</h3>
            <ol className="toc-list">
              <li><a href="#responsable">Responsable du traitement</a></li>
              <li><a href="#collecte">Données collectées</a></li>
              <li><a href="#finalites">Finalités du traitement</a></li>
              <li><a href="#base-legale">Base légale</a></li>
              <li><a href="#destinataires">Destinataires des données</a></li>
              <li><a href="#duree">Durée de conservation</a></li>
              <li><a href="#securite">Sécurité des données</a></li>
              <li><a href="#droits">Vos droits</a></li>
              <li><a href="#cookies">Cookies</a></li>
              <li><a href="#transferts">Transferts internationaux</a></li>
              <li><a href="#mineurs">Protection des mineurs</a></li>
              <li><a href="#modifications">Modifications</a></li>
            </ol>
          </div>
        </div>
      </section>

      {/* Content */}
      <section className="legal-content">
        <div className="container">
          <div className="legal-article">
            
            <article id="responsable" className="legal-section">
              <h2><span className="section-number">1.</span> Responsable du traitement</h2>
              <p>Le responsable du traitement des données personnelles est :</p>
              <div className="contact-info">
                <p><strong>BudgetPro SAS</strong></p>
                <p>Paris, France</p>
                <p>Email : <a href="mailto:contact@budgetpro.fr">contact@budgetpro.fr</a></p>
              </div>
              <p>
                Notre Délégué à la Protection des Données (DPO) peut être contacté pour toute 
                question relative au traitement de vos données personnelles.
              </p>
            </article>

            <article id="collecte" className="legal-section">
              <h2><span className="section-number">2.</span> Données collectées</h2>
              <p>Dans le cadre de l'utilisation de BudgetPro, nous collectons les données suivantes :</p>
              
              <h3>2.1 Données d'identification</h3>
              <ul className="legal-list">
                <li>Adresse email</li>
                <li>Nom et prénom (optionnel)</li>
                <li>Photo de profil (optionnel)</li>
              </ul>
              
              <h3>2.2 Données financières</h3>
              <ul className="legal-list">
                <li>Transactions (montants, catégories, dates, descriptions)</li>
                <li>Budgets définis</li>
                <li>Objectifs d'épargne</li>
                <li>Noms des comptes bancaires</li>
              </ul>
              <div className="legal-highlight">
                <i className="fas fa-info-circle"></i>
                <p>
                  <strong>Important :</strong> Nous ne collectons JAMAIS vos identifiants bancaires, 
                  numéros de compte ou données de carte bancaire (hormis pour le paiement via Stripe).
                </p>
              </div>
              
              <h3>2.3 Données techniques</h3>
              <ul className="legal-list">
                <li>Adresse IP</li>
                <li>Type de navigateur et version</li>
                <li>Système d'exploitation</li>
                <li>Données de connexion (date, heure)</li>
                <li>Pages visitées et actions effectuées</li>
              </ul>
              
              <h3>2.4 Données de paiement</h3>
              <p>
                Les paiements sont traités par notre prestataire Stripe. Nous ne stockons pas vos 
                données de carte bancaire. Seul un identifiant client Stripe est conservé.
              </p>
            </article>

            <article id="finalites" className="legal-section">
              <h2><span className="section-number">3.</span> Finalités du traitement</h2>
              <p>Vos données sont utilisées pour :</p>
              
              <div className="purpose-grid">
                <div className="purpose-card">
                  <i className="fas fa-user-check"></i>
                  <h4>Gestion du compte</h4>
                  <p>Création et gestion de votre compte utilisateur</p>
                </div>
                <div className="purpose-card">
                  <i className="fas fa-cogs"></i>
                  <h4>Fourniture du service</h4>
                  <p>Fonctionnement de l'application et de ses fonctionnalités</p>
                </div>
                <div className="purpose-card">
                  <i className="fas fa-credit-card"></i>
                  <h4>Facturation</h4>
                  <p>Gestion des abonnements et paiements</p>
                </div>
                <div className="purpose-card">
                  <i className="fas fa-headset"></i>
                  <h4>Support</h4>
                  <p>Réponse à vos demandes d'assistance</p>
                </div>
                <div className="purpose-card">
                  <i className="fas fa-chart-bar"></i>
                  <h4>Amélioration</h4>
                  <p>Analyse et amélioration de nos services</p>
                </div>
                <div className="purpose-card">
                  <i className="fas fa-envelope"></i>
                  <h4>Communication</h4>
                  <p>Envoi d'informations importantes sur le service</p>
                </div>
              </div>
            </article>

            <article id="base-legale" className="legal-section">
              <h2><span className="section-number">4.</span> Base légale du traitement</h2>
              <p>Le traitement de vos données repose sur les bases légales suivantes :</p>
              
              <table className="legal-table">
                <thead>
                  <tr>
                    <th>Traitement</th>
                    <th>Base légale</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>Gestion du compte et fourniture du service</td>
                    <td>Exécution du contrat (CGU)</td>
                  </tr>
                  <tr>
                    <td>Facturation et paiement</td>
                    <td>Exécution du contrat / Obligation légale</td>
                  </tr>
                  <tr>
                    <td>Envoi de newsletters</td>
                    <td>Consentement</td>
                  </tr>
                  <tr>
                    <td>Cookies analytiques</td>
                    <td>Consentement</td>
                  </tr>
                  <tr>
                    <td>Sécurité et prévention de la fraude</td>
                    <td>Intérêt légitime</td>
                  </tr>
                  <tr>
                    <td>Amélioration du service</td>
                    <td>Intérêt légitime</td>
                  </tr>
                </tbody>
              </table>
            </article>

            <article id="destinataires" className="legal-section">
              <h2><span className="section-number">5.</span> Destinataires des données</h2>
              <p>Vos données peuvent être partagées avec :</p>
              
              <h3>5.1 Sous-traitants</h3>
              <ul className="legal-list">
                <li><strong>Supabase</strong> - Hébergement de la base de données (UE)</li>
                <li><strong>Vercel</strong> - Hébergement du site web (UE/US - clauses contractuelles)</li>
                <li><strong>Railway</strong> - Hébergement du backend (UE)</li>
                <li><strong>Stripe</strong> - Traitement des paiements (certifié PCI-DSS)</li>
              </ul>
              
              <h3>5.2 Autorités</h3>
              <p>
                Nous pouvons être amenés à communiquer vos données aux autorités compétentes sur 
                demande légale (réquisition judiciaire, etc.).
              </p>
              
              <div className="legal-highlight">
                <i className="fas fa-ban"></i>
                <p>
                  <strong>Nous ne vendons jamais vos données</strong> à des tiers à des fins 
                  commerciales ou publicitaires.
                </p>
              </div>
            </article>

            <article id="duree" className="legal-section">
              <h2><span className="section-number">6.</span> Durée de conservation</h2>
              
              <table className="legal-table">
                <thead>
                  <tr>
                    <th>Type de données</th>
                    <th>Durée de conservation</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>Données du compte</td>
                    <td>Durée de l'inscription + 3 ans</td>
                  </tr>
                  <tr>
                    <td>Données financières (transactions)</td>
                    <td>Durée de l'inscription + 30 jours</td>
                  </tr>
                  <tr>
                    <td>Données de facturation</td>
                    <td>10 ans (obligation légale)</td>
                  </tr>
                  <tr>
                    <td>Logs de connexion</td>
                    <td>1 an</td>
                  </tr>
                  <tr>
                    <td>Cookies</td>
                    <td>13 mois maximum</td>
                  </tr>
                </tbody>
              </table>
              
              <p>
                À l'issue de ces durées, vos données sont supprimées ou anonymisées de manière 
                irréversible.
              </p>
            </article>

            <article id="securite" className="legal-section">
              <h2><span className="section-number">7.</span> Sécurité des données</h2>
              <p>
                Nous mettons en œuvre les mesures techniques et organisationnelles appropriées pour 
                protéger vos données :
              </p>
              
              <div className="security-grid">
                <div className="security-item">
                  <i className="fas fa-lock"></i>
                  <h4>Chiffrement</h4>
                  <p>Données chiffrées au repos (AES-256) et en transit (TLS 1.3)</p>
                </div>
                <div className="security-item">
                  <i className="fas fa-key"></i>
                  <h4>Authentification</h4>
                  <p>Mots de passe hashés avec bcrypt (12 rounds)</p>
                </div>
                <div className="security-item">
                  <i className="fas fa-server"></i>
                  <h4>Infrastructure</h4>
                  <p>Serveurs sécurisés en Union Européenne</p>
                </div>
                <div className="security-item">
                  <i className="fas fa-shield-alt"></i>
                  <h4>Accès</h4>
                  <p>Accès restreint aux données sur principe du besoin</p>
                </div>
                <div className="security-item">
                  <i className="fas fa-sync-alt"></i>
                  <h4>Sauvegardes</h4>
                  <p>Sauvegardes quotidiennes chiffrées</p>
                </div>
                <div className="security-item">
                  <i className="fas fa-bug"></i>
                  <h4>Audits</h4>
                  <p>Tests de sécurité réguliers</p>
                </div>
              </div>
            </article>

            <article id="droits" className="legal-section">
              <h2><span className="section-number">8.</span> Vos droits</h2>
              <p>
                Conformément au RGPD, vous disposez des droits suivants sur vos données personnelles :
              </p>
              
              <div className="rights-list">
                <div className="right-item">
                  <div className="right-icon"><i className="fas fa-eye"></i></div>
                  <div className="right-content">
                    <h4>Droit d'accès</h4>
                    <p>Obtenir une copie de toutes vos données personnelles</p>
                  </div>
                </div>
                <div className="right-item">
                  <div className="right-icon"><i className="fas fa-edit"></i></div>
                  <div className="right-content">
                    <h4>Droit de rectification</h4>
                    <p>Corriger vos données inexactes ou incomplètes</p>
                  </div>
                </div>
                <div className="right-item">
                  <div className="right-icon"><i className="fas fa-trash-alt"></i></div>
                  <div className="right-content">
                    <h4>Droit à l'effacement</h4>
                    <p>Demander la suppression de vos données</p>
                  </div>
                </div>
                <div className="right-item">
                  <div className="right-icon"><i className="fas fa-download"></i></div>
                  <div className="right-content">
                    <h4>Droit à la portabilité</h4>
                    <p>Récupérer vos données dans un format lisible</p>
                  </div>
                </div>
                <div className="right-item">
                  <div className="right-icon"><i className="fas fa-ban"></i></div>
                  <div className="right-content">
                    <h4>Droit d'opposition</h4>
                    <p>Vous opposer à certains traitements</p>
                  </div>
                </div>
                <div className="right-item">
                  <div className="right-icon"><i className="fas fa-pause"></i></div>
                  <div className="right-content">
                    <h4>Droit à la limitation</h4>
                    <p>Limiter le traitement de vos données</p>
                  </div>
                </div>
              </div>
              
              <div className="exercise-rights">
                <h4>Comment exercer vos droits ?</h4>
                <p>Vous pouvez exercer ces droits :</p>
                <ul className="legal-list">
                  <li>Par email à <a href="mailto:contact@budgetpro.fr">contact@budgetpro.fr</a></li>
                  <li>Depuis les paramètres de votre compte (export, suppression)</li>
                  <li>Par courrier à notre adresse postale</li>
                </ul>
                <p>
                  Nous répondons à vos demandes dans un délai d'un mois. En cas de réclamation, 
                  vous pouvez saisir la <a href="https://www.cnil.fr" target="_blank" rel="noopener noreferrer">CNIL</a>.
                </p>
              </div>
            </article>

            <article id="cookies" className="legal-section">
              <h2><span className="section-number">9.</span> Cookies</h2>
              <p>
                BudgetPro utilise des cookies pour le bon fonctionnement du site et l'amélioration 
                de votre expérience. Pour plus d'informations, consultez notre{' '}
                <Link to="/cookies">Politique des Cookies</Link>.
              </p>
            </article>

            <article id="transferts" className="legal-section">
              <h2><span className="section-number">10.</span> Transferts internationaux</h2>
              <p>
                Vos données sont principalement hébergées en Union Européenne. En cas de transfert 
                vers un pays tiers, nous nous assurons que des garanties appropriées sont en place 
                (clauses contractuelles types, décision d'adéquation).
              </p>
            </article>

            <article id="mineurs" className="legal-section">
              <h2><span className="section-number">11.</span> Protection des mineurs</h2>
              <p>
                BudgetPro n'est pas destiné aux personnes de moins de 16 ans. Si nous découvrons 
                que nous avons collecté des données d'un mineur sans autorisation parentale, nous 
                supprimerons ces données dans les plus brefs délais.
              </p>
            </article>

            <article id="modifications" className="legal-section">
              <h2><span className="section-number">12.</span> Modifications de cette politique</h2>
              <p>
                Nous pouvons mettre à jour cette politique de confidentialité. Toute modification 
                significative vous sera notifiée par email ou via l'application. La date de 
                dernière mise à jour est indiquée en haut de cette page.
              </p>
              
              <div className="contact-info">
                <h4>Contact</h4>
                <p>Pour toute question concernant cette politique :</p>
                <p>Email : <a href="mailto:contact@budgetpro.fr">contact@budgetpro.fr</a></p>
                <p>Support : <a href="mailto:support@budgetpro.fr">support@budgetpro.fr</a></p>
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
            <Link to="/cookies" className="related-card">
              <i className="fas fa-cookie-bite"></i>
              <span>Politique des Cookies</span>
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

export default Privacy;
