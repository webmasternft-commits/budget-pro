import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import SEOHead from '../components/SEOHead';
import './NotFound.css';

const NotFound = () => {
  const { t, i18n } = useTranslation();
  const { isDark } = useTheme();
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  return (
    <div className={`not-found-page ${isDark ? 'dark' : ''}`}>
      <SEOHead
        title={i18n.language === 'en' ? 'Page not found - BudgetPro' : 'Page introuvable - BudgetPro'}
        description={i18n.language === 'en'
          ? 'The page you are looking for does not exist.'
          : "La page que vous recherchez n'existe pas."}
        path={location.pathname}
        canonicalPath="/"
        noindex
      />
      <div className="not-found-container">
        {/* Animated background elements */}
        <div className="floating-elements">
          <div className="float-element coin">
            <i className="fas fa-coins"></i>
          </div>
          <div className="float-element wallet">
            <i className="fas fa-wallet"></i>
          </div>
          <div className="float-element chart">
            <i className="fas fa-chart-pie"></i>
          </div>
          <div className="float-element piggy">
            <i className="fas fa-piggy-bank"></i>
          </div>
          <div className="float-element calculator">
            <i className="fas fa-calculator"></i>
          </div>
          <div className="float-element receipt">
            <i className="fas fa-receipt"></i>
          </div>
        </div>

        {/* Main content */}
        <div className="not-found-content">
          <div className="error-code">
            <span className="digit">4</span>
            <span className="digit zero">
              <i className="fas fa-euro-sign"></i>
            </span>
            <span className="digit">4</span>
          </div>

          <h1 className="not-found-title">{t('notFound.title')}</h1>
          
          <p className="not-found-description">
            {i18n.language === 'en' 
              ? "Looks like this page has disappeared from our budget..."
              : "On dirait que cette page a disparu de notre budget..."}
            <br />
            {i18n.language === 'en' 
              ? "Don't worry, your money is safe!"
              : "Pas de panique, votre argent est en sécurité !"}
          </p>

          <div className="not-found-actions">
            <Link to="/" className="btn-home">
              <i className="fas fa-home"></i>
              {t('notFound.goHome')}
            </Link>
            {isAuthenticated ? (
              <Link to="/dashboard" className="btn-dashboard">
                <i className="fas fa-chart-line"></i>
                {i18n.language === 'en' ? 'My Dashboard' : 'Mon Dashboard'}
              </Link>
            ) : (
              <Link to="/login" className="btn-dashboard">
                <i className="fas fa-sign-in-alt"></i>
                {t('common.login')}
              </Link>
            )}
          </div>

          <div className="not-found-search">
            <p className="search-label">{i18n.language === 'en' ? 'Or explore our pages:' : 'Ou explorez nos pages :'}</p>
            <div className="quick-links">
              <Link to="/blog" className="quick-link">
                <i className="fas fa-newspaper"></i>
                {t('common.blog')}
              </Link>
              <Link to="/about" className="quick-link">
                <i className="fas fa-info-circle"></i>
                {t('common.about')}
              </Link>
              <Link to="/contact" className="quick-link">
                <i className="fas fa-envelope"></i>
                {t('common.contact')}
              </Link>
              <Link to="/support" className="quick-link">
                <i className="fas fa-question-circle"></i>
                {t('common.support')}
              </Link>
            </div>
          </div>

          <button className="btn-go-back" onClick={() => navigate(-1)}>
            <i className="fas fa-arrow-left"></i>
            {t('notFound.goBack')}
          </button>
        </div>

        {/* Decorative bottom wave */}
        <div className="wave-container">
          <svg viewBox="0 0 1440 120" preserveAspectRatio="none">
            <path d="M0,64 C288,120 720,0 1440,64 L1440,120 L0,120 Z" fill="url(#waveGradient)"></path>
            <defs>
              <linearGradient id="waveGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#667eea" />
                <stop offset="100%" stopColor="#764ba2" />
              </linearGradient>
            </defs>
          </svg>
        </div>
      </div>
    </div>
  );
};

export default NotFound;
