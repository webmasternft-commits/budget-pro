import { useEffect, useMemo, useState } from 'react';
import { budgetService } from '../services/budgetService';
import { clientService } from '../services/clientService';
import { chargesService } from '../services/chargesService';
import { unwrapApiPayload } from '../services/api';
import TigerMascot from './TigerMascot';
import './FreelanceHealthScore.css';

const MONTH_INDEX = {
  Janvier: 0,
  Février: 1,
  Mars: 2,
  Avril: 3,
  Mai: 4,
  Juin: 5,
  Juillet: 6,
  Août: 7,
  Septembre: 8,
  Octobre: 9,
  Novembre: 10,
  Décembre: 11,
};

const clamp = (value, min, max) => Math.max(min, Math.min(max, value));

const getBudgetMonthTotals = (budget) => {
  const data = budget?.data || {};
  const revenus = (data.revenus || []).reduce((sum, item) => sum + Number(item.reel || 0), 0);
  const depensesFixesReel = (data.depensesFixes || []).reduce((sum, item) => sum + Number(item.reel || 0), 0);
  const depensesVariablesReel = (data.depensesVariables || []).reduce((sum, item) => sum + Number(item.reel || 0), 0);
  const depensesFixesPrevu = (data.depensesFixes || []).reduce((sum, item) => sum + Number(item.prevu || 0), 0);
  const depensesVariablesPrevu = (data.depensesVariables || []).reduce((sum, item) => sum + Number(item.prevu || 0), 0);
  const epargneReelle = (data.epargne || []).reduce((sum, item) => sum + Number(item.reel || 0), 0);

  return {
    revenus,
    depensesFixesReel,
    depensesVariablesReel,
    depensesFixesPrevu,
    depensesVariablesPrevu,
    epargneReelle,
  };
};

const sortBudgetsChrono = (budgets) => {
  return [...(budgets || [])].sort((a, b) => {
    const dateA = new Date(Date.UTC(Number(a.year || 0), MONTH_INDEX[a.month] ?? 0, 1));
    const dateB = new Date(Date.UTC(Number(b.year || 0), MONTH_INDEX[b.month] ?? 0, 1));
    return dateA.getTime() - dateB.getTime();
  });
};

const stdDev = (values) => {
  if (!values.length) return 0;
  const mean = values.reduce((sum, v) => sum + v, 0) / values.length;
  const variance = values.reduce((sum, v) => sum + ((v - mean) ** 2), 0) / values.length;
  return Math.sqrt(variance);
};

const getMascotMessage = (scoreTotal) => {
  if (scoreTotal >= 80) return 'Tu geres comme un pro 🐯🔥';
  if (scoreTotal >= 60) return 'Pas mal, mais on peut optimiser !';
  if (scoreTotal >= 40) return 'Attention, quelques points a surveiller...';
  return 'Alerte ! On se retrousse les manches ensemble';
};

