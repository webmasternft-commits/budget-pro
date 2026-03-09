import { useEffect, useState } from 'react';
import { useNavigate, Link, useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { Button, Input, Card } from '../components/ui';
import LanguageSelector from '../components/LanguageSelector';
import { trackSignup, trackSignupStepCompleted, trackTrialStarted } from '../lib/analytics';
import { runDemoOnboarding } from '../services/demoOnboardingService';
import SEOHead from '../components/SEOHead';
import { normalizeBillingCycle, resolveCheckoutPlanFromIntent } from '../lib/checkoutIntent';
import './Auth.css';
import './Auth-aurora.css';

const Register = () => {
  const { t, i18n } = useTranslation();
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    password: '',
    confirmPassword: '',
    goal: ''
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState(1);
  const [acceptTerms, setAcceptTerms] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});
  const [touchedFields, setTouchedFields] = useState({});
  const [registrationComplete, setRegistrationComplete] = useState(false);
  const { register } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const isDemoSignup = searchParams.get('from') === 'demo';
  const demoAction = searchParams.get('action');
  const [checkoutIntent, setCheckoutIntent] = useState(() => {
    const rawPlan = (searchParams.get('plan') || '').toLowerCase();
    const displayPlan = (searchParams.get('displayPlan') || '').toLowerCase();
    return {
      plan: resolveCheckoutPlanFromIntent({ rawPlan, displayPlan }),
      cycle: normalizeBillingCycle(searchParams.get('period') || searchParams.get('cycle') || 'monthly'),
      returnTo: (searchParams.get('returnTo') || '').toLowerCase(),
      displayPlan,
    };
  });
  const { plan: planIntent, cycle: billingCycleIntent, returnTo: returnIntent, displayPlan: displayPlanIntent } = checkoutIntent;

  useEffect(() => {
    const rawPlan = (searchParams.get('plan') || '').toLowerCase();
    const displayPlan = (searchParams.get('displayPlan') || '').toLowerCase();
    setCheckoutIntent({
      plan: resolveCheckoutPlanFromIntent({ rawPlan, displayPlan }),
      cycle: normalizeBillingCycle(searchParams.get('period') || searchParams.get('cycle') || 'monthly'),
      returnTo: (searchParams.get('returnTo') || '').toLowerCase(),
      displayPlan,
    });
  }, [searchParams]);
  const hasCheckoutIntent = Boolean(planIntent) || returnIntent === 'checkout';
  const CHECKOUT_INTENT_STORAGE_KEY = 'pendingCheckoutIntent';
  const POST_VERIFY_REDIRECT_STORAGE_KEY = 'pendingPostVerifyRedirect';
  const displayPlanForLinks = displayPlanIntent || (planIntent === 'pro' ? 'pro' : planIntent === 'essential' ? 'essential' : '');
  const loginLink = hasCheckoutIntent
    ? `/login?plan=${planIntent || 'pro'}${displayPlanForLinks ? `&displayPlan=${displayPlanForLinks}` : ''}&cycle=${billingCycleIntent}`
    : returnIntent === 'demo'
      ? '/login?returnTo=demo'
    : '/login';
  const resolvePostSignupRedirect = () => {
    if (returnIntent === 'demo') {
      return '/demo';
    }
    switch (demoAction) {
      case 'coach':
      case 'missions':
      case 'badges':
      case 'streak':
      case 'save':
      case 'history':
      default:
        return '/pricing?source=post-signup';
    }
  };

  const validateEmail = (email) => {
    const normalized = String(email || '').trim();
    if (!normalized) return t('auth.errors.invalidEmail');
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(normalized) ? null : t('auth.errors.invalidEmail');
  };

  const validateOptionalName = (value, isFirstName = true) => {
    const normalized = String(value || '').trim();
    if (!normalized) return null;
    if (normalized.length < 2) {
      return isFirstName
        ? 'Le prenom doit contenir au moins 2 caracteres'
        : 'Le nom doit contenir au moins 2 caracteres';
    }
    return null;
  };

  const validateField = (name, value, data = formData) => {
    if (name === 'email') return validateEmail(value);
    if (name === 'password') return validatePassword(value || '');
    if (name === 'confirmPassword') {
      if (!value) return 'Veuillez confirmer votre mot de passe';
      if (value !== data.password) return t('auth.errors.passwordsNoMatch');
      return null;
    }
    if (name === 'firstName') return validateOptionalName(value, true);
    if (name === 'lastName') return validateOptionalName(value, false);
    if (name === 'goal') {
      // Facultatif: on reduit la friction d'inscription.
      return null;
    }
    return null;
  };

  const markFieldsTouched = (fields) => {
    setTouchedFields((prev) => {
      const next = { ...prev };
      fields.forEach((field) => {
        next[field] = true;
      });
      return next;
    });
  };

  const collectErrors = (fields, data = formData) => {
    const nextErrors = {};
    fields.forEach((field) => {
      const fieldError = validateField(field, data[field], data);
      if (fieldError) nextErrors[field] = fieldError;
    });
    return nextErrors;
  };

  const isStep1Valid = () => {
    return !validateEmail(formData.email)
      && !validatePassword(formData.password)
      && !validateField('confirmPassword', formData.confirmPassword, formData);
  };

  const isStep2Valid = () => {
    const step2Errors = collectErrors(['firstName', 'lastName'], formData);
    return Object.keys(step2Errors).length === 0 && acceptTerms;
  };

  const toTitleCase = (value) => {
    const normalized = String(value || '').trim().toLowerCase();
    if (!normalized) return '';
    return normalized.charAt(0).toUpperCase() + normalized.slice(1);
  };

  const resolveNameDefaults = () => {
    const safeFirst = String(formData.firstName || '').trim();
    const safeLast = String(formData.lastName || '').trim();
    if (safeFirst && safeLast) {
      return { firstName: safeFirst, lastName: safeLast };
    }

    const emailLocalPart = String(formData.email || '').split('@')[0] || '';
    const chunks = emailLocalPart
      .split(/[._-]+/)
      .map((chunk) => chunk.replace(/[^a-zA-Z]/g, ''))
      .filter((chunk) => chunk.length >= 2);

    const fallbackFirst = toTitleCase(chunks[0] || 'Utilisateur');
    const fallbackLast = toTitleCase(chunks[1] || 'Budgetpro');
    return {
      firstName: safeFirst || fallbackFirst,
      lastName: safeLast || fallbackLast
    };
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    const nextData = {
      ...formData,
      [name]: value
    };
    setFormData(nextData);
    setError('');
    if (touchedFields[name]) {
      setFieldErrors((prev) => ({
        ...prev,
        [name]: validateField(name, value, nextData)
      }));
    }
  };

  const handleBlur = (e) => {
    const { name, value } = e.target;
    setTouchedFields((prev) => ({ ...prev, [name]: true }));
    setFieldErrors((prev) => ({
      ...prev,
      [name]: validateField(name, value, formData)
    }));
  };

  const validatePassword = (password) => {
    if (password.length < 8) return t('auth.errors.passwordTooShort');
    if (!/[a-zA-Z]/.test(password)) return 'Le mot de passe doit contenir au moins une lettre';
    if (!/[0-9]/.test(password)) return 'Le mot de passe doit contenir au moins un chiffre';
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
    const fields = ['email', 'password', 'confirmPassword'];
    const nextErrors = collectErrors(fields, formData);
    markFieldsTouched(fields);
    setFieldErrors((prev) => ({ ...prev, ...nextErrors }));
    if (Object.keys(nextErrors).length > 0) {
      setError('Veuillez corriger les champs en erreur');
      return;
    }
    setError('');
    trackSignupStepCompleted({
      step: 1,
      source: 'register',
      flow: isDemoSignup ? 'demo' : 'standard',
    });
    setStep(2);
  };

  const handleTermsChange = (e) => {
    setAcceptTerms(e.target.checked);
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    const fields = ['firstName', 'lastName'];
    const nextErrors = collectErrors(fields, formData);
    markFieldsTouched(fields);
    setFieldErrors((prev) => ({ ...prev, ...nextErrors }));

    if (Object.keys(nextErrors).length > 0 || !acceptTerms) {
      setError('Veuillez completer les champs requis pour continuer');
      return;
    }

    setLoading(true);

    try {
      const resolvedNames = resolveNameDefaults();
      if (formData.goal) {
        localStorage.setItem('signupGoal', formData.goal);
      } else {
        localStorage.removeItem('signupGoal');
      }

      const result = await register({
        email: formData.email,
        password: formData.password,
        firstName: resolvedNames.firstName,
        lastName: resolvedNames.lastName
      });
      
      trackSignup('email');
      trackTrialStarted();
      
      if (result?.requiresVerification) {
        if (hasCheckoutIntent) {
          localStorage.setItem(CHECKOUT_INTENT_STORAGE_KEY, JSON.stringify({
            plan: planIntent || 'pro',
            cycle: billingCycleIntent,
            returnTo: 'checkout',
            createdAt: Date.now(),
          }));
        } else if (returnIntent === 'demo') {
          localStorage.setItem(POST_VERIFY_REDIRECT_STORAGE_KEY, JSON.stringify({
            returnTo: 'demo',
            createdAt: Date.now(),
          }));
        }
        trackSignupStepCompleted({
          step: 2,
          source: 'register',
          flow: isDemoSignup ? 'demo' : 'standard',
        });
        setRegistrationComplete(true);
      } else {
        localStorage.removeItem(CHECKOUT_INTENT_STORAGE_KEY);
        trackSignupStepCompleted({
          step: 2,
          source: 'register',
          flow: isDemoSignup ? 'demo' : 'standard',
        });
        if (isDemoSignup) {
          await runDemoOnboarding();
        }
        if (hasCheckoutIntent) {
          navigate(`/pricing?plan=${planIntent || 'pro'}&cycle=${billingCycleIntent}&from=register&autoCheckout=1`);
        } else {
          navigate(resolvePostSignupRedirect());
        }
      }
    } catch (err) {
      setError(err.response?.data?.message || t('auth.errors.registerFailed'));
    } finally {
      setLoading(false);
    }
  };

  const passwordStrength = getPasswordStrength(formData.password);
  const strengthLabels = ['Faible', 'Moyen', 'Bon', 'Fort'];
  const strengthColors = ['#ef4444', '#f59e0b', '#10b981', '#059669'];

  // Écran de confirmation d'inscription
  if (registrationComplete) {
    return (
      <div className="auth-page">
        <SEOHead
          title="Inscription - Verification Email - BudgetPro"
          description="Finalisez votre inscription BudgetPro et verifiez votre email pour activer votre compte."
          path="/register"
          canonicalPath="/register"
          image="https://budgetpro.fr/og-image.jpg"
          noindex
        />
        <div className="auth-bg-elements">
          <div className="bg-circle bg-circle-1"></div>
          <div className="bg-circle bg-circle-2"></div>
          <div className="bg-circle bg-circle-3"></div>
        </div>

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
          <div className="auth-success-container">
            <div className="auth-success-card">
              <div className="auth-success-icon">
                <i className="fas fa-envelope-open-text"></i>
              </div>
              <h1>Verifiez votre email</h1>
              <p>Nous avons envoye un lien de verification a</p>
              <p className="auth-success-email">{formData.email}</p>
              <p className="auth-success-hint">
                Cliquez sur le lien recu pour activer votre compte. Le lien expire dans 24 heures.
              </p>
              
              <div className="auth-success-tips">
                <p><i className="fas fa-info-circle"></i> Pas d email ? Verifiez vos spams. Aucun spam marketing ensuite.</p>
              </div>
              
              <div className="auth-success-actions">
                <Button as={Link} to="/login" className="btn-secondary" variant="secondary" size="large" icon="fa-arrow-left">
                  Aller a la connexion
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="auth-page">
      <SEOHead
        title="Inscription - BudgetPro"
        description="Creez votre compte BudgetPro en quelques etapes pour commencer a gerer votre budget sans engagement."
        path="/register"
        image="https://budgetpro.fr/og-image.jpg"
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
            <h1>{t('common.startFree')}</h1>
            <p>{t('auth.registerSubtitle')}</p>
            <p className="auth-branding-focus">Compte pret en 2 min pour suivre CA, charges et tresorerie.</p>
            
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
                <span>Sans engagement, resiliation a tout moment</span>
              </div>
            </div>
          </div>
          
          <div className="auth-testimonial">
            <p>"{t('testimonials.t1.text')}"</p>
            <div className="auth-testimonial-author">
              <div className="auth-avatar">SM</div>
              <div>
                <strong>{t('testimonials.t1.name')}</strong>
                <span>Utilisatrice depuis 2024</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Side - Form */}
        <div className="auth-form-container">
          <Card variant="glass" padding="large" className="auth-card">
            <div className="auth-card-header">
              <h2>{t('auth.registerTitle')}</h2>
              <p>{`Etape ${step} sur 2`}</p>
              {hasCheckoutIntent && (
                <p className="auth-intent-banner" role="status">
                  Votre espace est presque prêt: activez ensuite le plan {planIntent === 'pro' ? 'Pro' : 'Essentiel'} ({billingCycleIntent === 'annual' ? 'annuel' : 'mensuel'}).
                </p>
              )}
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
                  <Input
                    label={t('common.email')}
                    type="email"
                    name="email"
                    icon="fa-envelope"
                    placeholder={t('auth.emailPlaceholder')}
                    value={formData.email}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    error={touchedFields.email ? fieldErrors.email : undefined}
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
                      onBlur={handleBlur}
                      error={touchedFields.password ? fieldErrors.password : undefined}
                      required
                      disabled={loading}
                      helper="Min. 8 caracteres, 1 lettre, 1 chiffre"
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
                          {passwordStrength > 0 ? strengthLabels[passwordStrength - 1] : 'Tres faible'}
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
                    onBlur={handleBlur}
                    required
                    disabled={loading}
                    success={formData.confirmPassword && !fieldErrors.confirmPassword ? 'Les mots de passe correspondent' : undefined}
                    error={touchedFields.confirmPassword ? fieldErrors.confirmPassword : undefined}
                  />

                  <Button
                    type="submit"
                    variant="primary"
                    size="large"
                    fullWidth
                    icon="fa-arrow-right"
                    iconPosition="right"
                    disabled={!isStep1Valid() || loading}
                  >
                    Continuer
                  </Button>
                </>
              )}

              {step === 2 && (
                <>
                  <div className="auth-form-row">
                    <Input
                      label={`${t('common.firstName')} (optionnel)`}
                      type="text"
                      name="firstName"
                      icon="fa-user"
                      placeholder="Jean"
                      value={formData.firstName}
                      onChange={handleChange}
                      onBlur={handleBlur}
                      error={touchedFields.firstName ? fieldErrors.firstName : undefined}
                      helper="Utilise dans votre profil et vos emails"
                      disabled={loading}
                    />
                    <Input
                      label={`${t('common.lastName')} (optionnel)`}
                      type="text"
                      name="lastName"
                      icon="fa-user"
                      placeholder="Dupont"
                      value={formData.lastName}
                      onChange={handleChange}
                      onBlur={handleBlur}
                      error={touchedFields.lastName ? fieldErrors.lastName : undefined}
                      disabled={loading}
                    />
                  </div>

                  <div className="auth-onboarding-question">
                    <label htmlFor="signup-goal">
                      Quel est votre objectif principal ? <span>(facultatif)</span>
                    </label>
                    <select
                      id="signup-goal"
                      name="goal"
                      value={formData.goal}
                      onChange={handleChange}
                      onBlur={handleBlur}
                    >
                      <option value="">Je completerai plus tard</option>
                      <option value="anticipate_taxes">Anticiper mes cotisations et impots</option>
                      <option value="smooth_cashflow">Mieux lisser ma tresorerie</option>
                      <option value="separate_personal_business">Separer perso et pro</option>
                      <option value="prepare_accounting_export">Preparer mon export comptable</option>
                    </select>
                  </div>

                  <label className="auth-terms">
                    <input
                      id="register-accept-terms"
                      name="acceptTerms"
                      type="checkbox"
                      checked={acceptTerms}
                      onChange={handleTermsChange}
                      required
                    />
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
                      Retour
                    </Button>
                    <Button
                      type="submit"
                      variant="primary"
                      size="large"
                      loading={loading}
                      icon="fa-rocket"
                      disabled={!isStep2Valid() || loading}
                    >
                      {t('auth.registerButton')}
                    </Button>
                  </div>
                </>
              )}

              <p className="auth-switch">
                {t('auth.hasAccount')}{' '}
                <Link to={loginLink}>{t('common.login')}</Link>
              </p>
              <p className="auth-legal-note">
                Sans engagement, suppression des donnees sur demande.
              </p>
            </form>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default Register;
