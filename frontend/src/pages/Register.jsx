import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { Button, Input, Card } from '../components/ui';
import LanguageSelector from '../components/LanguageSelector';
import { trackSignup, trackTrialStarted } from '../lib/analytics';
import './Auth.css';

const Register = () => {
  const { t, i18n } = useTranslation();
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    password: '',
    confirmPassword: ''
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState(1);
  const [registrationComplete, setRegistrationComplete] = useState(false);
  const { register } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const validatePassword = (password) => {
    if (password.length < 8) return t('auth.errors.passwordTooShort');
    if (!/[a-zA-Z]/.test(password)) return i18n.language === 'en' ? 'Password must contain at least one letter' : 'Le mot de passe doit contenir au moins une lettre';
    if (!/[0-9]/.test(password)) return i18n.language === 'en' ? 'Password must contain at least one number' : 'Le mot de passe doit contenir au moins un chiffre';
    return null;
  };

  const getPasswordStrength = (password) => {
    let strength = 0;
    if (password.length >= 8) strength++;
    if (/[a-z]/.test(password) && /[A-Z]/.test(password)) strength++;
    if (/[0-9]/.test(password)) strength++;
    if (/[^a-zA-Z0-9]/.test(password)) strength++;
    return strength;
  };

  const handleNextStep = () => {
    if (!formData.firstName.trim() || !formData.lastName.trim()) {
      setError(t('auth.errors.nameRequired'));
      return;
    }
    setError('');
    setStep(2);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (formData.password !== formData.confirmPassword) {
      setError(t('auth.errors.passwordsNoMatch'));
      return;
    }

    const passwordError = validatePassword(formData.password);
    if (passwordError) {
      setError(passwordError);
      return;
    }

    setLoading(true);

    try {
      const result = await register({
        email: formData.email,
        password: formData.password,
        firstName: formData.firstName,
        lastName: formData.lastName
      });
      
      trackSignup('email');
      trackTrialStarted();
      
      if (result?.requiresVerification) {
        setRegistrationComplete(true);
      } else {
        navigate('/dashboard');
      }
    } catch (err) {
      setError(err.response?.data?.message || t('auth.errors.registerFailed'));
    } finally {
      setLoading(false);
    }
  };

  const passwordStrength = getPasswordStrength(formData.password);
  const strengthLabels = i18n.language === 'en' ? ['Weak', 'Fair', 'Good', 'Strong'] : ['Faible', 'Moyen', 'Bon', 'Fort'];
  const strengthColors = ['#ef4444', '#f59e0b', '#10b981', '#059669'];

  // Écran de confirmation d'inscription
  if (registrationComplete) {
    return (
      <div className="auth-page">
        <div className="auth-bg-elements">
          <div className="bg-circle bg-circle-1"></div>
          <div className="bg-circle bg-circle-2"></div>
          <div className="bg-circle bg-circle-3"></div>
        </div>

        <div className="auth-top-actions">
          <LanguageSelector variant="minimal" />
          <button className="auth-theme-toggle" onClick={toggleTheme} aria-label={isDark ? (i18n.language === 'en' ? 'Switch to light mode' : 'Passer en mode clair') : (i18n.language === 'en' ? 'Switch to dark mode' : 'Passer en mode sombre')}>
            <i className={`fas fa-${isDark ? 'sun' : 'moon'}`}></i>
          </button>
        </div>

        <div className="auth-container">
          <div className="auth-success-container">
            <div className="auth-success-card">
              <div className="auth-success-icon">
                <i className="fas fa-envelope-open-text"></i>
              </div>
              <h1>{i18n.language === 'en' ? 'Check your email!' : 'Vérifiez votre email !'}</h1>
              <p>
                {i18n.language === 'en' 
                  ? `We've sent a verification link to`
                  : `Nous avons envoyé un lien de vérification à`}
              </p>
              <p className="auth-success-email">{formData.email}</p>
              <p className="auth-success-hint">
                {i18n.language === 'en'
                  ? 'Click the link in the email to activate your account. The link expires in 24 hours.'
                  : 'Cliquez sur le lien dans l\'email pour activer votre compte. Le lien expire dans 24 heures.'}
              </p>
              
              <div className="auth-success-tips">
                <p><i className="fas fa-info-circle"></i> {i18n.language === 'en' ? 'No email? Check your spam folder.' : 'Pas d\'email ? Vérifiez vos spams.'}</p>
              </div>
              
              <div className="auth-success-actions">
                <Link to="/login" className="btn-secondary">
                  <i className="fas fa-arrow-left"></i>
                  {i18n.language === 'en' ? 'Go to Login' : 'Aller à la connexion'}
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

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
            <h1>{t('common.startFree')}</h1>
            <p>{t('auth.registerSubtitle')}</p>
            
            <div className="auth-benefits">
              <div className="auth-benefit">
                <i className="fas fa-check-circle"></i>
                <span>{t('hero.trustFree')}</span>
              </div>
              <div className="auth-benefit">
                <i className="fas fa-check-circle"></i>
                <span>{t('hero.trustNoCard')}</span>
              </div>
              <div className="auth-benefit">
                <i className="fas fa-check-circle"></i>
                <span>{t('hero.trustSetup')}</span>
              </div>
              <div className="auth-benefit">
                <i className="fas fa-check-circle"></i>
                <span>{i18n.language === 'en' ? 'Support 24/7' : 'Support 24/7'}</span>
              </div>
            </div>
          </div>
          
          <div className="auth-testimonial">
            <p>"{t('testimonials.t1.text')}"</p>
            <div className="auth-testimonial-author">
              <div className="auth-avatar">SM</div>
              <div>
                <strong>{t('testimonials.t1.name')}</strong>
                <span>{i18n.language === 'en' ? 'User since 2024' : 'Utilisatrice depuis 2024'}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Side - Form */}
        <div className="auth-form-container">
          <Card variant="glass" padding="large" className="auth-card">
            <div className="auth-card-header">
              <h2>{t('auth.registerTitle')}</h2>
              <p>{i18n.language === 'en' ? `Step ${step} of 2` : `Étape ${step} sur 2`}</p>
            </div>

            {/* Progress Bar */}
            <div className="auth-progress">
              <div className="auth-progress-bar" style={{ width: `${step * 50}%` }}></div>
            </div>

            <form onSubmit={step === 1 ? (e) => { e.preventDefault(); handleNextStep(); } : handleSubmit} className="auth-form">
              {error && (
                <div className="auth-alert auth-alert-error">
                  <i className="fas fa-exclamation-circle"></i>
                  <span>{error}</span>
                </div>
              )}

              {step === 1 && (
                <>
                  <div className="auth-form-row">
                    <Input
                      label={t('common.firstName')}
                      type="text"
                      name="firstName"
                      icon="fa-user"
                      placeholder={i18n.language === 'en' ? 'John' : 'Jean'}
                      value={formData.firstName}
                      onChange={handleChange}
                      required
                    />
                    <Input
                      label={t('common.lastName')}
                      type="text"
                      name="lastName"
                      icon="fa-user"
                      placeholder={i18n.language === 'en' ? 'Doe' : 'Dupont'}
                      value={formData.lastName}
                      onChange={handleChange}
                      required
                    />
                  </div>

                  <Button
                    type="submit"
                    variant="primary"
                    size="large"
                    fullWidth
                    icon="fa-arrow-right"
                    iconPosition="right"
                  >
                    {i18n.language === 'en' ? 'Continue' : 'Continuer'}
                  </Button>
                </>
              )}

              {step === 2 && (
                <>
                  <Input
                    label={t('common.email')}
                    type="email"
                    name="email"
                    icon="fa-envelope"
                    placeholder={t('auth.emailPlaceholder')}
                    value={formData.email}
                    onChange={handleChange}
                    required
                    disabled={loading}
                  />

                  <div className="auth-password-section">
                    <Input
                      label={t('common.password')}
                      type="password"
                      name="password"
                      icon="fa-lock"
                      placeholder="••••••••"
                      value={formData.password}
                      onChange={handleChange}
                      required
                      disabled={loading}
                      hint={i18n.language === 'en' ? 'Min. 8 characters, 1 letter, 1 number' : 'Min. 8 caractères, 1 lettre, 1 chiffre'}
                    />
                    
                    {formData.password && (
                      <div className="password-strength">
                        <div className="strength-bars">
                          {[...Array(4)].map((_, i) => (
                            <div
                              key={i}
                              className={`strength-bar ${i < passwordStrength ? 'active' : ''}`}
                              style={{ backgroundColor: i < passwordStrength ? strengthColors[Math.max(0, passwordStrength - 1)] : undefined }}
                            ></div>
                          ))}
                        </div>
                        <span className="strength-label" style={{ color: passwordStrength > 0 ? strengthColors[passwordStrength - 1] : '#9ca3af' }}>
                          {passwordStrength > 0 ? strengthLabels[passwordStrength - 1] : (i18n.language === 'en' ? 'Very weak' : 'Très faible')}
                        </span>
                      </div>
                    )}
                  </div>

                  <Input
                    label={t('common.confirmPassword')}
                    type="password"
                    name="confirmPassword"
                    icon="fa-lock"
                    placeholder="••••••••"
                    value={formData.confirmPassword}
                    onChange={handleChange}
                    required
                    disabled={loading}
                    success={formData.confirmPassword && formData.password === formData.confirmPassword ? (i18n.language === 'en' ? 'Passwords match' : 'Les mots de passe correspondent') : undefined}
                    error={formData.confirmPassword && formData.password !== formData.confirmPassword ? t('auth.errors.passwordsNoMatch') : undefined}
                  />

                  <label className="auth-terms">
                    <input type="checkbox" required />
                    <span>{t('auth.acceptTerms')} <Link to="/terms">{t('auth.termsLink')}</Link> {t('auth.and')} <Link to="/privacy">{t('auth.privacyLink')}</Link></span>
                  </label>

                  <div className="auth-form-actions">
                    <Button
                      type="button"
                      variant="ghost"
                      size="large"
                      onClick={() => setStep(1)}
                      icon="fa-arrow-left"
                    >
                      {i18n.language === 'en' ? 'Back' : 'Retour'}
                    </Button>
                    <Button
                      type="submit"
                      variant="primary"
                      size="large"
                      loading={loading}
                      icon="fa-rocket"
                    >
                      {t('auth.registerButton')}
                    </Button>
                  </div>
                </>
              )}

              <p className="auth-switch">
                {t('auth.hasAccount')}{' '}
                <Link to="/login">{t('common.login')}</Link>
              </p>
            </form>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default Register;
