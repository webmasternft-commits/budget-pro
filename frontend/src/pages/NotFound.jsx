import { Link } from 'react-router-dom';
import './NotFound.css';

const NotFound = () => {
  return (
    <div className="not-found-page">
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
            <Link to="/dashboard" className="btn-dashboard">
              <i className="fas fa-chart-line"></i>
              Mon Dashboard
            </Link>
          </div>

          <div className="not-found-tips">
            <p><i className="fas fa-lightbulb"></i> Suggestions :</p>
            <ul>
              <li>Vérifiez l'URL de la page</li>
              <li>La page a peut-être été déplacée</li>
              <li>Utilisez le menu de navigation</li>
            </ul>
          </div>
        </div>

        {/* Decorative bottom wave */}
        <div className="wave-container">
          <svg viewBox="0 0 1440 120" preserveAspectRatio="none">
            <path d="M0,64 C288,120 720,0 1440,64 L1440,120 L0,120 Z" fill="var(--primary)"></path>
          </svg>
        </div>
      </div>
    </div>
  );
};

export default NotFound;
