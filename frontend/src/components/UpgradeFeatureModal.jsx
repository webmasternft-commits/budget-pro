import { useEffect } from 'react';

const FEATURE_COPY = {
  'pro-experience': {
    title: 'Passez au plan Pro',
    subtitle: 'Débloquez les fonctionnalités avancées pour piloter votre budget sans friction.',
    points: [
      'Coach IA personnalisé et recommandations actionnables.',
      'Missions, badges et streak pour rester motivé chaque semaine.',
      'Import CSV bancaire et suivi avancé de votre progression.',
    ],
  },
  'coach-ai': {
    title: 'Débloquez le Coach IA',
    subtitle: 'Obtenez un plan d action concret, adapté à votre situation.',
    points: [
      'Plan personnalisé sur 14 jours.',
      'Priorisation claire des actions à fort impact.',
      'Conseils simples pour améliorer rapidement votre score.',
    ],
  },
  'missions-weekly': {
    title: 'Débloquez les missions hebdomadaires',
    subtitle: 'Passez à l action avec de petites tâches faciles à tenir.',
    points: [
      'Micro-actions guidées chaque semaine.',
      'Objectifs clairs pour mieux suivre dépenses et épargne.',
      'Progression visible pour garder le rythme.',
    ],
  },
  'badges-progression': {
    title: 'Débloquez badges et progression',
    subtitle: 'Transformez vos efforts en progression concrète et visible.',
    points: [
      'Badges à débloquer selon vos habitudes financières.',
      'Indicateurs de progression motivants.',
      'Vision claire des prochains paliers à atteindre.',
    ],
  },
  'streak-tracking': {
    title: 'Débloquez le suivi de streak',
    subtitle: 'Gardez une régularité qui fait la différence mois après mois.',
    points: [
      'Suivi quotidien et hebdomadaire de vos habitudes.',
      'Rappels visuels pour rester constant.',
      'Mesure simple de votre discipline financière.',
    ],
  },
};

const UpgradeFeatureModal = ({ isOpen, featureKey, onClose, onUpgrade }) => {
  useEffect(() => {
    if (!isOpen) return undefined;
    const onKeyDown = (event) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const copy = FEATURE_COPY[featureKey] || FEATURE_COPY['pro-experience'];

  return (
    <div className="upgrade-feature-modal-backdrop" role="presentation" onClick={onClose}>
      <section
        className="upgrade-feature-modal"
        role="dialog"
        aria-modal="true"
        aria-label={copy.title}
        onClick={(event) => event.stopPropagation()}
      >
        <button type="button" className="upgrade-feature-modal-close" onClick={onClose} aria-label="Fermer">
          <i className="fas fa-times" aria-hidden="true"></i>
        </button>

        <div className="upgrade-feature-modal-icon" aria-hidden="true">
          <i className="fas fa-lock"></i>
        </div>

        <h3>{copy.title}</h3>
        <p>{copy.subtitle}</p>

        <ul>
          {copy.points.map((point) => (
            <li key={point}>
              <i className="fas fa-check" aria-hidden="true"></i>
              <span>{point}</span>
            </li>
          ))}
        </ul>

        <div className="upgrade-feature-modal-actions">
          <button type="button" className="upgrade-feature-modal-btn primary" onClick={onUpgrade}>
            <i className="fas fa-rocket" aria-hidden="true"></i>
            Commencer l'essai Pro (7 jours)
          </button>
          <button type="button" className="upgrade-feature-modal-btn secondary" onClick={onClose}>
            Plus tard
          </button>
        </div>
      </section>
    </div>
  );
};

export default UpgradeFeatureModal;
