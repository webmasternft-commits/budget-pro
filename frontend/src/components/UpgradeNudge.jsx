import { Link } from 'react-router-dom';
import './UpgradeNudge.css';

const UpgradeNudge = ({ message, ctaLabel = "Commencer l'essai Pro (7 jours)", to = '/pricing', onClose }) => {
  if (!message) return null;

  return (
    <aside className="upgrade-nudge" role="status" aria-live="polite">
      <p>{message}</p>
      <div className="upgrade-nudge-actions">
        <Link to={to} className="upgrade-nudge-cta">
          {ctaLabel}
        </Link>
        {typeof onClose === 'function' && (
          <button type="button" className="upgrade-nudge-close" onClick={onClose} aria-label="Fermer">
            <i className="fas fa-times" aria-hidden="true"></i>
          </button>
        )}
      </div>
    </aside>
  );
};

export default UpgradeNudge;
