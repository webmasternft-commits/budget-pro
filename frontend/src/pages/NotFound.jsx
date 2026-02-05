import { Link, useNavigate } from 'react-router-dom';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import './NotFound.css';

const NotFound = () => {
  const { isDark } = useTheme();
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  return (
    <div className={`not-found-page ${isDark ? 'dark' : ''}`}>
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

          <h1 className="not-found-title">Oups ! Page introuvable</h1>
          
          <p className="not-found-description">
            On dirait que cette page a disparu de notre budget...
            <br />
            Pas de panique, votre argent est en sécurité !
          </p>

          <div className="not-found-actions">
            <Link to="/" className="btn-home">
              <i className="fas fa-home"></i>
              Retour à l'accueil
            </Link>
            {isAuthenticated ? (
              <Link to="/dashboard" className="btn-dashboard">
                <i className="fas fa-chart-line"></i>
                Mon Dashboard
              </Link>
            ) : (
              <Link to="/login" className="btn-dashboard">
                <i className="fas fa-sign-in-alt"></i>
                Se connecter
              </Link>
            )}
          </div>

          <div className="not-found-search">
            <p className="search-label">Ou explorez nos pages :</p>
            <div className="quick-links">
              <Link to="/blog" className="quick-link">
                <i className="fas fa-newspaper"></i>
                Blog
              </Link>
              <Link to="/about" className="quick-link">
                <i className="fas fa-info-circle"></i>
                À propos
              </Link>
              <Link to="/contact" className="quick-link">
                <i className="fas fa-envelope"></i>
                Contact
              </Link>
              <Link to="/support" className="quick-link">
                <i className="fas fa-question-circle"></i>
                Support
              </Link>
            </div>
          </div>

          <button className="btn-go-back" onClick={() => navigate(-1)}>
            <i className="fas fa-arrow-left"></i>
            Revenir en arrière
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
