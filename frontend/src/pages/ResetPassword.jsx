import { useState } from 'react';
import { Link, useSearchParams, useNavigate } from 'react-router-dom';
import { useTheme } from '../context/ThemeContext';
import { Button, Input, Card } from '../components/ui';
import { authService } from '../services/authService';
import SEOHead from '../components/SEOHead';
import './Auth.css';
import './Auth-aurora.css';

const ResetPassword = () => {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token');
  const navigate = useNavigate();
  const { isDark, toggleTheme } = useTheme();

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (password.length < 8) {
      setError('Le mot de passe doit contenir au moins 8 caractères.');
      return;
    }

    if (password !== confirmPassword) {
      setError('Les mots de passe ne correspondent pas.');
      return;
    }

    if (!/[a-zA-Z]/.test(password) || !/[0-9]/.test(password)) {
      setError('Le mot de passe doit contenir au moins une lettre et un chiffre.');
      return;
    }

    setLoading(true);

    try {
      await authService.resetPassword(token, password);
      setSuccess(true);
    } catch (err) {
      setError(err.response?.data?.message || 'Erreur lors de la réinitialisation. Le lien a peut-être expiré.');
    } finally {
      setLoading(false);
    }
  };

  if (!token) {
    return (
      <div className="auth-page">
        <SEOHead
          title="Lien de réinitialisation invalide - BudgetPro"
          description="Ce lien de réinitialisation est invalide ou incomplet. Demandez un nouveau lien."
          path="/reset-password"
          noindex
        />
        <div className="auth-bg-elements">
          <div className="bg-circle bg-circle-1"></div>
          <div className="bg-circle bg-circle-2"></div>
        </div>
        <div className="auth-container">
          <div className="auth-form-container" style={{ maxWidth: 480, margin: '0 auto' }}>
            <Card variant="glass" padding="large" className="auth-card">
              <div className="auth-success">
                <div className="auth-success-icon" style={{ color: '#ef4444' }}>
                  <i className="fas fa-exclamation-triangle"></i>
                </div>
                <h2>Lien invalide</h2>
                <p>Ce lien de réinitialisation est invalide ou incomplet.</p>
                <div className="auth-success-actions">
                  <Link to="/forgot-password">
                    <Button variant="primary" size="large" icon="fa-redo">
                      Demander un nouveau lien
                    </Button>
                  </Link>
                </div>
              </div>
            </Card>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="auth-page">
      <SEOHead
        title="Réinitialiser le mot de passe - BudgetPro"
        description="Créez un nouveau mot de passe sécurisé pour votre compte BudgetPro."
        path="/reset-password"
        noindex
      />
      <div className="auth-bg-elements">
        <div className="bg-circle bg-circle-1"></div>
        <div className="bg-circle bg-circle-2"></div>
        <div className="bg-circle bg-circle-3"></div>
      </div>

      <button className="auth-theme-toggle" onClick={toggleTheme}>
        <i className={`fas fa-${isDark ? 'sun' : 'moon'}`}></i>
      </button>

      <div className="auth-container">
        <div className="auth-branding">
          <div className="auth-branding-content">
            <div className="auth-logo">
              <i className="fas fa-chart-line"></i>
              <span>BudgetPro</span>
            </div>
            <h1>Nouveau mot de passe</h1>
            <p>Choisissez un mot de passe sécurisé pour protéger votre compte.</p>

            <div className="auth-features-list">
              <div className="auth-feature">
                <div className="auth-feature-icon">
                  <i className="fas fa-lock"></i>
                </div>
                <div className="auth-feature-text">
                  <h3>8 caractères minimum</h3>
                  <p>Lettres et chiffres requis</p>
                </div>
              </div>
              <div className="auth-feature">
                <div className="auth-feature-icon">
                  <i className="fas fa-shield-alt"></i>
                </div>
                <div className="auth-feature-text">
                  <h3>Chiffrement sécurisé</h3>
                  <p>Vos données sont protégées</p>
                </div>
              </div>
            </div>
          </div>
          <div className="auth-branding-footer">
            <p>Besoin d'aide ? <a href="mailto:support@budgetpro.fr">Contactez le support</a></p>
          </div>
        </div>

        <div className="auth-form-container">
          <Card variant="glass" padding="large" className="auth-card">
            {!success ? (
              <>
                <div className="auth-card-header">
                  <div className="auth-card-icon">
                    <i className="fas fa-key"></i>
                  </div>
                  <h2>Réinitialiser le mot de passe</h2>
                  <p>Entrez votre nouveau mot de passe</p>
                </div>

                <form onSubmit={handleSubmit} className="auth-form">
                  {error && (
                    <div className="auth-alert auth-alert-error">
                      <i className="fas fa-exclamation-circle"></i>
                      <span>{error}</span>
                    </div>
                  )}

                  <Input
                    label="Nouveau mot de passe"
                    type="password"
                    icon="fa-lock"
                    placeholder="Min. 8 caractères"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    disabled={loading}
                  />

                  <Input
                    label="Confirmer le mot de passe"
                    type="password"
                    icon="fa-lock"
                    placeholder="Répétez le mot de passe"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    required
                    disabled={loading}
                  />

                  <Button
                    type="submit"
                    variant="primary"
                    size="large"
                    fullWidth
                    loading={loading}
                    icon="fa-save"
                  >
                    Réinitialiser le mot de passe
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
                <h2>Mot de passe modifié !</h2>
                <p>
                  Votre mot de passe a été réinitialisé avec succès.
                  Vous pouvez maintenant vous connecter avec votre nouveau mot de passe.
                </p>
                <div className="auth-success-actions">
                  <Link to="/login">
                    <Button
                      variant="primary"
                      size="large"
                      icon="fa-sign-in-alt"
                    >
                      Se connecter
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

export default ResetPassword;