const FreelanceHealthScore = ({ userId }) => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [data, setData] = useState(null);
  const [animatedScore, setAnimatedScore] = useState(0);

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);
        setError(null);
        const [budgetResponse, clientsOverview, chargesOverview] = await Promise.all([
          budgetService.getAllBudgets(),
          clientService.getOverview(),
          chargesService.getOverview(),
        ]);

        const budgetPayload = unwrapApiPayload(budgetResponse);
        setData({
          budgets: budgetPayload?.budgets || [],
          clientsOverview,
          chargesOverview,
          userId,
        });
      } catch (err) {
        setError('Impossible de calculer le Freelance Health Score.');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [userId]);

  const score = useMemo(() => {
    if (!data) return null;

    const now = new Date();
    const inThreeMonths = new Date(now);
    inThreeMonths.setMonth(inThreeMonths.getMonth() + 3);

    const budgetsChrono = sortBudgetsChrono(data.budgets);
    const lastSixBudgets = budgetsChrono.slice(-6);
    const latestBudget = budgetsChrono[budgetsChrono.length - 1] || null;

    const monthlyRevenues = lastSixBudgets.map((budget) => getBudgetMonthTotals(budget).revenus).filter((v) => v >= 0);
    const monthlyFixedReal = lastSixBudgets.map((budget) => getBudgetMonthTotals(budget).depensesFixesReel);

    const averageFixedCharges = monthlyFixedReal.length
      ? monthlyFixedReal.reduce((sum, v) => sum + v, 0) / monthlyFixedReal.length
      : 0;

    const totalSavings = budgetsChrono.reduce((sum, budget) => sum + getBudgetMonthTotals(budget).epargneReelle, 0);
    const safetyMonths = averageFixedCharges > 0 ? totalSavings / averageFixedCharges : 0;

    const chargesSchedule = data.chargesOverview?.schedule || [];
    const provision = data.chargesOverview?.provision || {};
    const requiredNext3Months = chargesSchedule
      .filter((item) => {
        const dueDate = new Date(item.dueDate);
        const type = String(item.type || '').toLowerCase();
        const isRelevantType = ['urssaf', 'tva', 'ir'].includes(type);
        const isPending = String(item.status || '').toLowerCase() !== 'paid';
        return isRelevantType && isPending && dueDate >= now && dueDate <= inThreeMonths;
      })
      .reduce((sum, item) => sum + Number(item.amountEstimated || 0), 0);

    const virtualProvisionBalance = Number(provision.virtualProvisionBalance || 0);
    const provisionCoverageRatio = requiredNext3Months <= 0 ? 1 : clamp(virtualProvisionBalance / requiredNext3Months, 0, 1);
    const provisionsScore = Math.round(25 * provisionCoverageRatio);

    let precautionScore = 0;
    if (safetyMonths >= 6) precautionScore = 25;
    else if (safetyMonths >= 3) precautionScore = 15;
    else if (safetyMonths >= 1) precautionScore = 5;

    const clients = data.clientsOverview?.clients || [];
    const activeClients = clients.filter((client) => Number(client.billedAmount || 0) > 0).length;
    const maxShare = clients.reduce((max, client) => Math.max(max, Number(client.shareOfRevenue || 0)), 0);
    let diversificationScore = 0;
    if (maxShare <= 25 && activeClients >= 3) diversificationScore = 20;
    else if (maxShare <= 50) diversificationScore = 10;

    const cvMean = monthlyRevenues.length
      ? monthlyRevenues.reduce((sum, v) => sum + v, 0) / monthlyRevenues.length
      : 0;
    const cv = cvMean > 0 ? stdDev(monthlyRevenues) / cvMean : 1;
    let regularityScore = 0;
    if (cv < 0.2) regularityScore = 15;
    else if (cv > 0.8) regularityScore = 0;
    else regularityScore = Math.round(15 * ((0.8 - cv) / 0.6));

    const latestTotals = latestBudget ? getBudgetMonthTotals(latestBudget) : null;
    const plannedPersonal = latestTotals
      ? latestTotals.depensesFixesPrevu + latestTotals.depensesVariablesPrevu
      : 0;
    const realPersonal = latestTotals
      ? latestTotals.depensesFixesReel + latestTotals.depensesVariablesReel
      : 0;
    const threshold = plannedPersonal > 0 ? plannedPersonal * 1.05 : 0;
    const budgetPart = threshold <= 0
      ? (realPersonal <= 0 ? 10 : 3)
      : (realPersonal <= threshold ? 10 : clamp(Math.round(10 * (threshold / Math.max(realPersonal, 1))), 0, 10));
    const noProvisionDipPart = provision?.isProvisionInsufficient ? 0 : 5;
    const disciplineScore = budgetPart + noProvisionDipPart;

    const categories = [
      {
        key: 'provisions',
        label: 'Provisions a jour',
        score: provisionsScore,
        max: 25,
        detail: `${Math.round(provisionCoverageRatio * 100)}% des echeances URSSAF/TVA/IR couvertes sur 3 mois`,
      },
      {
        key: 'precaution',
        label: 'Epargne de precaution',
        score: precautionScore,
        max: 25,
        detail: `${safetyMonths.toFixed(1)} mois de charges fixes couverts`,
      },
      {
        key: 'clients',
        label: 'Diversification clients',
        score: diversificationScore,
        max: 20,
        detail: `${activeClients} clients actifs, client max ${maxShare.toFixed(1)}% du CA`,
      },
      {
        key: 'regularity',
        label: 'Regularite des revenus',
        score: regularityScore,
        max: 15,
        detail: `Coefficient de variation sur 6 mois: ${Number.isFinite(cv) ? cv.toFixed(2) : 'n/a'}`,
      },
      {
        key: 'discipline',
        label: 'Discipline budgetaire',
        score: disciplineScore,
        max: 15,
        detail: `Depenses perso ${realPersonal.toFixed(0)}€ pour seuil ${threshold.toFixed(0)}€`,
      },
    ];

    const total = categories.reduce((sum, item) => sum + item.score, 0);
    return {
      total,
      categories,
      mascotMessage: getMascotMessage(total),
    };
  }, [data]);

  useEffect(() => {
    if (!score) return undefined;
    let rafId = null;
    const start = performance.now();
    const duration = 900;
    const from = 0;
    const to = score.total;
    const tick = (ts) => {
      const progress = clamp((ts - start) / duration, 0, 1);
      const eased = 1 - ((1 - progress) ** 3);
      setAnimatedScore(Math.round(from + ((to - from) * eased)));
      if (progress < 1) {
        rafId = requestAnimationFrame(tick);
      }
    };
    rafId = requestAnimationFrame(tick);
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [score]);

  if (loading) {
    return (
      <div className="freelance-health-score">
        <p>Chargement du Freelance Health Score...</p>
      </div>
    );
  }

  if (error || !score) {
    return (
      <div className="freelance-health-score">
        <p>{error || 'Score indisponible.'}</p>
      </div>
    );
  }

  return (
    <div className="freelance-health-score">
      <div className="freelance-health-header">
        <h3><i className="fas fa-heartbeat"></i> Freelance Health Score</h3>
      </div>

      <div className="freelance-health-main">
        <div className="speedometer">
          <svg viewBox="0 0 200 120" role="img" aria-label={`Freelance Health Score ${animatedScore} sur 100`}>
            <path
              d="M 20 100 A 80 80 0 0 1 180 100"
              fill="none"
              stroke="rgba(148, 163, 184, 0.25)"
              strokeWidth="16"
              strokeLinecap="round"
              pathLength="100"
            />
            <path
              d="M 20 100 A 80 80 0 0 1 180 100"
              fill="none"
              stroke="url(#scoreGradient)"
              strokeWidth="16"
              strokeLinecap="round"
              pathLength="100"
              strokeDasharray={`${animatedScore} 100`}
            />
            <defs>
              <linearGradient id="scoreGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#ef4444" />
                <stop offset="50%" stopColor="#f59e0b" />
                <stop offset="100%" stopColor="#10b981" />
              </linearGradient>
            </defs>
            <text x="100" y="86" textAnchor="middle" className="speedometer-score-text">{animatedScore}</text>
            <text x="100" y="104" textAnchor="middle" className="speedometer-max-text">/100</text>
          </svg>
        </div>

        <div className="freelance-mascot-comment">
          <TigerMascot size="sm" />
          <p>{score.mascotMessage}</p>
        </div>
      </div>

      <div className="freelance-health-categories">
        {score.categories.map((category) => (
          <article key={category.key} className="freelance-category-card">
            <div className="freelance-category-head">
              <span>{category.label}</span>
              <strong>{category.score}/{category.max}</strong>
            </div>
            <div className="freelance-category-bar">
              <span style={{ width: `${(category.score / category.max) * 100}%` }} />
            </div>
            <small>{category.detail}</small>
          </article>
        ))}
      </div>
    </div>
  );
};

export default FreelanceHealthScore;
