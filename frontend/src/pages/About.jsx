import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import StaticHeader from '../components/StaticHeader';
import SEOHead from '../components/SEOHead';
import './StaticPages.css';
import './StaticPages-aurora.css';

const About = () => {
  const { t, i18n } = useTranslation();
  
  useEffect(() => {
    window.scrollTo(0, 0);
    document.title = i18n.language === 'en' ? 'About - BudgetPro | Our Story and Mission' : 'À propos - BudgetPro | Notre Histoire et Mission';
  }, [i18n.language]);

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
      title: t('about.values.simplicity.title'),
      description: t('about.values.simplicity.description')
    },
    {
      icon: 'fa-shield-alt',
      title: t('about.values.security.title'),
      description: t('about.values.security.description')
    },
    {
      icon: 'fa-users',
      title: i18n.language === 'en' ? 'Community' : 'Communauté',
      description: i18n.language === 'en' ? 'We build BudgetPro with our users, listening to their feedback every day.' : 'Nous construisons BudgetPro avec nos utilisateurs, en écoutant leurs retours chaque jour.'
    },
    {
      icon: 'fa-lightbulb',
      title: t('about.values.innovation.title'),
      description: t('about.values.innovation.description')
    }
  ];

  const milestones = [
    { year: '2024', event: 'Création de BudgetPro', description: 'Lancement de la première version beta' },
    { year: '2024', event: 'Premiere communaute active', description: 'Adoption rapide des premiers utilisateurs' },
    { year: '2025', event: 'Levée de fonds Seed', description: '2M€ pour accélérer le développement' },
    { year: '2025', event: 'Communaute en forte croissance', description: 'Base utilisateurs grandissante et engagee' },
    { year: '2026', event: 'Application mobile', description: 'Lancement sur iOS et Android' }
  ];

  return (
    <div className="static-page">
      <SEOHead
        title={i18n.language === 'en' ? 'About - Our Story and Mission' : 'À propos - Notre Histoire et Mission'}
        description={i18n.language === 'en' ? 'Learn about BudgetPro, our mission to make budget management accessible to everyone, and our passionate team.' : 'Découvrez BudgetPro, notre mission de rendre la gestion de budget accessible à tous, et notre équipe passionnée.'}
        path="/about"
      />
      <StaticHeader />

      {/* Hero Section */}
      <section className="static-hero">
        <div className="container">
          <div className="hero-badge">
            <i className="fas fa-building"></i>
            {t('about.title')}
          </div>
          <h1>{i18n.language === 'en' ? 'Our mission: ' : 'Notre mission : '}<span className="gradient-text">{i18n.language === 'en' ? 'democratize' : 'démocratiser'}</span> {i18n.language === 'en' ? 'financial management' : 'la gestion financière'}</h1>
          <p className="hero-subtitle">{t('about.subtitle')}</p>
        </div>
      </section>

      {/* Story Section */}
      <section className="content-section">
        <div className="container">
          <div className="two-column">
            <div className="column-text">
              <span className="section-badge">{t('about.ourStory')}</span>
              <h2>{i18n.language === 'en' ? 'From frustration to solution' : 'De la frustration à la solution'}</h2>
              <p>{t('about.storyText')}</p>
              <p>
                {i18n.language === 'en' 
                  ? 'Today, users trust us every day to manage their finances. And this is only the beginning.'
                  : "Aujourd'hui, des utilisateurs nous font confiance chaque jour pour gerer leurs finances. Et ce n'est que le debut de l'aventure."}
              </p>
            </div>
            <div className="column-image">
              <div className="image-placeholder about-image">
                <i className="fas fa-rocket"></i>
                <span>{i18n.language === 'en' ? 'Innovation & Passion' : 'Innovation & Passion'}</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Values Section */}
      <section className="content-section bg-alt">
        <div className="container">
          <div className="section-header">
            <span className="section-badge">{t('about.ourValues')}</span>
            <h2>{i18n.language === 'en' ? 'What guides us every day' : 'Ce qui nous guide au quotidien'}</h2>
            <p>{i18n.language === 'en' ? 'Our core values define every decision we make' : 'Nos valeurs fondamentales définissent chaque décision que nous prenons'}</p>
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
              <div className="stat-number">Confidentiel</div>
              <div className="stat-label">Protection des donnees</div>
            </div>
            <div className="stat-item">
              <div className="stat-number">Rapide</div>
              <div className="stat-label">Mise en place en quelques minutes</div>
            </div>
            <div className="stat-item">
              <div className="stat-number">Souple</div>
              <div className="stat-label">Resiliation a tout moment</div>
            </div>
            <div className="stat-item">
              <div className="stat-number">FR + EN</div>
              <div className="stat-label">Experience bilingue disponible</div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="static-cta">
        <div className="container">
          <h2>{i18n.language === 'en' ? 'Join the BudgetPro adventure' : "Rejoignez l'aventure BudgetPro"}</h2>
          <p>{i18n.language === 'en' ? 'Discover how thousands of people take control of their finances' : 'Découvrez comment des milliers de personnes reprennent le contrôle de leurs finances'}</p>
          <div className="cta-buttons">
            <Link to="/register" className="btn-primary btn-large">
              <i className="fas fa-rocket"></i>
              {t('common.startFree')}
            </Link>
            <Link to="/careers" className="btn-secondary btn-large">
              <i className="fas fa-briefcase"></i>
              {i18n.language === 'en' ? 'Join us' : 'Nous rejoindre'}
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
