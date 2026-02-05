import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useTheme } from '../context/ThemeContext';
import './StaticPages.css';
import './LegalPages.css';

const Terms = () => {
  const { isDark, toggleTheme } = useTheme();

  useEffect(() => {
    window.scrollTo(0, 0);
    document.title = 'Conditions Générales d\'Utilisation - BudgetPro';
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
            <div className="legal-icon">
              <i className="fas fa-file-contract"></i>
            </div>
            <h1>Conditions Générales d'Utilisation</h1>
            <p className="legal-subtitle">
              Veuillez lire attentivement ces conditions avant d'utiliser BudgetPro
            </p>
            <div className="legal-meta">
              <span><i className="fas fa-calendar-alt"></i> Dernière mise à jour : {lastUpdated}</span>
              <span><i className="fas fa-clock"></i> Temps de lecture : 15 min</span>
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
              <li><a href="#objet">Objet et acceptation</a></li>
              <li><a href="#definitions">Définitions</a></li>
              <li><a href="#inscription">Inscription et compte</a></li>
              <li><a href="#services">Description des services</a></li>
              <li><a href="#tarifs">Tarifs et paiement</a></li>
              <li><a href="#utilisation">Conditions d'utilisation</a></li>
              <li><a href="#propriete">Propriété intellectuelle</a></li>
              <li><a href="#donnees">Protection des données</a></li>
              <li><a href="#responsabilite">Responsabilité</a></li>
              <li><a href="#resiliation">Résiliation</a></li>
              <li><a href="#modifications">Modifications des CGU</a></li>
              <li><a href="#contact">Contact</a></li>
            </ol>
          </div>
        </div>
      </section>

      {/* Content */}
      <section className="legal-content">
        <div className="container">
          <div className="legal-article">
            
            <article id="objet" className="legal-section">
              <h2><span className="section-number">1.</span> Objet et acceptation</h2>
              <p>
                Les présentes Conditions Générales d'Utilisation (ci-après « CGU ») ont pour objet de définir 
                les conditions d'accès et d'utilisation de l'application BudgetPro (ci-après « le Service » ou 
                « l'Application »), éditée par la société BudgetPro SAS.
              </p>
              <p>
                En créant un compte ou en utilisant le Service, vous acceptez sans réserve les présentes CGU. 
                Si vous n'acceptez pas ces conditions, veuillez ne pas utiliser l'Application.
              </p>
              <div className="legal-highlight">
                <i className="fas fa-info-circle"></i>
                <p>
                  L'utilisation du Service implique l'acceptation pleine et entière des présentes CGU. 
                  Nous vous invitons à les lire attentivement et à les conserver.
                </p>
              </div>
            </article>

            <article id="definitions" className="legal-section">
              <h2><span className="section-number">2.</span> Définitions</h2>
              <p>Dans les présentes CGU, les termes suivants ont la signification indiquée :</p>
              <ul className="legal-list">
                <li>
                  <strong>« Utilisateur »</strong> : toute personne physique ou morale qui accède au Service 
                  et/ou utilise l'Application.
                </li>
                <li>
                  <strong>« Compte »</strong> : espace personnel de l'Utilisateur créé lors de son inscription 
                  au Service.
                </li>
                <li>
                  <strong>« Données »</strong> : l'ensemble des informations saisies par l'Utilisateur dans 
                  le cadre de l'utilisation du Service.
                </li>
                <li>
                  <strong>« Service »</strong> : l'ensemble des fonctionnalités proposées par l'Application 
                  BudgetPro.
                </li>
                <li>
                  <strong>« Abonnement »</strong> : formule payante donnant accès à des fonctionnalités 
                  supplémentaires du Service.
                </li>
              </ul>
            </article>

            <article id="inscription" className="legal-section">
              <h2><span className="section-number">3.</span> Inscription et compte</h2>
              
              <h3>3.1 Création de compte</h3>
              <p>
                Pour utiliser le Service, l'Utilisateur doit créer un compte en fournissant une adresse 
                email valide et un mot de passe sécurisé. L'inscription est gratuite.
              </p>
              
              <h3>3.2 Conditions d'éligibilité</h3>
              <p>L'Utilisateur déclare :</p>
              <ul className="legal-list">
                <li>Être âgé d'au moins 16 ans (ou avoir l'autorisation parentale)</li>
                <li>Disposer de la capacité juridique pour s'engager</li>
                <li>Ne pas avoir été précédemment exclu du Service</li>
                <li>Fournir des informations exactes et complètes</li>
              </ul>
              
              <h3>3.3 Sécurité du compte</h3>
              <p>
                L'Utilisateur est responsable de la confidentialité de ses identifiants de connexion. 
                Toute utilisation du compte est réputée faite par l'Utilisateur lui-même. En cas de 
                suspicion d'utilisation frauduleuse, l'Utilisateur doit immédiatement en informer BudgetPro.
              </p>
            </article>

            <article id="services" className="legal-section">
              <h2><span className="section-number">4.</span> Description des services</h2>
              <p>BudgetPro propose les fonctionnalités suivantes :</p>
              
              <div className="service-tier">
                <h4><i className="fas fa-gift"></i> Plan Gratuit</h4>
                <ul className="legal-list">
                  <li>Suivi illimité des dépenses et revenus</li>
                  <li>Création d'un budget mensuel</li>
                  <li>Catégorisation des transactions</li>
                  <li>Statistiques mensuelles de base</li>
                  <li>1 compte bancaire</li>
                </ul>
              </div>
              
              <div className="service-tier">
                <h4><i className="fas fa-star"></i> Plan Plus (4,99€/mois)</h4>
                <ul className="legal-list">
                  <li>Toutes les fonctionnalités du plan Gratuit</li>
                  <li>Jusqu'à 3 comptes bancaires</li>
                  <li>Objectifs d'épargne</li>
                  <li>Catégories personnalisées</li>
                  <li>Export CSV</li>
                  <li>Support prioritaire</li>
                </ul>
              </div>
              
              <div className="service-tier">
                <h4><i className="fas fa-crown"></i> Plan Pro (9,99€/mois)</h4>
                <ul className="legal-list">
                  <li>Toutes les fonctionnalités du plan Plus</li>
                  <li>Comptes illimités</li>
                  <li>Statistiques avancées</li>
                  <li>Export PDF automatique</li>
                  <li>Import bancaire automatique</li>
                  <li>Accès API</li>
                  <li>Support dédié 24/7</li>
                </ul>
              </div>
            </article>

            <article id="tarifs" className="legal-section">
              <h2><span className="section-number">5.</span> Tarifs et paiement</h2>
              
              <h3>5.1 Tarification</h3>
              <p>
                Les tarifs des abonnements sont indiqués en euros TTC. BudgetPro se réserve le droit de 
                modifier ses tarifs à tout moment. Toute modification sera notifiée aux Utilisateurs 
                abonnés au moins 30 jours avant son entrée en vigueur.
              </p>
              
              <h3>5.2 Paiement</h3>
              <p>
                Le paiement s'effectue par carte bancaire via notre prestataire sécurisé Stripe. 
                L'abonnement est prélevé automatiquement chaque mois à la date anniversaire de 
                souscription.
              </p>
              
              <h3>5.3 Droit de rétractation</h3>
              <p>
                Conformément à l'article L221-28 du Code de la consommation, le droit de rétractation 
                ne peut être exercé pour les services pleinement exécutés avant la fin du délai de 
                rétractation et dont l'exécution a commencé après accord préalable et exprès de 
                l'Utilisateur.
              </p>
              
              <h3>5.4 Remboursement</h3>
              <p>
                En cas de problème technique majeur empêchant l'utilisation du Service pendant plus 
                de 72 heures consécutives, un avoir correspondant à la période d'indisponibilité 
                sera appliqué.
              </p>
            </article>

            <article id="utilisation" className="legal-section">
              <h2><span className="section-number">6.</span> Conditions d'utilisation</h2>
              
              <h3>6.1 Usage autorisé</h3>
              <p>L'Utilisateur s'engage à utiliser le Service :</p>
              <ul className="legal-list">
                <li>De manière conforme aux présentes CGU</li>
                <li>Dans le respect des lois et réglementations applicables</li>
                <li>Pour un usage personnel et non commercial (sauf accord préalable)</li>
              </ul>
              
              <h3>6.2 Usages interdits</h3>
              <p>Il est notamment interdit de :</p>
              <ul className="legal-list danger">
                <li>Utiliser le Service à des fins illégales ou frauduleuses</li>
                <li>Tenter d'accéder aux systèmes informatiques de BudgetPro</li>
                <li>Reproduire, copier ou revendre le Service</li>
                <li>Perturber le fonctionnement du Service</li>
                <li>Créer plusieurs comptes pour contourner les limitations</li>
                <li>Partager son compte avec des tiers</li>
              </ul>
              
              <div className="legal-warning">
                <i className="fas fa-exclamation-triangle"></i>
                <p>
                  Tout manquement à ces règles pourra entraîner la suspension ou la suppression 
                  immédiate du compte, sans préavis ni remboursement.
                </p>
              </div>
            </article>

            <article id="propriete" className="legal-section">
              <h2><span className="section-number">7.</span> Propriété intellectuelle</h2>
              <p>
                L'Application BudgetPro, son code source, son design, ses textes, images et tous les 
                éléments qui la composent sont la propriété exclusive de BudgetPro SAS et sont protégés 
                par les lois relatives à la propriété intellectuelle.
              </p>
              <p>
                L'Utilisateur bénéficie d'un droit d'utilisation personnel, non exclusif et non 
                transférable du Service, dans le cadre des présentes CGU.
              </p>
              <p>
                Toute reproduction, représentation, modification ou distribution non autorisée de 
                l'Application constitue une contrefaçon sanctionnée par le Code de la propriété 
                intellectuelle.
              </p>
            </article>

            <article id="donnees" className="legal-section">
              <h2><span className="section-number">8.</span> Protection des données personnelles</h2>
              <p>
                BudgetPro s'engage à protéger les données personnelles de ses Utilisateurs conformément 
                au Règlement Général sur la Protection des Données (RGPD) et à la loi Informatique et 
                Libertés.
              </p>
              <p>
                Pour plus d'informations sur le traitement de vos données personnelles, veuillez 
                consulter notre <Link to="/privacy">Politique de Confidentialité</Link>.
              </p>
              <div className="legal-highlight">
                <i className="fas fa-shield-alt"></i>
                <p>
                  Vos données financières sont chiffrées et stockées de manière sécurisée sur des 
                  serveurs situés en Union Européenne.
                </p>
              </div>
            </article>

            <article id="responsabilite" className="legal-section">
              <h2><span className="section-number">9.</span> Responsabilité</h2>
              
              <h3>9.1 Responsabilité de BudgetPro</h3>
              <p>BudgetPro s'engage à :</p>
              <ul className="legal-list">
                <li>Mettre en œuvre les moyens nécessaires pour assurer la disponibilité du Service</li>
                <li>Assurer la sécurité et la confidentialité des données</li>
                <li>Corriger les dysfonctionnements signalés dans les meilleurs délais</li>
              </ul>
              
              <p>BudgetPro ne saurait être tenue responsable :</p>
              <ul className="legal-list">
                <li>Des décisions financières prises sur la base des informations du Service</li>
                <li>Des interruptions temporaires pour maintenance</li>
                <li>Des dommages indirects ou imprévisibles</li>
                <li>De l'utilisation frauduleuse du compte par un tiers</li>
              </ul>
              
              <h3>9.2 Responsabilité de l'Utilisateur</h3>
              <p>
                L'Utilisateur est seul responsable de l'exactitude des données qu'il saisit et des 
                décisions qu'il prend sur la base des informations fournies par le Service.
              </p>
            </article>

            <article id="resiliation" className="legal-section">
              <h2><span className="section-number">10.</span> Résiliation</h2>
              
              <h3>10.1 Résiliation par l'Utilisateur</h3>
              <p>
                L'Utilisateur peut résilier son abonnement à tout moment depuis les paramètres de son 
                compte. L'abonnement reste actif jusqu'à la fin de la période en cours. Le plan gratuit 
                peut être supprimé à tout moment.
              </p>
              
              <h3>10.2 Résiliation par BudgetPro</h3>
              <p>
                BudgetPro se réserve le droit de suspendre ou résilier un compte en cas de violation 
                des présentes CGU, sans préavis ni indemnité.
              </p>
              
              <h3>10.3 Conséquences de la résiliation</h3>
              <p>
                En cas de résiliation, l'Utilisateur peut exporter ses données pendant 30 jours. 
                Passé ce délai, les données seront supprimées de nos serveurs.
              </p>
            </article>

            <article id="modifications" className="legal-section">
              <h2><span className="section-number">11.</span> Modifications des CGU</h2>
              <p>
                BudgetPro se réserve le droit de modifier les présentes CGU à tout moment. Les 
                Utilisateurs seront informés de toute modification substantielle par email et/ou 
                par notification dans l'Application.
              </p>
              <p>
                La poursuite de l'utilisation du Service après notification des modifications vaut 
                acceptation des nouvelles CGU.
              </p>
            </article>

            <article id="contact" className="legal-section">
              <h2><span className="section-number">12.</span> Droit applicable et contact</h2>
              
              <h3>12.1 Droit applicable</h3>
              <p>
                Les présentes CGU sont soumises au droit français. En cas de litige, les tribunaux 
                français seront seuls compétents.
              </p>
              
              <h3>12.2 Médiation</h3>
              <p>
                Conformément aux dispositions du Code de la consommation concernant le règlement 
                amiable des litiges, l'Utilisateur peut recourir au service de médiation proposé 
                par BudgetPro ou à tout autre médiateur de son choix.
              </p>
              
              <h3>12.3 Contact</h3>
              <div className="contact-info">
                <p><strong>BudgetPro SAS</strong></p>
                <p>Paris, France</p>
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
            <Link to="/privacy" className="related-card">
              <i className="fas fa-user-shield"></i>
              <span>Politique de Confidentialité</span>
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

export default Terms;
