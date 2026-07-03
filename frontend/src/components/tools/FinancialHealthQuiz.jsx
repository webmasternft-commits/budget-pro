import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import TigerMascot from '../TigerMascot';
import UpgradeNudge from '../UpgradeNudge';
import { scoreLevelToTigerLevel } from '../../lib/mascot/registry';
import { trackTestCompleted, trackTestStarted, trackToolEvent } from '../../lib/analytics';
import demoService from '../../services/demoService';
import { unwrapApiPayload } from '../../services/api';
import { computeQuizResult, questions } from './quizLogic';
import FEATURE_FLAGS from '../../config/featureFlags';
import { useAuth } from '../../context/AuthContext';
import { useSubscription } from '../../context/SubscriptionContext';
import { canShowUpgradeNudge, markUpgradeNudgeShown } from '../../lib/upgradeNudges';

const FinancialHealthQuiz = () => {
  const { isAuthenticated } = useAuth();
  const { canUpgrade } = useSubscription();
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState([]);
  const [completed, setCompleted] = useState(false);
  const [shareUrl, setShareUrl] = useState('');
  const [earnedNudge, setEarnedNudge] = useState(null);
  const startRef = useRef(Date.now());
  const current = questions[index];
  const result = useMemo(() => (completed ? computeQuizResult(answers) : null), [answers, completed]);

  const triggerEarnedNudge = (trigger, message) => {
    if (!isAuthenticated || !canUpgrade) return false;
    if (!canShowUpgradeNudge(trigger)) return false;

    markUpgradeNudgeShown(trigger);
    setEarnedNudge({
      message,
      ctaTo: `/pricing?source=earned_nudge&trigger=${encodeURIComponent(trigger)}`,
    });
    return true;
  };

  useEffect(() => {
    trackTestStarted({ testType: 'financial_health', source: 'quiz' });
    trackToolEvent('quiz_started', { tool_slug: 'test-sante-financiere' });
  }, []);

  // L'événement "abandon" ne doit partir qu'au démontage réel du composant :
  // avec [completed, index] en deps, le cleanup tournait à chaque réponse et à la
  // complétion, émettant ~1 faux quiz_abandoned par question.
  const quizStateRef = useRef({ completed, index });
  quizStateRef.current = { completed, index };
  useEffect(() => () => {
    if (!quizStateRef.current.completed) {
      trackToolEvent('quiz_abandoned', {
        tool_slug: 'test-sante-financiere',
        last_question: quizStateRef.current.index + 1,
      });
    }
  }, []);

  const answer = (value) => {
    const next = [...answers, value];
    if (index === questions.length - 1) {
      setAnswers(next);
      setCompleted(true);
      const quizResult = computeQuizResult(next);
      trackToolEvent('quiz_completed', {
        tool_slug: 'test-sante-financiere',
        score: quizResult.total_points,
        level: quizResult.level_name,
        duration_seconds: Math.round((Date.now() - startRef.current) / 1000),
      });
      trackTestCompleted({ testType: 'financial_health', source: 'quiz', completion: 'success' });
      trackToolEvent('tool_result_viewed', {
        tool_slug: 'test-sante-financiere',
        score: quizResult.total_points,
        level: quizResult.level_name,
      });
      triggerEarnedNudge(
        'score-test-completed',
        'Votre score est calcule, passez Pro pour recevoir un plan d action personnalise et suivre votre progression.'
      );
      return;
    }
    setAnswers(next);
    setIndex((prev) => prev + 1);
  };

  const generateShare = async () => {
    if (!result) return;
    const response = await demoService.share({
      score_total: result.total_points,
      level_name: result.level_name,
      level_number: result.level_number,
      potential_savings_monthly: 100,
      potential_score: Math.min(100, result.total_points + 10),
    });
    const sharePayload = unwrapApiPayload(response);
    setShareUrl(sharePayload?.share_url || '');
    triggerEarnedNudge(
      'share-tool-used',
      'Votre resultat est pret a etre partage, passez Pro pour debloquer un suivi avance de vos progres.'
    );
  };

  const shareTargets = shareUrl ? {
    linkedin: `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(shareUrl)}`,
    twitter: `https://twitter.com/intent/tweet?url=${encodeURIComponent(shareUrl)}`,
    whatsapp: `https://wa.me/?text=${encodeURIComponent(shareUrl)}`,
  } : {};

  if (!completed) {
    return (
      <div className="demo-result">
        <p>Question {index + 1} / {questions.length}</p>
        <progress max={questions.length} value={index + 1} />
        <h3>{current.text}</h3>
        <div className="demo-gate-cards">
          {current.options.map((option) => (
            <button key={option.label} type="button" onClick={() => answer(option.value)}>{option.label}</button>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="demo-result">
      {earnedNudge && (
        <UpgradeNudge
          message={earnedNudge.message}
          ctaLabel="Commencer l'essai Pro (7 jours)"
          to={earnedNudge.ctaTo}
          onClose={() => setEarnedNudge(null)}
        />
      )}
      <TigerMascot level={scoreLevelToTigerLevel(result.level_name)} emotion="proud" size="lg" />
      <h3>Votre score : {result.total_points}/100</h3>
      <p>Niveau : {result.level_name} ({result.level_number}/6)</p>
      <progress max={100} value={result.total_points} />
      <ul>
        <li>Cashflow {result.subscores.cashflow}/25</li>
        <li>Épargne {result.subscores.savings}/25</li>
        <li>Dettes {result.subscores.debt}/25</li>
        <li>Stabilité {result.subscores.stability}/25</li>
      </ul>
      <p>Ce test donne une estimation indicative. Pour un score précis, utilisez notre simulateur budget.</p>
      <ul>{result.recommendations.map((item, idx) => <li key={idx}>{item}</li>)}</ul>
      <div className="demo-cta-actions">
        <Link
          to="/outils/simulateur-budget"
          className="btn-secondary"
          onClick={() => trackToolEvent('related_tool_clicked', { from_tool: 'test-sante-financiere', to_tool: 'simulateur-budget' })}
        >
          Obtenez un score précis
        </Link>
        <Link
          to="/signup?from=quiz"
          className="btn-primary"
          onClick={() => trackToolEvent('signup_clicked', { tool_slug: 'test-sante-financiere', placement: 'widget_result', from: 'quiz' })}
        >
          Créez un compte pour suivre votre progression
        </Link>
        {FEATURE_FLAGS.SHARE_DEMO_ENABLED && (
          <button type="button" className="btn-secondary" onClick={generateShare}>Partager mon résultat</button>
        )}
      </div>
      {FEATURE_FLAGS.SHARE_DEMO_ENABLED && shareUrl && (
        <div>
          <p>Lien: <a href={shareUrl}>{shareUrl}</a></p>
          <button
            type="button"
            className="btn-secondary"
            onClick={async () => {
              await navigator.clipboard.writeText(shareUrl);
              trackToolEvent('share_clicked', { tool_slug: 'test-sante-financiere', platform: 'copy_link', score: result.total_points });
            }}
          >
            Copier le lien
          </button>
          {Object.entries(shareTargets).map(([platform, url]) => (
            <a
              key={platform}
              href={url}
              target="_blank"
              rel="noreferrer"
              onClick={() => trackToolEvent('share_clicked', { tool_slug: 'test-sante-financiere', platform, score: result.total_points })}
            >
              {platform}
            </a>
          ))}
        </div>
      )}
    </div>
  );
};

export default FinancialHealthQuiz;
