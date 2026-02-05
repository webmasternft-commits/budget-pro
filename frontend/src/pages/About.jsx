import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useTheme } from '../context/ThemeContext';
import './StaticPages.css';

const About = () => {
  const { isDark, toggleTheme } = useTheme();

  useEffect(() => {
    window.scrollTo(0, 0);
    document.title = 'À propos - BudgetPro | Notre Histoire et Mission';
  }, []);

  const team = [
    {
      name: 'Alexandre Dupont',
      role: 'CEO & Co-fondateur',
      avatar: 'AD',
      bio: 'Ancien directeur financier, passionné par la démocratisation de la gestion financière.',
      linkedin: '#'
    },
    {
      name: 'Sophie Martin',
      role: 'CTO & Co-fondatrice',
      avatar: 'SM',
      bio: '15 ans d\'expérience en développement. Ex-Google, spécialiste React et Node.js.',
      linkedin: '#'
    },
    {
      name: 'Thomas Bernard',
      role: 'Head of Product',
      avatar: 'TB',
      bio: 'Designer UX passionné par la création d\'expériences utilisateur intuitives.',
      linkedin: '#'
    },
    {
      name: 'Marie Lefebvre',
      role: 'Head of Marketing',
      avatar: 'ML',
      bio: 'Experte en growth marketing et acquisition client B2C.',
      linkedin: '#'
    }
  ];

  const values = [
    {
      icon: 'fa-heart',
      title: 'Simplicité',
      description: 'Nous croyons que la gestion financière doit être accessible à tous, sans jargon compliqué.'
    },
    {
      icon: 'fa-shield-alt',
      title: 'Sécurité',
      description: 'Vos données financières méritent la meilleure protection. Nous utilisons un chiffrement de niveau bancaire.'
    },
    {
      icon: 'fa-users',
      title: 'Communauté',
      description: 'Nous construisons BudgetPro avec nos utilisateurs, en écoutant leurs retours chaque jour.'
    },
    {
      icon: 'fa-lightbulb',
      title: 'Innovation',
      description: 'Nous repoussons les limites pour créer des outils financiers toujours plus intelligents.'
    }
  ];

  const milestones = [
    { year: '2024', event: 'Création de BudgetPro', description: 'Lancement de la première version beta' },
    { year: '2024', event: '10,000 utilisateurs', description: 'Cap franchi en seulement 3 mois' },
    { year: '2025', event: 'Levée de fonds Seed', description: '2M€ pour accélérer le développement' },
    { year: '2025', event: '50,000 utilisateurs', description: 'Communauté grandissante et engagée' },
    { year: '2026', event: 'Application mobile', description: 'Lancement sur iOS et Android' }
  ];

  return (
    <div className="static-page">
      {/* Header */}
      <header className="static-header">
        <div className="container">
          <div className="header-content">
            <Link to="/" className="logo">
              <i className="fas fa-chart-line"></i>
              <span>BudgetPro</span>
            </Link>
            <nav className="nav-menu">
              <Link to="/#features">Fonctionnalités</Link>
              <Link to="/#pricing">Tarifs</Link>
              <Link to="/about" className="active">À propos</Link>
              <Link to="/contact">Contact</Link>
            </nav>
            <div className="header-actions">
              <button className="btn-icon-landing" onClick={toggleTheme}>
                <i className={`fas fa-${isDark ? 'sun' : 'moon'}`}></i>
              </button>
              <Link to="/login" className="btn-secondary">Connexion</Link>
              <Link to="/register" className="btn-primary">Essai Gratuit</Link>
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="static-hero">
        <div className="container">
          <div className="hero-badge">
            <i className="fas fa-building"></i>
            À propos de nous
          </div>
          <h1>Notre mission : <span className="gradient-text">démocratiser</span> la gestion financière</h1>
          <p className="hero-subtitle">
            Nous croyons que chacun mérite les outils pour prendre le contrôle de ses finances. 
            BudgetPro est né de cette conviction et de notre passion pour la simplicité.
          </p>
        </div>
      </section>

      {/* Story Section */}
      <section className="content-section">
        <div className="container">
          <div className="two-column">
            <div className="column-text">
              <span className="section-badge">Notre histoire</span>
              <h2>De la frustration à la solution</h2>
              <p>
                En 2024, après des années à utiliser des tableurs Excel complexes et des applications 
                de budget peu intuitives, nous avons décidé de créer l'outil que nous aurions aimé avoir.
              </p>
              <p>
                BudgetPro est né dans un petit appartement parisien, avec une idée simple : 
                rendre la gestion budgétaire aussi facile que de consulter ses réseaux sociaux.
              </p>
              <p>
                Aujourd'hui, plus de <strong>50,000 utilisateurs</strong> nous font confiance pour 
                gérer leurs finances au quotidien. Et ce n'est que le début de l'aventure.
              </p>
            </div>
            <div className="column-image">
              <div className="image-placeholder about-image">
                <i className="fas fa-rocket"></i>
                <span>Innovation & Passion</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Values Section */}
      <section className="content-section bg-alt">
        <div className="container">
          <div className="section-header">
            <span className="section-badge">Nos valeurs</span>
            <h2>Ce qui nous guide au quotidien</h2>
            <p>Nos valeurs fondamentales définissent chaque décision que nous prenons</p>
          </div>
          <div className="values-grid">
            {values.map((value, index) => (
              <div className="value-card" key={index}>
                <div className="value-icon">
                  <i className={`fas ${value.icon}`}></i>
                </div>
                <h3>{value.title}</h3>
                <p>{value.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Timeline Section */}
      <section className="content-section">
        <div className="container">
          <div className="section-header">
            <span className="section-badge">Notre parcours</span>
            <h2>Les grandes étapes de BudgetPro</h2>
            <p>De l'idée à la réalité, découvrez notre évolution</p>
          </div>
          <div className="timeline">
            {milestones.map((milestone, index) => (
              <div className="timeline-item" key={index}>
                <div className="timeline-marker">
                  <span className="timeline-year">{milestone.year}</span>
                </div>
                <div className="timeline-content">
                  <h3>{milestone.event}</h3>
                  <p>{milestone.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Team Section */}
      <section className="content-section bg-alt">
        <div className="container">
          <div className="section-header">
            <span className="section-badge">L'équipe</span>
            <h2>Les visages derrière BudgetPro</h2>
            <p>Une équipe passionnée par la finance et la technologie</p>
          </div>
          <div className="team-grid">
            {team.map((member, index) => (
              <div className="team-card" key={index}>
                <div className="team-avatar">{member.avatar}</div>
                <h3>{member.name}</h3>
                <span className="team-role">{member.role}</span>
                <p>{member.bio}</p>
                <a href={member.linkedin} className="team-social" aria-label={`LinkedIn de ${member.name}`}>
                  <i className="fab fa-linkedin"></i>
                </a>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="content-section stats-banner">
        <div className="container">
          <div className="stats-row">
            <div className="stat-item">
              <div className="stat-number">50K+</div>
              <div className="stat-label">Utilisateurs actifs</div>
            </div>
            <div className="stat-item">
              <div className="stat-number">€2.5M</div>
              <div className="stat-label">Économies générées</div>
            </div>
            <div className="stat-item">
              <div className="stat-number">4.9/5</div>
              <div className="stat-label">Note moyenne</div>
            </div>
            <div className="stat-item">
              <div className="stat-number">15</div>
              <div className="stat-label">Employés passionnés</div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="static-cta">
        <div className="container">
          <h2>Rejoignez l'aventure BudgetPro</h2>
          <p>Découvrez comment des milliers de personnes reprennent le contrôle de leurs finances</p>
          <div className="cta-buttons">
            <Link to="/register" className="btn-primary btn-large">
              <i className="fas fa-rocket"></i>
              Commencer gratuitement
            </Link>
            <Link to="/careers" className="btn-secondary btn-large">
              <i className="fas fa-briefcase"></i>
              Nous rejoindre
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
              <Link to="/about">À propos</Link>
              <Link to="/careers">Carrières</Link>
              <Link to="/contact">Contact</Link>
              <Link to="/partners">Partenaires</Link>
            </div>
            <p className="footer-copyright">© 2026 BudgetPro. Tous droits réservés.</p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default About;
