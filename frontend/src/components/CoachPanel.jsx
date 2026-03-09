import { useState } from 'react';
import FEATURE_FLAGS from '../config/featureFlags';
import { coachService } from '../services/coachService';
import { unwrapApiPayload } from '../services/api';
import TigerMascot from './TigerMascot';
import { scoreLevelToTigerLevel } from '../lib/mascot/registry';
import AICoach from './AICoach';

const sourceLabel = (meta) => {
  if (!meta) return '';
  if (meta.source === 'llm') return `Analyse generee par IA - ${new Date(meta.generated_at).toLocaleString()}`;
  if (meta.source === 'cache') return `Analyse du ${new Date(meta.generated_at).toLocaleString()} - actualisez demain pour un nouveau rapport`;
  return `Analyse basee sur vos donnees - ${new Date(meta.generated_at).toLocaleString()}`;
};

const CoachPanel = ({ levelName = 'Saver' }) => {
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);

  if (!FEATURE_FLAGS.COACH_ENABLED) return null;

  const loadLatest = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await coachService.latest();
      setData(unwrapApiPayload(response));
    } catch {
      setError('Aucun rapport disponible pour le moment.');
    } finally {
      setLoading(false);
    }
  };

  const generate = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await coachService.generate();
      setData(unwrapApiPayload(response));
    } catch {
      setError('Impossible de generer le rapport.');
    } finally {
      setLoading(false);
    }
  };

  const report = data?.report;
  const meta = data?.meta;
  const isRateLimited = Boolean(meta?.rate_limited);
  const buttonLabel = loading
    ? 'Le Tiger Coach reflechit...'
    : (isRateLimited ? 'Voir mon dernier plan' : 'Generer mon plan personnalise');

  return (
    <div className="financial-health">
      <div className="section-header-pro">
        <h3><i className="fas fa-brain"></i> Tiger Coach</h3>
      </div>
      <div className="health-score-container">
        <TigerMascot level={scoreLevelToTigerLevel(levelName)} emotion={report?.tiger_emotion || 'coach'} size="md" />
      </div>
      <p>Votre Tiger Coach est pret.</p>
      <button className="btn-add-goal" disabled={loading} onClick={isRateLimited ? loadLatest : generate}>
        {buttonLabel}
      </button>
      {meta && <p>{meta.remaining_generations} analyses restantes aujourd'hui</p>}
      {error && <p>{error}</p>}

      {report && (
        <div className="health-advice">
          <p><strong>{report.summary}</strong></p>
          <h4>Pourquoi ce score</h4>
          <ul>{report.why_this_score.map((item, idx) => <li key={idx}>{item}</li>)}</ul>
          <h4>Financial Gap</h4>
          <p>{report.financial_gap.monthly}</p>
          <p>{report.financial_gap.yearly}</p>
          <h4>Prochain niveau</h4>
          <p>{report.next_level.message}</p>
          <h4>Actions prioritaires</h4>
          <ul>{report.top_actions.map((item, idx) => <li key={idx}>{item.title} ({item.effort_minutes} min)</li>)}</ul>
          <h4>Plan 14 jours</h4>
          <ul>{report.plan_14_days.slice(0, 7).map((item) => <li key={item.day}>Jour {item.day}: {item.task}</li>)}</ul>
          <h4>Boost mission</h4>
          <p>{report.mission_boost.suggestion}</p>
          <h4>Streak</h4>
          <p>{report.streak_nudge.message}</p>
          <p><em>{report.tiger_line}</em></p>
          <p style={{ opacity: 0.7 }}>{sourceLabel(meta)}</p>
        </div>
      )}
      <AICoach />
    </div>
  );
};

export default CoachPanel;
