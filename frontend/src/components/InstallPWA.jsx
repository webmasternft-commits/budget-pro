import { useState, useEffect } from 'react';
import './InstallPWA.css';

const InstallPWA = () => {
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [showBanner, setShowBanner] = useState(false);

  useEffect(() => {
    let bannerTimer = null;

    const handler = (e) => {
      e.preventDefault();
      setDeferredPrompt(e);

      // Ne pas montrer si déjà installé ou si l'utilisateur a refusé récemment
      const dismissed = localStorage.getItem('pwa-install-dismissed');
      if (dismissed) {
        const dismissedTime = parseInt(dismissed, 10);
        // Ne pas re-montrer pendant 7 jours
        if (Date.now() - dismissedTime < 7 * 24 * 60 * 60 * 1000) return;
      }

      // Afficher après 30 secondes de navigation
      bannerTimer = setTimeout(() => setShowBanner(true), 30000);
    };

    window.addEventListener('beforeinstallprompt', handler);

    return () => {
      window.removeEventListener('beforeinstallprompt', handler);
      if (bannerTimer) clearTimeout(bannerTimer);
    };
  }, []);

  const handleInstall = async () => {
    if (!deferredPrompt) return;
    
    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    
    if (outcome === 'accepted') {
      setShowBanner(false);
    }
    setDeferredPrompt(null);
  };

  const handleDismiss = () => {
    setShowBanner(false);
    localStorage.setItem('pwa-install-dismissed', Date.now().toString());
  };

  if (!showBanner) return null;

  return (
    <div className="install-pwa-banner">
      <div className="install-pwa-content">
        <div className="install-pwa-icon">
          <i className="fas fa-mobile-alt"></i>
        </div>
        <div className="install-pwa-text">
          <strong>Installer BudgetPro</strong>
          <span>Accédez rapidement depuis votre écran d'accueil</span>
        </div>
      </div>
      <div className="install-pwa-actions">
        <button className="install-pwa-btn install-pwa-btn--install" onClick={handleInstall}>
          Installer
        </button>
        <button className="install-pwa-btn install-pwa-btn--dismiss" onClick={handleDismiss}>
          <i className="fas fa-times"></i>
        </button>
      </div>
    </div>
  );
};

export default InstallPWA;
