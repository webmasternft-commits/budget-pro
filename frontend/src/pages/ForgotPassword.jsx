import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useTheme } from '../context/ThemeContext';
import { Button, Input, Card } from '../components/ui';
import api from '../services/api';
import SEOHead from '../components/SEOHead';
import './Auth.css';
import './Auth-aurora.css';

const ForgotPassword = () => {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const { isDark, toggleTheme } = useTheme();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await api.post('/auth/forgot-password', { email });
      setSuccess(true);
    } catch (err) {
      setError(err.response?.data?.message || 'Une erreur est survenue. Veuillez réessayer.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <SEOHead
        title="Mot de passe oublie - BudgetPro"
        description="Recevez un lien securise pour reinitialiser votre mot de passe BudgetPro."
        path="/forgot-password"
        image="https://budgetpro.fr/og/landing.png"
        noindex
      />
      {/* Background Elements */}
      <div className="auth-bg-elements">
        <div className="bg-circle bg-circle-1"></div>
        <div className="bg-circle bg-circle-2"></div>
        <div className="bg-circle bg-circle-3"></div>
      </div>

      {/* Theme Toggle */}
      <button className="auth-theme-toggle" onClick={toggleTheme}>
        <i className={`fas fa-${isDark ? 'sun' : 'moon'}`}></i>
      </button>

      <div className="auth-container">
        {/* Left Side - Branding */}
        <div className="auth-branding">
          <div className="auth-branding-content">
            <div className="auth-logo">
              <i className="fas fa-chart-line"></i>
              <span>BudgetPro</span>
            </div>
            <h1>Mot de passe oublié ?</h1>
            <p>Pas de panique ! Entrez votre email et nous vous enverrons un lien pour réinitialiser votre mot de passe.</p>
            
            <div className="auth-features-list">
              <div className="auth-feature">
                <div className="auth-feature-icon">
                  <i className="fas fa-envelope"></i>
                </div>
                <div className="auth-feature-text">
                  <h3>Email sécurisé</h3>
                  <p>Lien de réinitialisation unique</p>
                </div>
              </div>
              <div className="auth-feature">
                <div className="auth-feature-icon">
                  <i className="fas fa-clock"></i>
                </div>
                <div className="auth-feature-text">
                  <h3>Expiration 24h</h3>
                  <p>Pour votre sécurité</p>
                </div>
              </div>
              <div className="auth-feature">
                <div className="auth-feature-icon">
                  <i className="fas fa-shield-alt"></i>
                </div>
                <div className="auth-feature-text">
                  <h3>100% Sécurisé</h3>
                  <p>Données protégées</p>
                </div>
              </div>
            </div>
          </div>
          
          <div className="auth-branding-footer">
            <p>Besoin d'aide ? <a href="mailto:support@budgetpro.fr">Contactez le support</a></p>
          </div>
        </div>

        {/* Right Side - Form */}
        <div className="auth-form-container">
          <Card variant="glass" padding="large" className="auth-card">
            {!success ? (
              <>
                <div className="auth-card-header">
                  <div className="auth-card-icon">
                    <i className="fas fa-key"></i>
                  </div>
                  <h2>Réinitialiser le mot de passe</h2>
                  <p>Entrez l'email associé à votre compte</p>
                </div>

                <form onSubmit={handleSubmit} className="auth-form">
                  {error && (
                    <div className="auth-alert auth-alert-error">
                      <i className="fas fa-exclamation-circle"></i>
                      <span>{error}</span>
                    </div>
                  )}

                  <Input
                    label="Adresse email"
                    type="email"
                    icon="fa-envelope"
                    placeholder="votre@email.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    disabled={loading}
                  />

                  <Button
                    type="submit"
                    variant="primary"
                    size="large"
                    fullWidth
                    loading={loading}
                    icon="fa-paper-plane"
                  >
                    Envoyer le lien
                  </Button>

                  <p className="auth-switch">
                    <Link to="/login">
                      <i className="fas fa-arrow-left"></i>
                      Retour à la connexion
                    </Link>
                  </p>
                </form>
              </>
            ) : (
              <div className="auth-success">
                <div className="auth-success-icon">
                  <i className="fas fa-check-circle"></i>
                </div>
                <h2>Email envoyé !</h2>
                <p>
                  Si un compte existe avec l'adresse <strong>{email}</strong>, 
                  vous recevrez un email avec les instructions pour réinitialiser votre mot de passe.
                </p>
                <div className="auth-success-tips">
                  <h4>Conseils :</h4>
                  <ul>
                    <li><i className="fas fa-check"></i> Vérifiez votre dossier spam</li>
                    <li><i className="fas fa-check"></i> Le lien expire dans 24 heures</li>
                    <li><i className="fas fa-check"></i> Un seul lien actif à la fois</li>
                  </ul>
                </div>
                <div className="auth-success-actions">
                  <Button
                    variant="secondary"
                    size="large"
                    onClick={() => {
                      setSuccess(false);
                      setEmail('');
                    }}
                    icon="fa-redo"
                  >
                    Renvoyer l'email
                  </Button>
                  <Link to="/login">
                    <Button
                      variant="primary"
                      size="large"
                      icon="fa-sign-in-alt"
                    >
                      Retour à la connexion
                    </Button>
                  </Link>
                </div>
              </div>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
};

export default ForgotPassword;
