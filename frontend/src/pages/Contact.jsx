import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import StaticHeader from '../components/StaticHeader';
import SEOHead from '../components/SEOHead';
import './StaticPages.css';
import './StaticPages-aurora.css';

const Contact = () => {
  const { t, i18n } = useTranslation();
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
    document.title = i18n.language === 'en' ? 'Contact - BudgetPro | Contact our team' : 'Contact - BudgetPro | Contactez notre équipe';
  }, [i18n.language]);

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
      title: t('contact.info.email'),
      description: i18n.language === 'en' ? 'Our team responds within 24h' : 'Notre équipe répond sous 24h',
      value: 'support@budgetpro.fr',
      link: 'mailto:support@budgetpro.fr'
    },
    {
      icon: 'fa-comments',
      title: i18n.language === 'en' ? 'Live Chat' : 'Chat en direct',
      description: i18n.language === 'en' ? 'Available Mon-Fri, 9am-6pm' : 'Disponible du lun-ven, 9h-18h',
      value: i18n.language === 'en' ? 'Open chat' : 'Ouvrir le chat',
      link: '#'
    },
    {
      icon: 'fa-phone',
      title: t('contact.info.phone'),
      description: i18n.language === 'en' ? 'For urgent requests' : 'Pour les demandes urgentes',
      value: '+33 1 23 45 67 89',
      link: 'tel:+33123456789'
    },
    {
      icon: 'fa-map-marker-alt',
      title: t('contact.info.address'),
      description: i18n.language === 'en' ? 'Headquarters' : 'Siège social',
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
      <SEOHead
        title={i18n.language === 'en' ? 'Contact Us - BudgetPro' : 'Contactez-nous - BudgetPro'}
        description={i18n.language === 'en' ? 'Contact the BudgetPro team. We are available to answer all your questions about budget management.' : 'Contactez l\'équipe BudgetPro. Nous sommes disponibles pour répondre à toutes vos questions sur la gestion de budget.'}
        path="/contact"
      />
      <StaticHeader />

      {/* Hero Section */}
      <section className="static-hero">
        <div className="container">
          <div className="hero-badge">
            <i className="fas fa-headset"></i>
            {t('contact.title')}
          </div>
          <h1>{i18n.language === 'en' ? "We're here to " : 'Nous sommes là pour '}<span className="gradient-text">{i18n.language === 'en' ? 'help you' : 'vous aider'}</span></h1>
          <p className="hero-subtitle">{t('contact.subtitle')}</p>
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
                  <a href="https://www.instagram.com/budgetprofr/" target="_blank" rel="noopener noreferrer" aria-label="Instagram">
                    <i className="fab fa-instagram"></i>
                  </a>
                  <a href="https://www.facebook.com/profile.php?id=61578298233209" target="_blank" rel="noopener noreferrer" aria-label="Facebook">
                    <i className="fab fa-facebook"></i>
                  </a>
                  <a href="https://www.youtube.com/channel/UCfCfhPl-7LQXWjHcIQwaE3Q" target="_blank" rel="noopener noreferrer" aria-label="YouTube">
                    <i className="fab fa-youtube"></i>
                  </a>
                  <a href="https://www.linkedin.com/company/budgetpro/" target="_blank" rel="noopener noreferrer" aria-label="LinkedIn">
                    <i className="fab fa-linkedin"></i>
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
