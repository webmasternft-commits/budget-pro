import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { Button, Input, Card } from '../components/ui';
import './Auth.css';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await login({ email, password });
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Erreur de connexion');
    } finally {
      setLoading(false);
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
            <h1>Bienvenue</h1>
            <p>Connectez-vous pour accéder à votre tableau de bord et gérer vos finances en toute simplicité.</p>
            
            <div className="auth-features-list">
              <div className="auth-feature">
                <div className="auth-feature-icon">
                  <i className="fas fa-shield-alt"></i>
                </div>
                <div className="auth-feature-text">
                  <h3>Sécurisé</h3>
                  <p>Vos données sont chiffrées</p>
                </div>
              </div>
              <div className="auth-feature">
                <div className="auth-feature-icon">
                  <i className="fas fa-sync"></i>
                </div>
                <div className="auth-feature-text">
                  <h3>Synchronisé</h3>
                  <p>Accès partout, tout le temps</p>
                </div>
              </div>
              <div className="auth-feature">
                <div className="auth-feature-icon">
                  <i className="fas fa-chart-pie"></i>
                </div>
                <div className="auth-feature-text">
                  <h3>Analyses</h3>
                  <p>Visualisez vos dépenses</p>
                </div>
              </div>
            </div>
          </div>
          
          <div className="auth-branding-footer">
            <p>Rejoint par <strong>50,000+</strong> utilisateurs</p>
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
              <h2>Connexion</h2>
              <p>Entrez vos identifiants pour continuer</p>
            </div>

            <form onSubmit={handleSubmit} className="auth-form">
              {error && (
                <div className="auth-alert auth-alert-error">
                  <i className="fas fa-exclamation-circle"></i>
                  <span>{error}</span>
                </div>
              )}

              <Input
                label="Email"
                type="email"
                icon="fa-envelope"
                placeholder="votre@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                disabled={loading}
              />

              <Input
                label="Mot de passe"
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
                  <span>Se souvenir de moi</span>
                </label>
                <Link to="/forgot-password" className="auth-forgot">
                  Mot de passe oublié ?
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
                Se connecter
              </Button>

              <p className="auth-switch">
                Pas encore de compte ?{' '}
                <Link to="/register">Créer un compte</Link>
              </p>
            </form>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default Login;
