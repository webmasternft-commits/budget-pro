import { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useSubscription } from '../context/SubscriptionContext';
import FEATURE_FLAGS from '../config/featureFlags';
import './Sidebar.css';

const Sidebar = ({ 
  activeSection, 
  onSectionChange, 
  onExport,
  isMobileMenuOpen,
  setIsMobileMenuOpen,
  showUpgradeEntryPoint = false,
}) => {
  const { user, logout } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const { plan, isActive, planName } = useSubscription();
  const location = useLocation();
  const navigate = useNavigate();
  const [isCollapsed, setIsCollapsed] = useState(false);

  // Fermer le menu mobile quand on change de section
  useEffect(() => {
    if (isMobileMenuOpen) {
      setIsMobileMenuOpen(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeSection]);

  const hasPaidPlan = Boolean(plan) && isActive;
  const hasEnterprise = plan === 'pro';

  const menuItems = [
    {
      id: 'budget',
      icon: 'fa-wallet',
      label: 'Mon Budget',
      description: 'Gérer revenus et dépenses',
    },
    {
      id: 'charts',
      icon: 'fa-chart-pie',
      label: 'Graphiques',
      description: 'Visualiser vos données',
    },
    {
      id: 'statistics',
      icon: 'fa-chart-bar',
      label: 'Statistiques',
      description: 'Analyses annuelles',
    },
    {
      id: 'clients',
      icon: 'fa-users',
      label: 'Clients',
      description: 'Suivi revenus et paiements',
    },
    {
      id: 'charges-calendar',
      icon: 'fa-calendar-check',
      label: 'Charges',
      description: 'Échéances obligatoires freelance',
    },
  ];

  // Items Pro
  const proItems = [
    {
      id: 'pro-features',
      icon: 'fa-crown',
      label: 'Fonctionnalités Pro',
      description: 'Outils avancés',
      isPro: true,
    },
    {
      id: 'coach-ai',
      icon: 'fa-brain',
      label: 'Coach IA personnalisé',
      description: 'Plan d action sur 14 jours',
      isPro: true,
      enabled: FEATURE_FLAGS.COACH_ENABLED,
    },
    {
      id: 'missions-weekly',
      icon: 'fa-bolt',
      label: 'Missions hebdomadaires',
      description: 'Micro-actions chaque semaine',
      isPro: true,
      enabled: FEATURE_FLAGS.GAMIFICATION_ENABLED,
    },
    {
      id: 'badges-progression',
      icon: 'fa-medal',
      label: 'Badges & progression',
      description: 'Suivre vos déblocages',
      isPro: true,
      enabled: FEATURE_FLAGS.GAMIFICATION_ENABLED,
    },
    {
      id: 'streak-tracking',
      icon: 'fa-fire',
      label: 'Streak & suivi',
      description: 'Régularité jour après jour',
      isPro: true,
      enabled: FEATURE_FLAGS.GAMIFICATION_ENABLED,
    },
  ];

  // Items Enterprise
  const enterpriseItems = [
    {
      id: 'enterprise-features',
      icon: 'fa-briefcase',
      label: 'Espace Entreprise',
      description: 'Outils indépendants',
      isEnterprise: true,
    },
  ];

  const handleItemClick = (item) => {
    if (item.link) {
      navigate(item.link);
    } else {
      onSectionChange(item.id);
    }
    if (isMobileMenuOpen) {
      setIsMobileMenuOpen(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const getPlanIcon = () => {
    if (plan === 'pro') return 'fa-crown';
    if (plan === 'essential') return 'fa-wallet';
    return 'fa-lock';
  };

  const getPlanColor = () => {
    if (plan === 'pro') return 'enterprise';
    if (plan === 'essential') return 'pro';
    return 'locked';
  };

  return (
    <>
      {/* Overlay mobile */}
      {isMobileMenuOpen && (
        <div 
          className="sidebar-overlay" 
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}

      <aside className={`sidebar ${isCollapsed ? 'collapsed' : ''} ${isMobileMenuOpen ? 'mobile-open' : ''}`}>
        {/* Logo */}
        <div className="sidebar-header">
          <Link to="/" className="sidebar-logo">
            <div className="logo-icon">
              <i className="fas fa-chart-line"></i>
            </div>
            {!isCollapsed && <span className="logo-text">BudgetPro</span>}
          </Link>
          <button 
            className="btn-collapse desktop-only"
            onClick={() => setIsCollapsed(!isCollapsed)}
            title={isCollapsed ? 'Étendre' : 'Réduire'}
          >
            <i className={`fas fa-chevron-${isCollapsed ? 'right' : 'left'}`}></i>
          </button>
          <button 
            className="btn-close-mobile mobile-only"
            onClick={() => setIsMobileMenuOpen(false)}
          >
            <i className="fas fa-times"></i>
          </button>
        </div>

        {/* User Profile */}
        <div className="sidebar-profile">
          <div className="profile-avatar">
            {user?.firstName?.[0]}{user?.lastName?.[0]}
          </div>
          {!isCollapsed && (
            <div className="profile-info">
              <span className="profile-name">{user?.firstName} {user?.lastName}</span>
              {/* Le badge du plan suffit : un second badge "Pro" était redondant
                  (et trompeur pour les abonnés Essentiel) */}
              <span className={`profile-plan ${getPlanColor()}`}>
                <i className={`fas ${getPlanIcon()}`}></i>
                {planName}
              </span>
            </div>
          )}
        </div>

        {/* Navigation */}
        <nav className="sidebar-nav">
          <div className="nav-section">
            {!isCollapsed && <span className="nav-section-title">Principal</span>}
            {menuItems.map(item => (
              <button
                key={item.id}
                className={`nav-item ${activeSection === item.id ? 'active' : ''}`}
                onClick={() => handleItemClick(item)}
                title={isCollapsed ? item.label : ''}
              >
                <i className={`fas ${item.icon}`}></i>
                {!isCollapsed && (
                  <div className="nav-item-content">
                    <span className="nav-item-label">{item.label}</span>
                    <span className="nav-item-desc">{item.description}</span>
                  </div>
                )}
              </button>
            ))}
          </div>

          {/* Pro Features */}
          {hasPaidPlan && (
            <div className="nav-section">
              {!isCollapsed && <span className="nav-section-title">Pro</span>}
              {proItems.filter((item) => item.enabled !== false).map(item => (
                <button
                  key={item.id}
                  className={`nav-item pro ${activeSection === item.id ? 'active' : ''}`}
                  onClick={() => handleItemClick(item)}
                  title={isCollapsed ? item.label : ''}
                >
                  <i className={`fas ${item.icon}`}></i>
                  {!isCollapsed && (
                    <div className="nav-item-content">
                      <span className="nav-item-label">{item.label}</span>
                      <span className="nav-item-desc">{item.description}</span>
                    </div>
                  )}
                </button>
              ))}
            </div>
          )}

          {/* Enterprise Features */}
          {hasEnterprise && (
            <div className="nav-section">
              {!isCollapsed && <span className="nav-section-title">Entreprise</span>}
              {enterpriseItems.map(item => (
                <button
                  key={item.id}
                  className={`nav-item enterprise ${activeSection === item.id ? 'active' : ''}`}
                  onClick={() => handleItemClick(item)}
                  title={isCollapsed ? item.label : ''}
                >
                  <i className={`fas ${item.icon}`}></i>
                  {!isCollapsed && (
                    <div className="nav-item-content">
                      <span className="nav-item-label">{item.label}</span>
                      <span className="nav-item-desc">{item.description}</span>
                    </div>
                  )}
                </button>
              ))}
            </div>
          )}

          {/* Actions */}
          <div className="nav-section">
            {!isCollapsed && <span className="nav-section-title">Actions</span>}
            {showUpgradeEntryPoint && (
              <button
                className="nav-item nav-item-upgrade"
                onClick={() => navigate('/pricing')}
                title={isCollapsed ? 'Activer un abonnement' : ''}
              >
                <i className="fas fa-rocket"></i>
                {!isCollapsed && (
                  <div className="nav-item-content">
                    <span className="nav-item-label">Activer mon abonnement</span>
                    <span className="nav-item-desc">Débloquer toutes les fonctionnalités</span>
                  </div>
                )}
              </button>
            )}
            <button
              className="nav-item"
              onClick={() => onExport && onExport()}
              title={isCollapsed ? 'Exporter' : ''}
            >
              <i className="fas fa-download"></i>
              {!isCollapsed && (
                <div className="nav-item-content">
                  <span className="nav-item-label">Exporter</span>
                  <span className="nav-item-desc">PDF, CSV, JSON</span>
                </div>
              )}
            </button>
          </div>
        </nav>

        {/* Footer */}
        <div className="sidebar-footer">
          <button 
            className="nav-item"
            onClick={toggleTheme}
            title={isCollapsed ? (isDark ? 'Mode clair' : 'Mode sombre') : ''}
          >
            <i className={`fas fa-${isDark ? 'sun' : 'moon'}`}></i>
            {!isCollapsed && (
              <span className="nav-item-label">{isDark ? 'Mode clair' : 'Mode sombre'}</span>
            )}
          </button>
          <button 
            className="nav-item logout"
            onClick={handleLogout}
            title={isCollapsed ? 'Déconnexion' : ''}
          >
            <i className="fas fa-sign-out-alt"></i>
            {!isCollapsed && <span className="nav-item-label">Déconnexion</span>}
          </button>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
