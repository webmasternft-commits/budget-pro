import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useTheme } from '../context/ThemeContext';
import './StaticPages.css';

const Careers = () => {
  const { isDark, toggleTheme } = useTheme();
  const [selectedDepartment, setSelectedDepartment] = useState('all');

  useEffect(() => {
    window.scrollTo(0, 0);
    document.title = 'Carrières - BudgetPro | Rejoignez notre équipe';
  }, []);

  const benefits = [
    { icon: 'fa-home', title: 'Télétravail flexible', description: 'Travaillez d\'où vous voulez, quand vous voulez' },
    { icon: 'fa-euro-sign', title: 'Salaire compétitif', description: 'Rémunération au-dessus du marché + BSPCE' },
    { icon: 'fa-laptop', title: 'Équipement premium', description: 'MacBook Pro, écran 4K, tout ce qu\'il vous faut' },
    { icon: 'fa-graduation-cap', title: 'Formation continue', description: '1000€/an pour vous former et progresser' },
    { icon: 'fa-heartbeat', title: 'Mutuelle Alan', description: 'Couverture santé premium pour vous et votre famille' },
    { icon: 'fa-plane', title: '6 semaines de congés', description: 'Pour se ressourcer et revenir plus créatif' },
    { icon: 'fa-utensils', title: 'Tickets restaurant', description: 'Carte Swile avec 10€/jour travaillé' },
    { icon: 'fa-users', title: 'Team buildings', description: 'Séminaires et événements d\'équipe réguliers' }
  ];

  const jobs = [
    {
      id: 1,
      title: 'Senior Frontend Developer',
      department: 'Engineering',
      location: 'Paris / Remote',
      type: 'CDI',
      salary: '55K - 75K €',
      description: 'Rejoignez notre équipe frontend pour créer des interfaces utilisateur exceptionnelles avec React.',
      requirements: ['5+ ans d\'expérience React', 'TypeScript', 'Tests unitaires', 'Accessibilité web']
    },
    {
      id: 2,
      title: 'Backend Developer Node.js',
      department: 'Engineering',
      location: 'Paris / Remote',
      type: 'CDI',
      salary: '50K - 70K €',
      description: 'Développez des APIs robustes et scalables pour notre plateforme.',
      requirements: ['4+ ans Node.js/Express', 'PostgreSQL', 'Architecture microservices', 'Docker']
    },
    {
      id: 3,
      title: 'Product Designer',
      department: 'Design',
      location: 'Paris / Remote',
      type: 'CDI',
      salary: '45K - 60K €',
      description: 'Concevez des expériences utilisateur qui simplifient la gestion financière.',
      requirements: ['3+ ans UX/UI', 'Figma expert', 'Design system', 'User research']
    },
    {
      id: 4,
      title: 'Growth Marketing Manager',
      department: 'Marketing',
      location: 'Paris',
      type: 'CDI',
      salary: '45K - 60K €',
      description: 'Pilotez notre stratégie d\'acquisition et de croissance.',
      requirements: ['4+ ans en growth', 'SEO/SEA', 'Analytics', 'Content marketing']
    },
    {
      id: 5,
      title: 'Customer Success Manager',
      department: 'Support',
      location: 'Paris / Remote',
      type: 'CDI',
      salary: '38K - 48K €',
      description: 'Accompagnez nos utilisateurs vers le succès et la fidélisation.',
      requirements: ['2+ ans en support B2C', 'Empathie', 'Résolution de problèmes', 'Intercom']
    },
    {
      id: 6,
      title: 'Data Analyst',
      department: 'Data',
      location: 'Paris / Remote',
      type: 'CDI',
      salary: '45K - 58K €',
      description: 'Transformez nos données en insights actionnables pour l\'équipe.',
      requirements: ['3+ ans data analyst', 'SQL avancé', 'Python/R', 'Visualisation (Metabase, Tableau)']
    },
    {
      id: 7,
      title: 'Stage - Développeur Full Stack',
      department: 'Engineering',
      location: 'Paris',
      type: 'Stage (6 mois)',
      salary: '1200€ - 1500€/mois',
      description: 'Apprenez aux côtés de notre équipe tech sur des projets concrets.',
      requirements: ['Bac+4/5 en informatique', 'JavaScript/React', 'Curiosité', 'Autonomie']
    }
  ];

  const departments = ['all', 'Engineering', 'Design', 'Marketing', 'Support', 'Data'];

  const filteredJobs = selectedDepartment === 'all' 
    ? jobs 
    : jobs.filter(job => job.department === selectedDepartment);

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
              <Link to="/about">À propos</Link>
              <Link to="/careers" className="active">Carrières</Link>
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
      <section className="static-hero careers-hero">
        <div className="container">
          <div className="hero-badge">
            <i className="fas fa-briefcase"></i>
            Rejoignez-nous
          </div>
          <h1>Construisez l'avenir de la <span className="gradient-text">finance personnelle</span></h1>
          <p className="hero-subtitle">
            Nous recherchons des talents passionnés pour révolutionner la façon dont 
            les gens gèrent leur argent. Rejoignez une équipe ambitieuse et bienveillante.
          </p>
          <div className="hero-cta">
            <a href="#jobs" className="btn-primary btn-large">
              <i className="fas fa-search"></i>
              Voir les offres ({jobs.length})
            </a>
          </div>
        </div>
      </section>

      {/* Why Join Us */}
      <section className="content-section">
        <div className="container">
          <div className="section-header">
            <span className="section-badge">Pourquoi nous rejoindre ?</span>
            <h2>Plus qu'un job, une aventure</h2>
            <p>Découvrez les avantages de rejoindre l'équipe BudgetPro</p>
          </div>
          <div className="benefits-grid">
            {benefits.map((benefit, index) => (
              <div className="benefit-card" key={index}>
                <div className="benefit-icon">
                  <i className={`fas ${benefit.icon}`}></i>
                </div>
                <h3>{benefit.title}</h3>
                <p>{benefit.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Culture Section */}
      <section className="content-section bg-alt">
        <div className="container">
          <div className="two-column">
            <div className="column-text">
              <span className="section-badge">Notre culture</span>
              <h2>Une équipe où il fait bon travailler</h2>
              <p>
                Chez BudgetPro, nous croyons que les meilleures idées naissent dans un 
                environnement de confiance et de bienveillance.
              </p>
              <ul className="culture-list">
                <li><i className="fas fa-check"></i> Communication transparente à tous les niveaux</li>
                <li><i className="fas fa-check"></i> Autonomie et responsabilité</li>
                <li><i className="fas fa-check"></i> Feedback continu et constructif</li>
                <li><i className="fas fa-check"></i> Équilibre vie pro / vie perso respecté</li>
                <li><i className="fas fa-check"></i> Diversité et inclusion</li>
              </ul>
            </div>
            <div className="column-image">
              <div className="image-placeholder culture-image">
                <i className="fas fa-users"></i>
                <span>Équipe BudgetPro</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Jobs Section */}
      <section id="jobs" className="content-section">
        <div className="container">
          <div className="section-header">
            <span className="section-badge">Nos offres</span>
            <h2>Trouvez votre prochaine opportunité</h2>
            <p>{jobs.length} postes ouverts actuellement</p>
          </div>

          {/* Department Filter */}
          <div className="jobs-filter">
            {departments.map((dept) => (
              <button 
                key={dept}
                className={`filter-btn ${selectedDepartment === dept ? 'active' : ''}`}
                onClick={() => setSelectedDepartment(dept)}
              >
                {dept === 'all' ? 'Tous les postes' : dept}
              </button>
            ))}
          </div>

          {/* Jobs List */}
          <div className="jobs-list">
            {filteredJobs.map((job) => (
              <div className="job-card" key={job.id}>
                <div className="job-header">
                  <div>
                    <h3>{job.title}</h3>
                    <div className="job-meta">
                      <span><i className="fas fa-building"></i> {job.department}</span>
                      <span><i className="fas fa-map-marker-alt"></i> {job.location}</span>
                      <span><i className="fas fa-clock"></i> {job.type}</span>
                      <span><i className="fas fa-euro-sign"></i> {job.salary}</span>
                    </div>
                  </div>
                  <button className="btn-primary">
                    Postuler
                    <i className="fas fa-arrow-right"></i>
                  </button>
                </div>
                <p className="job-description">{job.description}</p>
                <div className="job-requirements">
                  {job.requirements.map((req, index) => (
                    <span className="requirement-tag" key={index}>{req}</span>
                  ))}
                </div>
              </div>
            ))}
          </div>

          {filteredJobs.length === 0 && (
            <div className="no-jobs">
              <i className="fas fa-search"></i>
              <p>Aucune offre dans ce département pour le moment.</p>
              <button 
                className="btn-secondary"
                onClick={() => setSelectedDepartment('all')}
              >
                Voir toutes les offres
              </button>
            </div>
          )}
        </div>
      </section>

      {/* Spontaneous Application */}
      <section className="static-cta">
        <div className="container">
          <h2>Vous ne trouvez pas votre bonheur ?</h2>
          <p>Envoyez-nous une candidature spontanée, nous sommes toujours à la recherche de talents</p>
          <div className="cta-buttons">
            <a href="mailto:contact@budgetpro.fr" className="btn-primary btn-large">
              <i className="fas fa-paper-plane"></i>
              Candidature spontanée
            </a>
            <Link to="/contact" className="btn-secondary btn-large">
              <i className="fas fa-comments"></i>
              Nous contacter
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

export default Careers;
