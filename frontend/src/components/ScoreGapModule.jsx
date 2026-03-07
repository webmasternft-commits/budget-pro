import { useEffect, useState } from 'react';
import { scoreService } from '../services/scoreService';
import { unwrapApiPayload } from '../services/api';
import TigerMascot from './TigerMascot';
import { scoreLevelToTigerLevel } from '../lib/mascot/registry';
import GamificationPanel from './GamificationPanel';
import CoachPanel from './CoachPanel';

const ScoreGapModule = () => {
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
  const tigerLevel = scoreLevelToTigerLevel(score.level_name);
  const emotionContext = {
    current_page: 'score',
    is_over_budget: score.metrics?.cashflow < 0,
    savings_up: score.subscores?.savings >= 19,
    has_tax_category: gap.levers?.some((lever) => String(lever.category || '').toLowerCase().includes('tax')),
  };

  return (
    <div className="financial-health">
      <div className="section-header-pro">
        <h3><i className="fas fa-heartbeat"></i> Score BudgetPro</h3>
        <button className="btn-add-goal" onClick={loadCurrentScore}>
          <i className="fas fa-sync"></i> Recalculer
        </button>
      </div>
      <div className="health-score-container">
        <TigerMascot level={tigerLevel} emotionContext={emotionContext} size="lg" />
      </div>
      <div className="health-advice">
        <strong>Score global: {score.score_total}/100</strong> - {score.level_name}
      </div>
      {Array.isArray(score.explanations) && score.explanations[0] && (
        <div className="health-advice">{score.explanations[0]}</div>
      )}
      <ul>
        <li>Cashflow: {score.subscores.cashflow}/25</li>
        <li>Épargne: {score.subscores.savings}/25</li>
        <li>Dette: {score.subscores.debt}/25</li>
        <li>Stabilité: {score.subscores.stability}/25</li>
      </ul>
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
