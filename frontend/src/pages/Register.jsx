import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { Button, Input, Card } from '../components/ui';
import './Auth.css';

const Register = () => {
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
    if (password.length < 8) return 'Le mot de passe doit contenir au moins 8 caractères';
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
    if (!formData.firstName.trim() || !formData.lastName.trim()) {
      setError('Veuillez remplir votre prénom et nom');
      return;
    }
    setError('');
    setStep(2);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (formData.password !== formData.confirmPassword) {
      setError('Les mots de passe ne correspondent pas');
      return;
    }

    const passwordError = validatePassword(formData.password);
    if (passwordError) {
      setError(passwordError);
      return;
    }

    setLoading(true);

    try {
      await register({
        email: formData.email,
        password: formData.password,
        firstName: formData.firstName,
        lastName: formData.lastName
      });
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Erreur lors de l\'inscription');
    } finally {
      setLoading(false);
    }
  };

  const passwordStrength = getPasswordStrength(formData.password);
  const strengthLabels = ['Faible', 'Moyen', 'Bon', 'Fort'];
  const strengthColors = ['#ef4444', '#f59e0b', '#10b981', '#059669'];

  return (
    <div className="auth-page">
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
            <h1>Commencez gratuitement</h1>
            <p>Créez votre compte en quelques secondes et prenez le contrôle de vos finances.</p>
            
            <div className="auth-benefits">
              <div className="auth-benefit">
                <i className="fas fa-check-circle"></i>
                <span>Gratuit à vie</span>
              </div>
              <div className="auth-benefit">
                <i className="fas fa-check-circle"></i>
                <span>Sans carte bancaire</span>
              </div>
              <div className="auth-benefit">
                <i className="fas fa-check-circle"></i>
                <span>Setup en 2 minutes</span>
              </div>
              <div className="auth-benefit">
                <i className="fas fa-check-circle"></i>
                <span>Support 24/7</span>
              </div>
            </div>
          </div>
          
          <div className="auth-testimonial">
            <p>"BudgetPro m'a aidé à économiser 500€ par mois. Je recommande !"</p>
            <div className="auth-testimonial-author">
              <div className="auth-avatar">SM</div>
              <div>
                <strong>Sophie Martin</strong>
                <span>Utilisatrice depuis 2024</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Side - Form */}
        <div className="auth-form-container">
          <Card variant="glass" padding="large" className="auth-card">
            <div className="auth-card-header">
              <h2>Créer un compte</h2>
              <p>Étape {step} sur 2</p>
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
                      label="Prénom"
                      type="text"
                      name="firstName"
                      icon="fa-user"
                      placeholder="Jean"
                      value={formData.firstName}
                      onChange={handleChange}
                      required
                    />
                    <Input
                      label="Nom"
                      type="text"
                      name="lastName"
                      icon="fa-user"
                      placeholder="Dupont"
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
                    Continuer
                  </Button>
                </>
              )}

              {step === 2 && (
                <>
                  <Input
                    label="Email"
                    type="email"
                    name="email"
                    icon="fa-envelope"
                    placeholder="jean.dupont@email.com"
                    value={formData.email}
                    onChange={handleChange}
                    required
                    disabled={loading}
                  />

                  <div className="auth-password-section">
                    <Input
                      label="Mot de passe"
                      type="password"
                      name="password"
                      icon="fa-lock"
                      placeholder="••••••••"
                      value={formData.password}
                      onChange={handleChange}
                      required
                      disabled={loading}
                      hint="Min. 8 caractères, 1 lettre, 1 chiffre"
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
                          {passwordStrength > 0 ? strengthLabels[passwordStrength - 1] : 'Très faible'}
                        </span>
                      </div>
                    )}
                  </div>

                  <Input
                    label="Confirmer le mot de passe"
                    type="password"
                    name="confirmPassword"
                    icon="fa-lock"
                    placeholder="••••••••"
                    value={formData.confirmPassword}
                    onChange={handleChange}
                    required
                    disabled={loading}
                    success={formData.confirmPassword && formData.password === formData.confirmPassword ? 'Les mots de passe correspondent' : undefined}
                    error={formData.confirmPassword && formData.password !== formData.confirmPassword ? 'Les mots de passe ne correspondent pas' : undefined}
                  />

                  <label className="auth-terms">
                    <input type="checkbox" required />
                    <span>J'accepte les <a href="#">conditions d'utilisation</a> et la <a href="#">politique de confidentialité</a></span>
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
                    >
                      Créer mon compte
                    </Button>
                  </div>
                </>
              )}

              <p className="auth-switch">
                Déjà un compte ?{' '}
                <Link to="/login">Se connecter</Link>
              </p>
            </form>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default Register;
