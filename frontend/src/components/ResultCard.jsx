import { forwardRef } from 'react';
import TigerMascot from './TigerMascot';
import { scoreLevelToTigerLevel } from '../lib/mascot/registry';

const shareUrls = (url, score, level) => ({
  linkedin: `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`,
  twitter: `https://twitter.com/intent/tweet?url=${encodeURIComponent(url)}&text=${encodeURIComponent(`Score financier : ${score}/100 - Niveau ${level} 🐯 Testez-vous`)}`,
  whatsapp: `https://wa.me/?text=${encodeURIComponent(`J'ai testé ma sante financiere : ${score}/100 ! Tu veux essayer ? ${url}`)}`,
});

const getScoreLabel = (scoreTotal, isEn = false) => {
  const score = Number(scoreTotal || 0);
  if (score >= 70) return isEn ? 'Good' : 'Bien';
  return isEn ? 'Needs improvement' : 'A ameliorer';
};

const toPercent = (value) => Math.max(0, Math.min(100, Math.round((Number(value) || 0) * 4)));

const buildActionTips = (result, isEn = false) => {
  const tips = [];
  const levers = result?.gap?.levers || [];
  const monthlyGain = Math.round((result?.gap?.potential_savings_per_month || 0) / 10) * 10;

  if (levers[0]) {
    tips.push(
      isEn
        ? `Reduce "${levers[0].category}" by ${levers[0].suggested_cut_percent || 10}% this month.`
        : `Reduisez "${levers[0].category}" de ${levers[0].suggested_cut_percent || 10}% ce mois-ci.`
    );
  }

  if (monthlyGain > 0) {
    tips.push(
      isEn
        ? `Automate a transfer of ${monthlyGain.toLocaleString('fr-FR')} EUR/month to savings.`
        : `Automatisez un virement de ${monthlyGain.toLocaleString('fr-FR')} EUR/mois vers votre epargne.`
    );
  }

  if (Number(result?.score?.subscores?.debt || 0) < 16) {
    tips.push(
      isEn
        ? 'Set a fixed weekly debt repayment amount and keep it unchanged for 30 days.'
        : 'Fixez un montant hebdo pour vos dettes et tenez-le 30 jours.'
    );
  }

  if (tips.length < 3 && Number(result?.score?.subscores?.stability || 0) < 16) {
    tips.push(
      isEn
        ? 'Set a spending cap per category before the start of next month.'
        : 'Definissez un plafond de depenses par categorie avant le prochain mois.'
    );
  }

  if (tips.length < 3) {
    tips.push(
      isEn
        ? 'Review your transactions for 5 minutes every Sunday to stay on track.'
        : 'Passez 5 minutes chaque dimanche pour relire vos depenses.'
    );
  }

  return tips.slice(0, 3);
};

