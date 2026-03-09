import { useState, useEffect } from 'react';
import { Link, useSearchParams, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import api from '../services/api';
import LanguageSelector from '../components/LanguageSelector';
import SEOHead from '../components/SEOHead';
import './Auth.css';
import './Auth-aurora.css';

const VerifyEmail = () => {
  const { t, i18n } = useTranslation();
  const { setAuthSession } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  
  const [status, setStatus] = useState('verifying'); // verifying, success, error, expired
  const [message, setMessage] = useState('');
  const [email, setEmail] = useState('');
  const [resendLoading, setResendLoading] = useState(false);
  const [resendSuccess, setResendSuccess] = useState(false);
  const [successRedirectPath, setSuccessRedirectPath] = useState('/dashboard');
  const CHECKOUT_INTENT_STORAGE_KEY = 'pendingCheckoutIntent';
  const POST_VERIFY_REDIRECT_STORAGE_KEY = 'pendingPostVerifyRedirect';

  const consumeStoredCheckoutIntent = () => {
    try {
      const raw = localStorage.getItem(CHECKOUT_INTENT_STORAGE_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      localStorage.removeItem(CHECKOUT_INTENT_STORAGE_KEY);
      if (!parsed || parsed.returnTo !== 'checkout') return null;
      if (!parsed.plan || !parsed.cycle) return null;
      // Eviter de garder une intention stale plusieurs jours.
      if (parsed.createdAt && Date.now() - Number(parsed.createdAt) > 24 * 60 * 60 * 1000) {
        return null;
      }
      return parsed;
    } catch {
      localStorage.removeItem(CHECKOUT_INTENT_STORAGE_KEY);
      return null;
    }
  };

  const consumePostVerifyRedirect = () => {
    try {
      const raw = localStorage.getItem(POST_VERIFY_REDIRECT_STORAGE_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      localStorage.removeItem(POST_VERIFY_REDIRECT_STORAGE_KEY);
      if (!parsed || parsed.returnTo !== 'demo') return null;
      if (parsed.createdAt && Date.now() - Number(parsed.createdAt) > 24 * 60 * 60 * 1000) {
        return null;
      }
      return '/demo';
    } catch {
      localStorage.removeItem(POST_VERIFY_REDIRECT_STORAGE_KEY);
      return null;
    }
  };

  useEffect(() => {
    document.title = i18n.language === 'en' ? 'Email Verification - BudgetPro' : 'Vérification Email - BudgetPro';
  }, [i18n.language]);

  useEffect(() => {
    const token = searchParams.get('token');

    if (!token) {
      setStatus('error');
      setMessage(i18n.language === 'en'
        ? 'Verification link is invalid. Please check your email or request a new link.'
        : 'Le lien de vérification est invalide. Veuillez vérifier votre email ou demander un nouveau lien.');
      return;
    }

    verifyEmail(token);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams, i18n.language]);

  const verifyEmail = async (token) => {
    try {
      const response = await api.get(`/auth/verify-email?token=${token}`);
      
      if (response.data.success) {
        const queryPlan = (searchParams.get('plan') || '').toLowerCase();
        const queryCycle = (searchParams.get('cycle') || '').toLowerCase();
        const queryReturnTo = (searchParams.get('returnTo') || '').toLowerCase();
        const hasQueryCheckoutIntent = queryReturnTo === 'checkout'
          && ['essential', 'pro'].includes(queryPlan)
          && ['monthly', 'annual'].includes(queryCycle);
        const storedIntent = consumeStoredCheckoutIntent();
        const finalIntent = hasQueryCheckoutIntent
          ? { plan: queryPlan, cycle: queryCycle, returnTo: 'checkout' }
          : storedIntent;
        const fallbackRedirect = consumePostVerifyRedirect();
        const redirectPath = finalIntent
          ? `/pricing?plan=${finalIntent.plan}&cycle=${finalIntent.cycle}&from=verify-email&autoCheckout=1`
          : (fallbackRedirect || '/dashboard');

        setSuccessRedirectPath(redirectPath);
        setStatus('success');
        setMessage(i18n.language === 'en'
          ? 'Your email has been verified successfully! You will be redirected in a moment.'
          : 'Votre email a été vérifié avec succès ! Vous allez être redirigé dans un instant.');
        
        // Si un token est retourné, connecter l'utilisateur automatiquement
        if (response.data.data?.token) {
          setAuthSession(response.data.data.token, response.data.data.user);
          
          // Rediriger vers la prochaine étape pertinente après 2 secondes.
          setTimeout(() => {
            navigate(redirectPath);
          }, 2000);
        }
      }
    } catch (error) {
      console.error('Verification error:', error);
      
      if (error.response?.data?.expired) {
        setStatus('expired');
        setMessage(i18n.language === 'en'
          ? 'The verification link has expired. Please request a new one.'
          : 'Le lien de vérification a expiré. Veuillez en demander un nouveau.');
      } else if (error.response?.data?.alreadyVerified) {
        setStatus('success');
        setMessage(i18n.language === 'en'
          ? 'Your email is already verified. You can log in.'
          : 'Votre email est déjà vérifié. Vous pouvez vous connecter.');
      } else {
        setStatus('error');
        setMessage(error.response?.data?.message || (i18n.language === 'en'
          ? 'An error occurred during verification. Please try again.'
          : 'Une erreur est survenue lors de la vérification. Veuillez réessayer.'));
      }
    }
  };

  const handleResendEmail = async () => {
    if (!email) {
      return;
    }

    setResendLoading(true);
    try {
      await api.post('/auth/resend-verification', { email });
      setResendSuccess(true);
    } catch (error) {
      console.error('Resend error:', error);
    } finally {
      setResendLoading(false);
    }
  };

  const getStatusIcon = () => {
    switch (status) {
      case 'verifying':
        return <i className="fas fa-spinner fa-spin"></i>;
      case 'success':
        return <i className="fas fa-check-circle" style={{ color: '#10b981' }}></i>;
      case 'expired':
        return <i className="fas fa-clock" style={{ color: '#f59e0b' }}></i>;
      case 'error':
        return <i className="fas fa-times-circle" style={{ color: '#ef4444' }}></i>;
      default:
        return null;
    }
  };

  return (
    <div className={`auth-page ${isDark ? 'dark' : ''}`}>
      <SEOHead
        title={i18n.language === 'en' ? 'Email Verification - BudgetPro' : 'Vérification Email - BudgetPro'}
        description={i18n.language === 'en'
          ? 'Verify your email address to activate your BudgetPro account.'
          : 'Vérifiez votre adresse email pour activer votre compte BudgetPro.'}
        path="/verify-email"
        noindex
      />
      {/* Top Actions */}
      <div className="auth-top-actions">
        <LanguageSelector variant="minimal" />
        <button 
          className="auth-theme-toggle" 
          onClick={toggleTheme}
          title={isDark ? 'Mode clair' : 'Mode sombre'}
        >
          <i className={`fas fa-${isDark ? 'sun' : 'moon'}`}></i>
        </button>
      </div>

      <div className="auth-container">
        <div className="auth-card verify-email-card">
          {/* Logo */}
          <Link to="/" className="auth-logo">
            <span className="logo-icon">📊</span>
            <span className="logo-text">BudgetPro</span>
          </Link>

          {/* Status Icon */}
          <div className="verify-status-icon">
            {getStatusIcon()}
          </div>

          {/* Title */}
          <h1 className="auth-title">
            {status === 'verifying' && (i18n.language === 'en' ? 'Verifying your email...' : 'Vérification en cours...')}
            {status === 'success' && (i18n.language === 'en' ? 'Email Verified!' : 'Email vérifié !')}
            {status === 'expired' && (i18n.language === 'en' ? 'Link Expired' : 'Lien expiré')}
            {status === 'error' && (i18n.language === 'en' ? 'Verification Failed' : 'Échec de la vérification')}
          </h1>

          {/* Message */}
          <p className="verify-message">{message}</p>

          {/* Actions based on status */}
          {status === 'success' && (
            <div className="verify-actions">
              <Link to={successRedirectPath} className="btn-primary">
                <i className="fas fa-arrow-right"></i>
                {i18n.language === 'en' ? 'Continue' : 'Continuer'}
              </Link>
            </div>
          )}

          {(status === 'expired' || status === 'error') && (
            <div className="verify-actions">
              {!resendSuccess ? (
                <>
                  <p className="resend-label">
                    {i18n.language === 'en' 
                      ? 'Enter your email to receive a new verification link:'
                      : 'Entrez votre email pour recevoir un nouveau lien :'}
                  </p>
                  <div className="resend-form">
                    <input
                      type="email"
                      placeholder={i18n.language === 'en' ? 'Your email' : 'Votre email'}
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="resend-input"
                    />
                    <button 
                      onClick={handleResendEmail}
                      disabled={resendLoading || !email}
                      className="btn-primary resend-btn"
                    >
                      {resendLoading ? (
                        <i className="fas fa-spinner fa-spin"></i>
                      ) : (
                        <>
                          <i className="fas fa-paper-plane"></i>
                          {i18n.language === 'en' ? 'Resend' : 'Renvoyer'}
                        </>
                      )}
                    </button>
                  </div>
                </>
              ) : (
                <div className="resend-success">
                  <i className="fas fa-check-circle"></i>
                  <p>
                    {i18n.language === 'en'
                      ? 'A new verification link has been sent to your email.'
                      : 'Un nouveau lien de vérification a été envoyé à votre email.'}
                  </p>
                </div>
              )}
              
              <div className="verify-links">
                <Link to="/login">
                  <i className="fas fa-arrow-left"></i>
                  {i18n.language === 'en' ? 'Back to Login' : 'Retour à la connexion'}
                </Link>
              </div>
            </div>
          )}

          {status === 'verifying' && (
            <p className="verify-wait">
              {i18n.language === 'en' ? 'Please wait...' : 'Veuillez patienter...'}
            </p>
          )}
        </div>
      </div>
    </div>
  );
};

export default VerifyEmail;
