import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useTheme } from '../context/ThemeContext';
import LanguageSelector from './LanguageSelector';

const BRAND_LOGO = '/mascots/tiger/logo/logobudgetpro.png';

const StaticHeader = () => {
  const { i18n } = useTranslation();
  const isEn = i18n.language === 'en';
  const { isDark, toggleTheme } = useTheme();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();

  const isActive = (path) => {
    if (path.startsWith('/#')) return false;
    return location.pathname === path;
  };

  const closeMobileMenu = () => setMobileMenuOpen(false);

  return (
    <>
      <header className="static-header">
        <div className="container">
          <div className="header-content">
            <Link to="/" className="logo" aria-label="Accueil BudgetPro">
              <img src={BRAND_LOGO} alt="Logo BudgetPro" className="brand-logo" />
            </Link>
            <nav className="nav-menu">
              <Link to="/#features">{isEn ? 'Features' : 'Fonctionnalites'}</Link>
              <Link to="/pricing" className={isActive('/pricing') ? 'active' : ''}>{isEn ? 'Pricing' : 'Tarifs'}</Link>
              <Link to="/demo" className={isActive('/demo') ? 'active' : ''}>{isEn ? 'Demo' : 'Démo'}</Link>
              <Link to="/about" className={isActive('/about') ? 'active' : ''}>{isEn ? 'About' : 'A propos'}</Link>
              <Link to="/contact" className={isActive('/contact') ? 'active' : ''}>{isEn ? 'Contact' : 'Contact'}</Link>
            </nav>
            <div className="header-actions">
              <LanguageSelector variant="minimal" />
              <button className="btn-icon-landing" onClick={toggleTheme} aria-label="Toggle theme">
                <i className={`fas fa-${isDark ? 'sun' : 'moon'}`}></i>
              </button>
              <button 
                className="mobile-menu-toggle" 
                onClick={() => setMobileMenuOpen(true)}
                aria-label="Ouvrir le menu"
              >
                <i className="fas fa-bars"></i>
              </button>
              <Link to="/login" className="btn-secondary">{isEn ? 'Login' : 'Connexion'}</Link>
              <Link to="/register" className="btn-primary">{isEn ? 'Free trial' : 'Essai Gratuit'}</Link>
            </div>
          </div>
        </div>
      </header>

      {/* Mobile Navigation */}
      <div className={`static-mobile-nav ${mobileMenuOpen ? 'open' : ''}`} onClick={closeMobileMenu}>
        <div className="static-mobile-nav-content" onClick={e => e.stopPropagation()}>
          <div className="static-mobile-nav-header">
            <Link to="/" className="logo" onClick={closeMobileMenu} aria-label="Accueil BudgetPro">
              <img src={BRAND_LOGO} alt="Logo BudgetPro" className="brand-logo" />
            </Link>
            <button className="static-mobile-nav-close" onClick={closeMobileMenu} aria-label="Fermer le menu">
              <i className="fas fa-times"></i>
            </button>
          </div>
          <nav className="static-mobile-nav-links">
            <Link to="/#features" onClick={closeMobileMenu}>{isEn ? 'Features' : 'Fonctionnalites'}</Link>
            <Link to="/pricing" className={isActive('/pricing') ? 'active' : ''} onClick={closeMobileMenu}>{isEn ? 'Pricing' : 'Tarifs'}</Link>
            <Link to="/demo" className={isActive('/demo') ? 'active' : ''} onClick={closeMobileMenu}>{isEn ? 'Demo' : 'Démo'}</Link>
            <Link to="/about" className={isActive('/about') ? 'active' : ''} onClick={closeMobileMenu}>{isEn ? 'About' : 'A propos'}</Link>
            <Link to="/contact" className={isActive('/contact') ? 'active' : ''} onClick={closeMobileMenu}>{isEn ? 'Contact' : 'Contact'}</Link>
            <Link to="/blog" className={isActive('/blog') ? 'active' : ''} onClick={closeMobileMenu}>Blog</Link>
            <Link to="/support" className={isActive('/support') ? 'active' : ''} onClick={closeMobileMenu}>{isEn ? 'Support' : 'Support'}</Link>
          </nav>
          <div className="static-mobile-nav-actions">
            <Link to="/login" className="btn-secondary" onClick={closeMobileMenu}>
              <i className="fas fa-sign-in-alt"></i> {isEn ? 'Login' : 'Connexion'}
            </Link>
            <Link to="/register" className="btn-primary" onClick={closeMobileMenu}>
              <i className="fas fa-rocket"></i> {isEn ? 'Free trial' : 'Essai Gratuit'}
            </Link>
          </div>
        </div>
      </div>
    </>
  );
};

export default StaticHeader;