const ResultCard = forwardRef(function ResultCard({
  result,
  isEn,
  mission,
  shareLink,
  copied,
  shareEnabled,
  getLocalizedLevelName,
  emotionFromScore,
  onPrimaryAction,
  onGenerateShare,
  onEditNumbers,
  onOpenExitPrompt,
  onCopy,
  onShareClick,
  onGate,
}, ref) {
  if (!result) return null;

  const scoreTotal = Number(result.score?.score_total || 0);
  const scoreLabel = getScoreLabel(scoreTotal, isEn);
  const tips = buildActionTips(result, isEn);
  const subscoreItems = [
    { key: 'cashflow', label: isEn ? 'Cashflow' : 'Cashflow' },
    { key: 'savings', label: isEn ? 'Savings' : 'Epargne' },
    { key: 'debt', label: isEn ? 'Debt' : 'Dettes' },
    { key: 'stability', label: isEn ? 'Stability' : 'Stabilite' },
  ];

  return (
    <section
      ref={ref}
      id="demo-result"
      className="demo-result demo-result-card"
      tabIndex={-1}
      aria-live="polite"
      aria-label={isEn ? 'Score result card' : 'Carte de résultat'}
    >
      <div className="result-card-summary">
        <TigerMascot
          level={scoreLevelToTigerLevel(result.score.level_name)}
          emotion={emotionFromScore(result.score.score_total)}
          size="lg"
        />
        <div className="result-card-score-wrap">
          <p className="result-card-label">{isEn ? 'Global score' : 'Score global'}</p>
          <div className="demo-card-score">
            <strong>{scoreTotal}</strong>
            <span>/100</span>
          </div>
          <p className={`result-card-status ${scoreTotal >= 70 ? 'is-good' : 'is-warning'}`}>{scoreLabel}</p>
          <p className="demo-result-level">{isEn ? 'Level' : 'Niveau'} : {getLocalizedLevelName(result.score.level_name, isEn)} ({result.score.level_number}/6)</p>
        </div>
      </div>

      <div className="result-card-subscores" aria-label={isEn ? 'Subscores' : 'Sous-scores'}>
        {subscoreItems.map((item) => {
          const value = Number(result.score?.subscores?.[item.key] || 0);
          const percent = toPercent(value);
          return (
            <div className="result-subscore-item" key={item.key}>
              <div className="result-subscore-head">
                <span>{item.label}</span>
                <strong>{value}/25</strong>
              </div>
              <div className="result-subscore-track" role="progressbar" aria-valuemin={0} aria-valuemax={25} aria-valuenow={value} aria-label={item.label}>
                <span className="result-subscore-fill" style={{ width: `${percent}%` }}></span>
              </div>
            </div>
          );
        })}
      </div>

      <section className="result-card-tips" aria-label={isEn ? 'Top actions' : 'Top actions'}>
        <h4>{isEn ? 'Top 3 actionable tips' : 'Top 3 actions a lancer maintenant'}</h4>
        <ol>
          {tips.map((tip) => (
            <li key={tip}>{tip}</li>
          ))}
        </ol>
      </section>

      {mission && (
        <div className="demo-mission">
          <h4>{mission.icon} Mini mission recommandee</h4>
          <p>{mission.title}</p>
          <small>{mission.description}</small>
        </div>
      )}

      <div className="demo-cta-actions">
        <button type="button" className="btn-primary" onClick={onPrimaryAction}>{isEn ? 'Get my AI action plan (14 days)' : 'Obtenir mon plan d’action IA (14 jours)'}</button>
        {shareEnabled && (
          <button type="button" className="btn-secondary" onClick={onGenerateShare}>{isEn ? 'Generate my share card' : 'Generer ma carte de partage'}</button>
        )}
        <button type="button" className="btn-secondary" onClick={onEditNumbers}>{isEn ? 'Edit my numbers' : 'Modifier mes chiffres'}</button>
        <button type="button" className="btn-secondary" onClick={onOpenExitPrompt}>{isEn ? 'Leave demo' : 'Quitter la demo'}</button>
      </div>

      <div className="demo-save-reminder">
        <p>
          {isEn ? 'Save your score and recommendations to keep your progress.' : 'Sauvegardez votre score et vos recommandations pour garder votre progression.'}
        </p>
        <button type="button" className="btn-primary" onClick={onPrimaryAction}>
          {isEn ? 'Save and continue' : 'Sauvegarder et continuer'}
        </button>
      </div>

      {shareEnabled && shareLink && (
        <div className="share-inline-panel">
          <p>{isEn ? 'Share link ready - send your card:' : 'Lien de partage pret - envoyez votre carte :'}</p>
          <input id="demo-share-link" name="share_link" type="text" readOnly value={shareLink} />
          <div className="share-inline-actions">
            <button type="button" onClick={onCopy}>{copied ? (isEn ? 'Link copied!' : 'Lien copie !') : (isEn ? 'Copy link' : 'Copier le lien')}</button>
            {Object.entries(shareUrls(shareLink, result.score.score_total, result.score.level_name)).map(([key, url]) => (
              <a
                key={key}
                href={url}
                target="_blank"
                rel="noreferrer"
                onClick={() => onShareClick(key)}
              >
                {key}
              </a>
            ))}
          </div>
        </div>
      )}

      <div className="demo-gate-cards">
        <button type="button" onClick={() => onGate('coach')}>{isEn ? 'Personal AI coach' : 'Coach IA personnalise'}</button>
        <button type="button" onClick={() => onGate('missions')}>{isEn ? 'Weekly missions' : 'Missions hebdomadaires'}</button>
        <button type="button" onClick={() => onGate('badges')}>{isEn ? 'Badges and progress' : 'Badges et progression'}</button>
        <button type="button" onClick={() => onGate('streak')}>{isEn ? 'Streak and tracking' : 'Serie et suivi'}</button>
      </div>
    </section>
  );
});

export default ResultCard;
