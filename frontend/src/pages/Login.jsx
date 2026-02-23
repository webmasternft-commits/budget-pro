import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { Button, Input, Card } from '../components/ui';
import LanguageSelector from '../components/LanguageSelector';
import { trackLogin } from '../lib/analytics';
import './Auth.css';

const Login = () => {
  const { t, i18n } = useTranslation();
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
      {/* Background Elements */}
      <div className="auth-bg-elements">
        <div className="bg-circle bg-circle-1"></div>
        <div className="bg-circle bg-circle-2"></div>
        <div className="bg-circle bg-circle-3"></div>
      </div>

      {/* Theme Toggle & Language */}
      <div className="auth-top-actions">
        <LanguageSelector variant="minimal" />
        <button className="auth-theme-toggle" onClick={toggleTheme} aria-label={isDark ? (i18n.language === 'en' ? 'Switch to light mode' : 'Passer en mode clair') : (i18n.language === 'en' ? 'Switch to dark mode' : 'Passer en mode sombre')}>
          <i className={`fas fa-${isDark ? 'sun' : 'moon'}`}></i>
        </button>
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
                <div className={`auth-alert ${requiresVerification ? 'auth-alert-warning' : 'auth-alert-error'}`}>
                  <i className={`fas ${requiresVerification ? 'fa-envelope' : 'fa-exclamation-circle'}`}></i>
                  <div className="auth-alert-content">
                    <span>{error}</span>
                    {requiresVerification && (
                      <div className="auth-resend-section">
                        {!resendSuccess ? (
                          <button 
                            type="button"
                            onClick={handleResendVerification}
                            disabled={resendLoading}
                            className="auth-resend-btn"
                          >
                            {resendLoading ? (
                              <><i className="fas fa-spinner fa-spin"></i> {i18n.language === 'en' ? 'Sending...' : 'Envoi...'}</>
                            ) : (
                              <><i className="fas fa-paper-plane"></i> {i18n.language === 'en' ? 'Resend verification email' : 'Renvoyer l\'email de vérification'}</>
                            )}
                          </button>
                        ) : (
                          <span className="auth-resend-success">
                            <i className="fas fa-check"></i> {i18n.language === 'en' ? 'Email sent! Check your inbox.' : 'Email envoyé ! Vérifiez votre boîte de réception.'}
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
                icon="fa-envelope"
                placeholder={t('auth.emailPlaceholder')}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                disabled={loading}
              />

              <Input
                label={t('common.password')}
                type="password"
                icon="fa-lock"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                disabled={loading}
              />

              <div className="auth-options">
                <label className="auth-remember">
                  <input type="checkbox" />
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
