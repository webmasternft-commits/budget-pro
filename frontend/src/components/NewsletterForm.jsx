import { useState } from 'react';
import api from '../services/api';
import './NewsletterForm.css';

const NewsletterForm = ({ source = 'blog', variant = 'default' }) => {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState(null); // 'success' | 'error'
  const [message, setMessage] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || loading) return;

    setLoading(true);
    setStatus(null);

    try {
      const res = await api.post('/newsletter/subscribe', { email, source });
      setStatus('success');
      setMessage(res.data?.message || 'Inscription réussie !');
      setEmail('');
    } catch (err) {
      setStatus('error');
      setMessage(err.response?.data?.message || 'Erreur, veuillez réessayer.');
    } finally {
      setLoading(false);
    }
  };

  if (status === 'success') {
    return (
      <div className={`newsletter-form newsletter-form--${variant}`}>
        <div className="newsletter-success">
          <i className="fas fa-check-circle"></i>
          <p>{message}</p>
        </div>
      </div>
    );
  }

  return (
    <div className={`newsletter-form newsletter-form--${variant}`}>
      <div className="newsletter-header">
        <i className="fas fa-envelope-open-text"></i>
        <div>
          <h4>Conseils budget gratuits</h4>
          <p>Recevez nos meilleurs conseils pour gérer votre budget</p>
        </div>
      </div>
      <form onSubmit={handleSubmit} className="newsletter-input-group">
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="votre@email.com"
          required
          disabled={loading}
          className="newsletter-input"
        />
        <button type="submit" disabled={loading} className="newsletter-btn">
          {loading ? (
            <i className="fas fa-spinner fa-spin"></i>
          ) : (
            <>
              <i className="fas fa-paper-plane"></i>
              <span>S'inscrire</span>
            </>
          )}
        </button>
      </form>
      {status === 'error' && (
        <p className="newsletter-error">{message}</p>
      )}
      <p className="newsletter-disclaimer">
        <i className="fas fa-lock"></i> Pas de spam. Désinscription en 1 clic.
      </p>
    </div>
  );
};

export default NewsletterForm;
