import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { Button, Input, Card } from '../components/ui';
import LanguageSelector from '../components/LanguageSelector';
import { trackLogin } from '../lib/analytics';
import SEOHead from '../components/SEOHead';
import './Auth.css';
import './Auth-aurora.css';

const Login = () => {
  const { t } = useTranslation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [requiresVerification, setRequiresVerification] = useState(false);
  const [resendLoading, setResendLoading] = useState(false);
  const [resendSuccess, setResendSuccess] = useState(false);
  const { login } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setRequiresVerification(false);
    setLoading(true);

    try {
      await login({ email, password });
      trackLogin('email');
      navigate('/dashboard');
    } catch (err) {
      // Vérifier si l'email doit être confirmé
      if (err.response?.data?.requiresVerification) {
        setRequiresVerification(true);
        setError(err.response?.data?.message);
      } else {
        setError(err.response?.data?.message || t('auth.errors.loginFailed'));
      }
    } finally {
      setLoading(false);
    }
  };

  const handleResendVerification = async () => {
    setResendLoading(true);
    try {
      const api = (await import('../services/api')).default;
      await api.post('/auth/resend-verification', { email });
      setResendSuccess(true);
    } catch (err) {
      console.error('Resend error:', err);
    } finally {
      setResendLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <SEOHead
        title="Connexion - BudgetPro"
        description="Connectez-vous à votre compte BudgetPro pour retrouver vos budgets et suivre vos dépenses en toute sécurité."
        path="/login"
        image="https://budgetpro.fr/og/landing.png"
        noindex
      />
      {/* Background Elements */}
      <div className="auth-bg-elements">
        <div className="bg-circle bg-circle-1"></div>
        <div className="bg-circle bg-circle-2"></div>
        <div className="bg-circle bg-circle-3"></div>
      </div>

      {/* Theme Toggle & Language */}
      <div className="auth-top-actions">
        <LanguageSelector variant="minimal" />
        <Button
          className="auth-theme-toggle"
          variant="ghost"
          size="medium"
          onClick={toggleTheme}
          ariaLabel={isDark ? 'Passer en mode clair' : 'Passer en mode sombre'}
          icon={`fa-${isDark ? 'sun' : 'moon'}`}
        />
      </div>

      <div className="auth-container">
        {/* Left Side - Branding */}
        <div className="auth-branding">
          <div className="auth-branding-content">
            <div className="auth-logo">
              <i className="fas fa-chart-line"></i>
              <span>BudgetPro</span>
            </div>
            <h1>{t('dashboard.welcome')}</h1>
            <p>{t('auth.loginSubtitle')}</p>
            
            <div className="auth-features-list">
              <div className="auth-feature">
                <div className="auth-feature-icon">
                  <i className="fas fa-shield-alt"></i>
                </div>
                <div className="auth-feature-text">
                  <h3>{t('features.security.title')}</h3>
                  <p>{t('features.security.description').substring(0, 30)}...</p>
                </div>
              </div>
              <div className="auth-feature">
                <div className="auth-feature-icon">
                  <i className="fas fa-sync"></i>
                </div>
                <div className="auth-feature-text">
                  <h3>{t('features.sync.title')}</h3>
                  <p>{t('features.sync.description').substring(0, 30)}...</p>
                </div>
              </div>
              <div className="auth-feature">
                <div className="auth-feature-icon">
                  <i className="fas fa-chart-pie"></i>
                </div>
                <div className="auth-feature-text">
                  <h3>{t('features.analytics.title')}</h3>
                  <p>{t('features.analytics.description').substring(0, 30)}...</p>
                </div>
              </div>
            </div>
          </div>
          
          <div className="auth-branding-footer">
            <p>{t('cta.subtitle')}</p>
            <div className="auth-avatars">
              <div className="auth-avatar">JD</div>
              <div className="auth-avatar">ML</div>
              <div className="auth-avatar">PB</div>
              <div className="auth-avatar">+</div>
            </div>
          </div>
        </div>

        {/* Right Side - Form */}
        <div className="auth-form-container">
          <Card variant="glass" padding="large" className="auth-card">
            <div className="auth-card-header">
              <h2>{t('common.login')}</h2>
              <p>{t('auth.loginSubtitle')}</p>
            </div>

            <form onSubmit={handleSubmit} className="auth-form">
              {error && (
                <div id="login-form-error" className={`auth-alert ${requiresVerification ? 'auth-alert-warning' : 'auth-alert-error'}`} role="alert">
                  <i className={`fas ${requiresVerification ? 'fa-envelope' : 'fa-exclamation-circle'}`}></i>
                  <div className="auth-alert-content">
                    <span>{error}</span>
                    {requiresVerification && (
                      <div className="auth-resend-section">
                        {!resendSuccess ? (
                          <Button
                            type="button"
                            onClick={handleResendVerification}
                            loading={resendLoading}
                            loadingText="Envoi..."
                            className="auth-resend-btn"
                            variant="ghost"
                            size="small"
                            icon="fa-paper-plane"
                          >
                            Renvoyer l email de verification
                          </Button>
                        ) : (
                          <span className="auth-resend-success">
                            <i className="fas fa-check"></i> Email envoye. Verifiez votre boite de reception.
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              )}

              <Input
                label={t('common.email')}
                type="email"
                name="email"
                icon="fa-envelope"
                placeholder={t('auth.emailPlaceholder')}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                aria-describedby={error ? 'login-form-error' : undefined}
                required
                disabled={loading}
              />

              <Input
                label={t('common.password')}
                type="password"
                name="password"
                icon="fa-lock"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                aria-describedby={error ? 'login-form-error' : undefined}
                required
                disabled={loading}
              />

              <div className="auth-options">
                <label className="auth-remember">
                  <input id="login-remember-me" name="rememberMe" type="checkbox" />
                  <span>{t('auth.rememberMe')}</span>
                </label>
                <Link to="/forgot-password" className="auth-forgot">
                  {t('auth.forgotPassword')}
                </Link>
              </div>

              <Button
                type="submit"
                variant="primary"
                size="large"
                fullWidth
                loading={loading}
                icon="fa-sign-in-alt"
              >
                {t('auth.loginButton')}
              </Button>

              <p className="auth-switch">
                {t('auth.noAccount')}{' '}
                <Link to="/register">{t('common.register')}</Link>
              </p>
            </form>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default Login;
