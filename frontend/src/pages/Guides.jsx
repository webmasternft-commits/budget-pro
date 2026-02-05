import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useTheme } from '../context/ThemeContext';
import './StaticPages.css';
import './ResourcePages.css';

const Guides = () => {
  const { isDark, toggleTheme } = useTheme();
  const [selectedLevel, setSelectedLevel] = useState('all');

  useEffect(() => {
    window.scrollTo(0, 0);
    document.title = 'Guides - BudgetPro | Tutoriels et formations';
  }, []);

  const levels = [
    { id: 'all', name: 'Tous les niveaux' },
    { id: 'debutant', name: 'Débutant' },
    { id: 'intermediaire', name: 'Intermédiaire' },
    { id: 'avance', name: 'Avancé' }
  ];

  const featuredGuides = [
    {
      id: 1,
      title: 'Démarrer avec BudgetPro',
      description: 'Guide complet pour configurer votre compte et commencer à suivre vos finances en moins de 10 minutes.',
      icon: 'fa-rocket',
      level: 'debutant',
      duration: '10 min',
      chapters: 5,
      color: '#667eea'
    },
    {
      id: 2,
      title: 'Maîtriser les budgets',
      description: 'Apprenez à créer, gérer et optimiser vos budgets mensuels pour atteindre vos objectifs.',
      icon: 'fa-bullseye',
      level: 'intermediaire',
      duration: '20 min',
      chapters: 8,
      color: '#10b981'
    },
    {
      id: 3,
      title: 'Analyses avancées',
      description: 'Exploitez toute la puissance des statistiques pour comprendre et améliorer vos habitudes.',
      icon: 'fa-chart-bar',
      level: 'avance',
      duration: '30 min',
      chapters: 10,
      color: '#f59e0b'
    }
  ];

  const guides = [
    {
      id: 4,
      title: 'Créer votre premier budget',
      description: 'Étape par étape, apprenez à définir un budget réaliste adapté à vos revenus.',
      icon: 'fa-wallet',
      level: 'debutant',
      duration: '8 min',
      chapters: 4
    },
    {
      id: 5,
      title: 'Catégoriser vos dépenses',
      description: 'Organisez vos transactions avec un système de catégories efficace.',
      icon: 'fa-tags',
      level: 'debutant',
      duration: '6 min',
      chapters: 3
    },
    {
      id: 6,
      title: 'Définir des objectifs d\'épargne',
      description: 'Configurez et suivez vos objectifs pour économiser plus efficacement.',
      icon: 'fa-piggy-bank',
      level: 'debutant',
      duration: '7 min',
      chapters: 4
    },
    {
      id: 7,
      title: 'Importer vos relevés bancaires',
      description: 'Gagnez du temps en important automatiquement vos transactions.',
      icon: 'fa-file-import',
      level: 'intermediaire',
      duration: '10 min',
      chapters: 5
    },
    {
      id: 8,
      title: 'Gérer plusieurs comptes',
      description: 'Consolidez tous vos comptes bancaires dans une vue unifiée.',
      icon: 'fa-layer-group',
      level: 'intermediaire',
      duration: '12 min',
      chapters: 6
    },
    {
      id: 9,
      title: 'Alertes et notifications',
      description: 'Configurez des alertes intelligentes pour ne jamais dépasser vos budgets.',
      icon: 'fa-bell',
      level: 'intermediaire',
      duration: '8 min',
      chapters: 4
    },
    {
      id: 10,
      title: 'Exporter vos données',
      description: 'Exportez vos données en CSV ou PDF pour vos archives ou comptabilité.',
      icon: 'fa-file-export',
      level: 'intermediaire',
      duration: '5 min',
      chapters: 3
    },
    {
      id: 11,
      title: 'Utiliser l\'API BudgetPro',
      description: 'Intégrez BudgetPro à vos propres outils via notre API REST.',
      icon: 'fa-code',
      level: 'avance',
      duration: '25 min',
      chapters: 8
    },
    {
      id: 12,
      title: 'Automatisations avancées',
      description: 'Créez des règles automatiques pour catégoriser et gérer vos transactions.',
      icon: 'fa-magic',
      level: 'avance',
      duration: '15 min',
      chapters: 6
    }
  ];

  const filteredGuides = selectedLevel === 'all' 
    ? guides 
    : guides.filter(g => g.level === selectedLevel);

  const getLevelBadge = (level) => {
    const badges = {
      debutant: { label: 'Débutant', color: '#10b981' },
      intermediaire: { label: 'Intermédiaire', color: '#f59e0b' },
      avance: { label: 'Avancé', color: '#ef4444' }
    };
    return badges[level] || { label: level, color: '#6b7280' };
  };

  return (
    <div className="static-page resource-page">
      {/* Header */}
      <header className="static-header">
        <div className="container">
          <div className="header-content">
            <Link to="/" className="logo">
              <i className="fas fa-chart-line"></i>
              <span>BudgetPro</span>
            </Link>
            <nav className="nav-menu">
              <Link to="/">Accueil</Link>
              <Link to="/about">À propos</Link>
              <Link to="/contact">Contact</Link>
            </nav>
            <div className="header-actions">
              <button 
                className="btn-icon-landing" 
                onClick={toggleTheme}
                aria-label="Changer le thème"
              >
                <i className={`fas ${isDark ? 'fa-sun' : 'fa-moon'}`}></i>
              </button>
              <Link to="/login" className="btn-secondary">Connexion</Link>
              <Link to="/register" className="btn-primary">S'inscrire</Link>
            </div>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="resource-hero">
        <div className="container">
          <div className="resource-hero-content">
            <span className="hero-badge">
              <i className="fas fa-book-open"></i> Guides
            </span>
            <h1>Apprenez à maîtriser BudgetPro</h1>
            <p>
              Tutoriels pas à pas, vidéos et guides pratiques pour tirer le meilleur 
              parti de votre gestion financière.
            </p>
          </div>
        </div>
      </section>

      {/* Featured Guides */}
      <section className="featured-guides-section">
        <div className="container">
          <div className="section-header">
            <h2>Parcours recommandés</h2>
            <p>Commencez par ces guides essentiels selon votre niveau</p>
          </div>
          <div className="featured-guides-grid">
            {featuredGuides.map((guide) => (
              <div className="featured-guide-card" key={guide.id} style={{ '--accent-color': guide.color }}>
                <div className="guide-icon">
                  <i className={`fas ${guide.icon}`}></i>
                </div>
                <span className="guide-level" style={{ background: getLevelBadge(guide.level).color }}>
                  {getLevelBadge(guide.level).label}
                </span>
                <h3>{guide.title}</h3>
                <p>{guide.description}</p>
                <div className="guide-meta">
                  <span><i className="fas fa-clock"></i> {guide.duration}</span>
                  <span><i className="fas fa-list"></i> {guide.chapters} chapitres</span>
                </div>
                <button className="btn-primary">
                  Commencer <i className="fas fa-arrow-right"></i>
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Level Filter */}
      <section className="guides-filter-section">
        <div className="container">
          <div className="level-filter">
            {levels.map((level) => (
              <button
                key={level.id}
                className={`level-btn ${selectedLevel === level.id ? 'active' : ''}`}
                onClick={() => setSelectedLevel(level.id)}
              >
                {level.name}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* All Guides */}
      <section className="all-guides-section">
        <div className="container">
          <div className="section-header">
            <h2>Tous les guides</h2>
            <p>{filteredGuides.length} guide{filteredGuides.length > 1 ? 's' : ''} disponible{filteredGuides.length > 1 ? 's' : ''}</p>
          </div>
          <div className="guides-grid">
            {filteredGuides.map((guide) => (
              <div className="guide-card" key={guide.id}>
                <div className="guide-card-icon">
                  <i className={`fas ${guide.icon}`}></i>
                </div>
                <div className="guide-card-content">
                  <div className="guide-card-header">
                    <h3>{guide.title}</h3>
                    <span className="level-badge" style={{ background: getLevelBadge(guide.level).color }}>
                      {getLevelBadge(guide.level).label}
                    </span>
                  </div>
                  <p>{guide.description}</p>
                  <div className="guide-card-footer">
                    <div className="guide-stats">
                      <span><i className="fas fa-clock"></i> {guide.duration}</span>
                      <span><i className="fas fa-list"></i> {guide.chapters} chapitres</span>
                    </div>
                    <button className="btn-text">
                      Lire <i className="fas fa-arrow-right"></i>
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Video Section */}
      <section className="video-section">
        <div className="container">
          <div className="video-card">
            <div className="video-content">
              <span className="video-badge"><i className="fas fa-play-circle"></i> Vidéo</span>
              <h3>Tutoriel vidéo : Premiers pas avec BudgetPro</h3>
              <p>
                Regardez notre tutoriel complet de 15 minutes pour découvrir toutes 
                les fonctionnalités essentielles de BudgetPro.
              </p>
              <button className="btn-primary btn-large">
                <i className="fas fa-play"></i> Regarder la vidéo
              </button>
            </div>
            <div className="video-thumbnail">
              <div className="thumbnail-placeholder">
                <i className="fas fa-play-circle"></i>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Help CTA */}
      <section className="help-cta-section">
        <div className="container">
          <div className="help-cta">
            <i className="fas fa-question-circle"></i>
            <div>
              <h3>Besoin d'aide supplémentaire ?</h3>
              <p>Notre équipe support est disponible pour répondre à toutes vos questions.</p>
            </div>
            <Link to="/support" className="btn-secondary">
              <i className="fas fa-headset"></i> Contacter le support
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="static-footer">
        <div className="container">
          <div className="footer-content">
            <Link to="/" className="footer-logo">
              <i className="fas fa-chart-line"></i>
              <span>BudgetPro</span>
            </Link>
            <div className="footer-links">
              <Link to="/blog">Blog</Link>
              <Link to="/guides">Guides</Link>
              <Link to="/api">API</Link>
              <Link to="/support">Support</Link>
              <Link to="/contact">Contact</Link>
            </div>
            <p className="footer-copyright">© 2026 BudgetPro. Tous droits réservés.</p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Guides;
