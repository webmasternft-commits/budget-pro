import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import './CookieConsent.css';

const CookieConsent = () => {
  const [isVisible, setIsVisible] = useState(false);
  const [showPreferences, setShowPreferences] = useState(false);
  const [preferences, setPreferences] = useState({
    necessary: true, // Toujours activé
    analytics: false,
    marketing: false,
  });

  useEffect(() => {
    // Vérifier si l'utilisateur a déjà fait un choix
    const consent = localStorage.getItem('cookieConsent');
    if (!consent) {
      // Afficher la bannière après un court délai
      const timer = setTimeout(() => setIsVisible(true), 1000);
      return () => clearTimeout(timer);
    } else {
      // Charger les préférences sauvegardées
      try {
        const savedPreferences = JSON.parse(consent);
        setPreferences(savedPreferences);
      } catch (e) {
        // Si le parsing échoue, on garde les valeurs par défaut
      }
    }
  }, []);

  const handleAcceptAll = () => {
    const allAccepted = {
      necessary: true,
      analytics: true,
      marketing: true,
      timestamp: new Date().toISOString(),
    };
    localStorage.setItem('cookieConsent', JSON.stringify(allAccepted));
    setPreferences(allAccepted);
    setIsVisible(false);
  };

  const handleRejectAll = () => {
    const allRejected = {
      necessary: true, // Nécessaires toujours actifs
      analytics: false,
      marketing: false,
      timestamp: new Date().toISOString(),
    };
    localStorage.setItem('cookieConsent', JSON.stringify(allRejected));
    setPreferences(allRejected);
    setIsVisible(false);
  };

  const handleSavePreferences = () => {
    const savedPreferences = {
      ...preferences,
      timestamp: new Date().toISOString(),
    };
    localStorage.setItem('cookieConsent', JSON.stringify(savedPreferences));
    setIsVisible(false);
    setShowPreferences(false);
  };

  const togglePreference = (key) => {
    if (key === 'necessary') return; // Ne peut pas être désactivé
    setPreferences(prev => ({
      ...prev,
      [key]: !prev[key]
    }));
  };

  if (!isVisible) return null;

  return (
    <div className="cookie-consent-overlay">
      <div className="cookie-consent-banner">
        {!showPreferences ? (
          <>
            <div className="cookie-consent-content">
              <div className="cookie-icon">
                <i className="fas fa-cookie-bite"></i>
              </div>
              <div className="cookie-text">
                <h3>Nous respectons votre vie privée</h3>
                <p>
                  Nous utilisons des cookies pour améliorer votre expérience, analyser le trafic et personnaliser le contenu. 
                  Vous pouvez choisir les cookies que vous acceptez.
                </p>
                <Link to="/cookies" className="cookie-link">
                  En savoir plus sur notre politique de cookies
                </Link>
              </div>
            </div>
            <div className="cookie-consent-actions">
              <button 
                className="btn-cookie btn-preferences"
                onClick={() => setShowPreferences(true)}
              >
                <i className="fas fa-cog"></i>
                Personnaliser
              </button>
              <button 
                className="btn-cookie btn-reject"
                onClick={handleRejectAll}
              >
                Refuser tout
              </button>
              <button 
                className="btn-cookie btn-accept"
                onClick={handleAcceptAll}
              >
                <i className="fas fa-check"></i>
                Tout accepter
              </button>
            </div>
          </>
        ) : (
          <>
            <div className="cookie-preferences">
              <h3>
                <i className="fas fa-sliders-h"></i>
                Gérer vos préférences
              </h3>
              
              <div className="cookie-category">
                <div className="cookie-category-header">
                  <div className="cookie-category-info">
                    <h4>
                      <i className="fas fa-lock"></i>
                      Cookies nécessaires
                    </h4>
                    <p>Indispensables au fonctionnement du site (authentification, sécurité, mémorisation des préférences).</p>
                  </div>
                  <div className="cookie-toggle always-on">
                    <span>Toujours actif</span>
                  </div>
                </div>
              </div>

              <div className="cookie-category">
                <div className="cookie-category-header">
                  <div className="cookie-category-info">
                    <h4>
                      <i className="fas fa-chart-bar"></i>
                      Cookies analytiques
                    </h4>
                    <p>Nous aident à comprendre comment vous utilisez le site pour l'améliorer.</p>
                  </div>
                  <button 
                    className={`cookie-toggle-btn ${preferences.analytics ? 'active' : ''}`}
                    onClick={() => togglePreference('analytics')}
                    aria-label="Activer/désactiver les cookies analytiques"
                  >
                    <span className="toggle-slider"></span>
                  </button>
                </div>
              </div>

              <div className="cookie-category">
                <div className="cookie-category-header">
                  <div className="cookie-category-info">
                    <h4>
                      <i className="fas fa-bullhorn"></i>
                      Cookies marketing
                    </h4>
                    <p>Permettent d'afficher des publicités pertinentes et de mesurer leur efficacité.</p>
                  </div>
                  <button 
                    className={`cookie-toggle-btn ${preferences.marketing ? 'active' : ''}`}
                    onClick={() => togglePreference('marketing')}
                    aria-label="Activer/désactiver les cookies marketing"
                  >
                    <span className="toggle-slider"></span>
                  </button>
                </div>
              </div>
            </div>

            <div className="cookie-consent-actions">
              <button 
                className="btn-cookie btn-back"
                onClick={() => setShowPreferences(false)}
              >
                <i className="fas fa-arrow-left"></i>
                Retour
              </button>
              <button 
                className="btn-cookie btn-save"
                onClick={handleSavePreferences}
              >
                <i className="fas fa-save"></i>
                Enregistrer mes choix
              </button>
            </div>
          </>
        )}

        <p className="cookie-rgpd-notice">
          <i className="fas fa-shield-alt"></i>
          Conformément au RGPD, vous pouvez modifier vos préférences à tout moment depuis les <Link to="/cookies">paramètres des cookies</Link>.
        </p>
      </div>
    </div>
  );
};

export default CookieConsent;
