import { useEffect, useState } from 'react';
import { scoreService } from '../services/scoreService';
import { unwrapApiPayload } from '../services/api';
import GamificationPanel from './GamificationPanel';
import CoachPanel from './CoachPanel';
import FreelanceHealthScore from './FreelanceHealthScore';
import { useAuth } from '../context/AuthContext';

const ScoreGapModule = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [payload, setPayload] = useState(null);

  const loadCurrentScore = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await scoreService.getCurrent();
      setPayload(unwrapApiPayload(response));
    } catch (err) {
      setError(err.response?.data?.error || 'Impossible de charger le score.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCurrentScore();
  }, []);

  if (loading) {
    return (
      <div className="financial-health">
        <div className="section-header-pro">
          <h3><i className="fas fa-heartbeat"></i> Score BudgetPro</h3>
        </div>
        <p>Chargement du score...</p>
      </div>
    );
  }

  if (error || !payload) {
    return (
      <div className="financial-health">
        <div className="section-header-pro">
          <h3><i className="fas fa-heartbeat"></i> Score BudgetPro</h3>
        </div>
        <p>{error || 'Données indisponibles.'}</p>
      </div>
    );
  }

  const { score, gap, warnings = [], new_badges: newBadges = [] } = payload;

  return (
    <div className="financial-health">
      <div className="section-header-pro">
        <h3><i className="fas fa-heartbeat"></i> Score BudgetPro</h3>
        <button className="btn-add-goal" onClick={loadCurrentScore}>
          <i className="fas fa-sync"></i> Recalculer
        </button>
      </div>
      <FreelanceHealthScore userId={String(user?.id || '')} />
      <div className="health-advice">
        <strong>Gap potentiel:</strong> +{gap.potential_savings_per_month}€/mois, score potentiel {gap.potential_score}/100.
      </div>
      {warnings.length > 0 && (
        <div className="health-advice">
          {warnings.map((warning, index) => <p key={index}>{warning}</p>)}
        </div>
      )}
      <CoachPanel levelName={score.level_name} />
      <GamificationPanel score={score} gap={gap} initialNewBadges={newBadges} />
    </div>
  );
};

export default ScoreGapModule;
