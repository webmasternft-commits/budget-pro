import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useTheme } from '../context/ThemeContext';
import './StaticPages.css';

const Contact = () => {
  const { isDark, toggleTheme } = useTheme();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: 'general',
    message: ''
  });
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    window.scrollTo(0, 0);
    document.title = 'Contact - BudgetPro | Contactez notre équipe';
  }, []);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      // Simulation d'envoi (à connecter à votre backend)
      await new Promise(resolve => setTimeout(resolve, 1500));
      setSuccess(true);
      setFormData({ name: '', email: '', subject: 'general', message: '' });
    } catch (err) {
      setError('Une erreur est survenue. Veuillez réessayer.');
    } finally {
      setLoading(false);
    }
  };

  const contactMethods = [
    {
      icon: 'fa-envelope',
      title: 'Email',
      description: 'Notre équipe répond sous 24h',
      value: 'support@budgetpro.fr',
      link: 'mailto:support@budgetpro.fr'
    },
    {
      icon: 'fa-comments',
      title: 'Chat en direct',
      description: 'Disponible du lun-ven, 9h-18h',
      value: 'Ouvrir le chat',
      link: '#'
    },
    {
      icon: 'fa-phone',
      title: 'Téléphone',
      description: 'Pour les demandes urgentes',
      value: '+33 1 23 45 67 89',
      link: 'tel:+33123456789'
    },
    {
      icon: 'fa-map-marker-alt',
      title: 'Adresse',
      description: 'Siège social',
      value: '42 rue de la Finance, 75001 Paris',
      link: 'https://maps.google.com'
    }
  ];

  const faqs = [
    {
      question: 'Quel est le délai de réponse ?',
      answer: 'Nous nous engageons à répondre dans les 24 heures ouvrées.'
    },
    {
      question: 'Comment signaler un bug ?',
      answer: 'Utilisez le formulaire avec le sujet "Support technique" ou envoyez un email à support@budgetpro.fr'
    },
    {
      question: 'Puis-je demander une démo ?',
      answer: 'Bien sûr ! Sélectionnez "Demande de démo" dans le formulaire et nous vous recontacterons.'
    }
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
              <Link to="/about">À propos</Link>
              <Link to="/contact" className="active">Contact</Link>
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
            <i className="fas fa-headset"></i>
            Contactez-nous
          </div>
          <h1>Nous sommes là pour <span className="gradient-text">vous aider</span></h1>
          <p className="hero-subtitle">
            Une question, un problème ou une suggestion ? Notre équipe est à votre écoute 
            pour vous accompagner dans votre gestion financière.
          </p>
        </div>
      </section>

      {/* Contact Methods */}
      <section className="content-section">
        <div className="container">
          <div className="contact-methods-grid">
            {contactMethods.map((method, index) => (
              <a href={method.link} className="contact-method-card" key={index}>
                <div className="contact-icon">
                  <i className={`fas ${method.icon}`}></i>
                </div>
                <h3>{method.title}</h3>
                <p className="contact-description">{method.description}</p>
                <span className="contact-value">{method.value}</span>
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* Contact Form */}
      <section className="content-section bg-alt">
        <div className="container">
          <div className="contact-layout">
            <div className="contact-form-container">
              <div className="section-header left-align">
                <span className="section-badge">Formulaire</span>
                <h2>Envoyez-nous un message</h2>
                <p>Remplissez le formulaire ci-dessous et nous vous répondrons rapidement</p>
              </div>

              {success ? (
                <div className="success-message">
                  <div className="success-icon">
                    <i className="fas fa-check-circle"></i>
                  </div>
                  <h3>Message envoyé !</h3>
                  <p>Merci pour votre message. Notre équipe vous répondra dans les plus brefs délais.</p>
                  <button 
                    className="btn-primary"
                    onClick={() => setSuccess(false)}
                  >
                    Envoyer un autre message
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="contact-form">
                  {error && (
                    <div className="form-error">
                      <i className="fas fa-exclamation-circle"></i>
                      {error}
                    </div>
                  )}

                  <div className="form-row">
                    <div className="form-group">
                      <label htmlFor="name">Nom complet *</label>
                      <input
                        type="text"
                        id="name"
                        name="name"
                        value={formData.name}
                        onChange={handleChange}
                        placeholder="Jean Dupont"
                        required
                        disabled={loading}
                      />
                    </div>
                    <div className="form-group">
                      <label htmlFor="email">Email *</label>
                      <input
                        type="email"
                        id="email"
                        name="email"
                        value={formData.email}
                        onChange={handleChange}
                        placeholder="jean.dupont@email.com"
                        required
                        disabled={loading}
                      />
                    </div>
                  </div>

                  <div className="form-group">
                    <label htmlFor="subject">Sujet *</label>
                    <select
                      id="subject"
                      name="subject"
                      value={formData.subject}
                      onChange={handleChange}
                      required
                      disabled={loading}
                    >
                      <option value="general">Question générale</option>
                      <option value="support">Support technique</option>
                      <option value="billing">Facturation</option>
                      <option value="partnership">Partenariat</option>
                      <option value="press">Presse / Média</option>
                      <option value="demo">Demande de démo</option>
                      <option value="other">Autre</option>
                    </select>
                  </div>

                  <div className="form-group">
                    <label htmlFor="message">Message *</label>
                    <textarea
                      id="message"
                      name="message"
                      value={formData.message}
                      onChange={handleChange}
                      placeholder="Décrivez votre demande en détail..."
                      rows="6"
                      required
                      disabled={loading}
                    ></textarea>
                  </div>

                  <button 
                    type="submit" 
                    className="btn-primary btn-large"
                    disabled={loading}
                  >
                    {loading ? (
                      <>
                        <i className="fas fa-spinner fa-spin"></i>
                        Envoi en cours...
                      </>
                    ) : (
                      <>
                        <i className="fas fa-paper-plane"></i>
                        Envoyer le message
                      </>
                    )}
                  </button>
                </form>
              )}
            </div>

            <div className="contact-sidebar">
              <div className="faq-mini">
                <h3><i className="fas fa-question-circle"></i> Questions fréquentes</h3>
                {faqs.map((faq, index) => (
                  <div className="faq-mini-item" key={index}>
                    <h4>{faq.question}</h4>
                    <p>{faq.answer}</p>
                  </div>
                ))}
              </div>

              <div className="social-contact">
                <h3>Suivez-nous</h3>
                <div className="social-links-contact">
                  <a href="https://twitter.com/budgetpro" target="_blank" rel="noopener noreferrer" aria-label="Twitter">
                    <i className="fab fa-twitter"></i>
                  </a>
                  <a href="https://facebook.com/budgetpro" target="_blank" rel="noopener noreferrer" aria-label="Facebook">
                    <i className="fab fa-facebook"></i>
                  </a>
                  <a href="https://linkedin.com/company/budgetpro" target="_blank" rel="noopener noreferrer" aria-label="LinkedIn">
                    <i className="fab fa-linkedin"></i>
                  </a>
                  <a href="https://instagram.com/budgetpro" target="_blank" rel="noopener noreferrer" aria-label="Instagram">
                    <i className="fab fa-instagram"></i>
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Map Section */}
      <section className="content-section map-section">
        <div className="container">
          <div className="section-header">
            <span className="section-badge">Localisation</span>
            <h2>Venez nous rendre visite</h2>
            <p>Nos bureaux sont situés au cœur de Paris</p>
          </div>
          <div className="map-placeholder">
            <i className="fas fa-map-marked-alt"></i>
            <p>42 rue de la Finance, 75001 Paris, France</p>
            <a 
              href="https://maps.google.com/?q=42+rue+de+la+Finance+75001+Paris" 
              target="_blank" 
              rel="noopener noreferrer"
              className="btn-secondary"
            >
              <i className="fas fa-external-link-alt"></i>
              Ouvrir dans Google Maps
            </a>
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

export default Contact;
