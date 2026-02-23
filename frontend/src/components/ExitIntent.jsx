import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import './ExitIntent.css';

const ExitIntent = () => {
  const [visible, setVisible] = useState(false);
  const navigate = useNavigate();

  const handleMouseLeave = useCallback((e) => {
    // Détecter quand la souris sort par le haut (intention de fermer)
    if (e.clientY <= 0) {
      // Ne pas afficher si déjà vu récemment
      const lastShown = localStorage.getItem('exit-intent-shown');
      if (lastShown) {
        const diff = Date.now() - parseInt(lastShown, 10);
        if (diff < 24 * 60 * 60 * 1000) return; // 24h cooldown
      }

      // Ne pas afficher si l'utilisateur est connecté
      const token = localStorage.getItem('token');
      if (token) return;

      // Ne pas afficher sur les pages auth
      if (window.location.pathname.includes('/login') ||
          window.location.pathname.includes('/register') ||
          window.location.pathname.includes('/dashboard')) return;

      setVisible(true);
      localStorage.setItem('exit-intent-shown', Date.now().toString());
    }
  }, []);

  useEffect(() => {
    // Exit-intent uniquement sur desktop
    const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
    if (isMobile) return;

    // Attendre 5 secondes avant d'activer
    const timer = setTimeout(() => {
      document.addEventListener('mouseleave', handleMouseLeave);
    }, 5000);

    return () => {
      clearTimeout(timer);
      document.removeEventListener('mouseleave', handleMouseLeave);
    };
  }, [handleMouseLeave]);

  const handleClose = () => {
    setVisible(false);
  };

  const handleCTA = () => {
    setVisible(false);
    navigate('/register');
  };

  if (!visible) return null;

  return (
    <div className="exit-intent-overlay" onClick={handleClose}>
      <div className="exit-intent-modal" onClick={(e) => e.stopPropagation()}>
        <button className="exit-intent-close" onClick={handleClose}>
          <i className="fas fa-times"></i>
        </button>

        <div className="exit-intent-content">
          <div className="exit-intent-icon">
            <i className="fas fa-gift"></i>
          </div>
          <h2>Attendez ! Un cadeau pour vous</h2>
          <p className="exit-intent-subtitle">
            Avant de partir, profitez de notre offre exclusive
          </p>

          <div className="exit-intent-offer">
            <div className="exit-intent-badge">ESSAI GRATUIT</div>
            <h3>14 jours gratuits</h3>
            <p>Accès complet à toutes les fonctionnalités Pro</p>
          </div>

          <ul className="exit-intent-features">
            <li><i className="fas fa-check"></i> Budgets illimités</li>
            <li><i className="fas fa-check"></i> Graphiques et statistiques avancés</li>
            <li><i className="fas fa-check"></i> Export PDF et Excel</li>
            <li><i className="fas fa-check"></i> Aucune carte bancaire requise</li>
          </ul>

          <button className="exit-intent-cta" onClick={handleCTA}>
            <i className="fas fa-rocket"></i>
            Commencer mon essai gratuit
          </button>

          <button className="exit-intent-dismiss" onClick={handleClose}>
            Non merci, je n'aime pas les cadeaux
          </button>
        </div>
      </div>
    </div>
  );
};

export default ExitIntent;
