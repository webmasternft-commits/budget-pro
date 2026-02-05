import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useTheme } from '../context/ThemeContext';

const StaticHeader = () => {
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
            <Link to="/" className="logo">
              <i className="fas fa-chart-line"></i>
              <span>BudgetPro</span>
            </Link>
            <nav className="nav-menu">
              <Link to="/#features">Fonctionnalités</Link>
              <Link to="/#pricing">Tarifs</Link>
              <Link to="/about" className={isActive('/about') ? 'active' : ''}>À propos</Link>
              <Link to="/contact" className={isActive('/contact') ? 'active' : ''}>Contact</Link>
            </nav>
            <div className="header-actions">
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
              <Link to="/login" className="btn-secondary">Connexion</Link>
              <Link to="/register" className="btn-primary">Essai Gratuit</Link>
            </div>
          </div>
        </div>
      </header>

      {/* Mobile Navigation */}
      <div className={`static-mobile-nav ${mobileMenuOpen ? 'open' : ''}`} onClick={closeMobileMenu}>
        <div className="static-mobile-nav-content" onClick={e => e.stopPropagation()}>
          <div className="static-mobile-nav-header">
            <Link to="/" className="logo" onClick={closeMobileMenu}>
              <i className="fas fa-chart-line"></i>
              <span>BudgetPro</span>
            </Link>
            <button className="static-mobile-nav-close" onClick={closeMobileMenu} aria-label="Fermer le menu">
              <i className="fas fa-times"></i>
            </button>
          </div>
          <nav className="static-mobile-nav-links">
            <Link to="/#features" onClick={closeMobileMenu}>Fonctionnalités</Link>
            <Link to="/#pricing" onClick={closeMobileMenu}>Tarifs</Link>
            <Link to="/about" className={isActive('/about') ? 'active' : ''} onClick={closeMobileMenu}>À propos</Link>
            <Link to="/contact" className={isActive('/contact') ? 'active' : ''} onClick={closeMobileMenu}>Contact</Link>
            <Link to="/blog" className={isActive('/blog') ? 'active' : ''} onClick={closeMobileMenu}>Blog</Link>
            <Link to="/support" className={isActive('/support') ? 'active' : ''} onClick={closeMobileMenu}>Support</Link>
          </nav>
          <div className="static-mobile-nav-actions">
            <Link to="/login" className="btn-secondary" onClick={closeMobileMenu}>
              <i className="fas fa-sign-in-alt"></i> Connexion
            </Link>
            <Link to="/register" className="btn-primary" onClick={closeMobileMenu}>
              <i className="fas fa-rocket"></i> Essai Gratuit
            </Link>
          </div>
        </div>
      </div>
    </>
  );
};

export default StaticHeader;
