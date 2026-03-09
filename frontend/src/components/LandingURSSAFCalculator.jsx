import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  PROFESSIONAL_STATUS,
  URSSAF_RATES,
  calculateURSSAF
} from '../config/subscriptionConfig';
import './LandingURSSAFCalculator.css';

// Statuts simplifiés pour la landing page
const LANDING_STATUS_OPTIONS = [
  {
    value: PROFESSIONAL_STATUS.MICRO_BNC,
    label: 'Auto-entrepreneur BNC',
    description: 'Professions libérales (conseil, dev, design...)',
  },
  {
    value: PROFESSIONAL_STATUS.MICRO_BIC,
    label: 'Auto-entrepreneur BIC',
    description: 'Vente ou services artisanaux/commerciaux',
  },
  {
    value: 'societe',
    label: 'EURL / SASU',
    description: 'Société unipersonnelle',
  },
];

// Taux approximatif pour les sociétés (démo)
const SOCIETE_RATE = 0.45;

const LandingURSSAFCalculator = () => {
  const [status, setStatus] = useState(PROFESSIONAL_STATUS.MICRO_BNC);
  const [activityType, setActivityType] = useState('services');
  const [monthlyRevenue, setMonthlyRevenue] = useState('3000');
  const [result, setResult] = useState(null);
  const [isAnimating, setIsAnimating] = useState(false);

  // Calcul automatique à chaque changement
  useEffect(() => {
    const revenue = parseFloat(monthlyRevenue) || 0;

    if (revenue > 0) {
      let charges;
      let rate;

      if (status === 'societe') {
        // Estimation simplifiée pour sociétés
        charges = revenue * SOCIETE_RATE;
        rate = SOCIETE_RATE * 100;
      } else {
        charges = calculateURSSAF(status, revenue, activityType);
        const rates = URSSAF_RATES[status];
        rate = rates ? ((rates[activityType] || rates.default || 0.22) * 100) : 22;
      }

      const net = revenue - charges;

      // Trigger animation
      setIsAnimating(true);
      setTimeout(() => setIsAnimating(false), 300);

      setResult({
        revenue,
        charges,
        net,
        rate,
        annual: {
          revenue: revenue * 12,
          charges: charges * 12,
          net: net * 12,
        },
      });
    } else {
      setResult(null);
    }
  }, [monthlyRevenue, status, activityType]);

  const formatCurrency = (value) => {
    return value.toLocaleString('fr-FR', {
      maximumFractionDigits: 0,
      minimumFractionDigits: 0,
    });
  };

  const handleRevenueChange = (e) => {
    const value = e.target.value.replace(/[^0-9]/g, '');
    setMonthlyRevenue(value);
  };

  return (
    <div className="urssaf-calculator-widget">
      <div className="urssaf-calculator-grid">
        {/* Formulaire */}
        <div className="urssaf-form-panel">
          <div className="urssaf-form-group">
            <label htmlFor="urssaf-status">
              <i className="fas fa-briefcase"></i>
              Votre statut
            </label>
            <select
              id="urssaf-status"
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="urssaf-select"
            >
              {LANDING_STATUS_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
            <span className="urssaf-form-hint">
              {LANDING_STATUS_OPTIONS.find(o => o.value === status)?.description}
            </span>
          </div>

          {status === PROFESSIONAL_STATUS.MICRO_BIC && (
            <div className="urssaf-form-group urssaf-form-group-animated">
              <label htmlFor="urssaf-activity">
                <i className="fas fa-store"></i>
                Type d'activité
              </label>
              <select
                id="urssaf-activity"
                value={activityType}
                onChange={(e) => setActivityType(e.target.value)}
                className="urssaf-select"
              >
                <option value="services">Prestations de services</option>
                <option value="vente">Vente de marchandises</option>
              </select>
            </div>
          )}

          <div className="urssaf-form-group">
            <label htmlFor="urssaf-revenue">
              <i className="fas fa-euro-sign"></i>
              Chiffre d'affaires mensuel
            </label>
            <div className="urssaf-input-wrapper">
              <input
                id="urssaf-revenue"
                type="text"
                inputMode="numeric"
                value={monthlyRevenue}
                onChange={handleRevenueChange}
                placeholder="3000"
                className="urssaf-input"
                aria-describedby="urssaf-revenue-hint"
              />
              <span className="urssaf-input-suffix">€ / mois</span>
            </div>
            <span id="urssaf-revenue-hint" className="urssaf-form-hint">
              CA brut avant charges
            </span>
          </div>
        </div>

        {/* Résultat */}
        <div className="urssaf-result-panel" aria-live="polite">
          {result ? (
            <div className={`urssaf-result-content ${isAnimating ? 'urssaf-result-animate' : ''}`}>
              <div className="urssaf-result-row urssaf-result-revenue">
                <span className="urssaf-result-label">CA mensuel</span>
                <span className="urssaf-result-value">{formatCurrency(result.revenue)} €</span>
              </div>

              <div className="urssaf-result-row urssaf-result-charges">
                <span className="urssaf-result-label">
                  Charges URSSAF
                  <span className="urssaf-rate-badge">{result.rate.toFixed(1)}%</span>
                </span>
                <span className="urssaf-result-value">- {formatCurrency(result.charges)} €</span>
              </div>

              <div className="urssaf-result-divider"></div>

              <div className="urssaf-result-row urssaf-result-net">
                <span className="urssaf-result-label">Revenu net estimé</span>
                <span className="urssaf-result-value urssaf-result-highlight">
                  ≈ {formatCurrency(result.net)} €
                </span>
              </div>

              <div className="urssaf-result-annual">
                <span className="urssaf-annual-label">
                  <i className="fas fa-calendar-alt"></i>
                  Soit {formatCurrency(result.annual.net)} € / an
                </span>
              </div>

              <Link to="/register" className="urssaf-cta-button">
                <span>Créer mon espace gratuit</span>
                <i className="fas fa-arrow-right"></i>
              </Link>
            </div>
          ) : (
            <div className="urssaf-result-placeholder">
              <i className="fas fa-calculator"></i>
              <p>Entrez votre CA pour voir le résultat</p>
            </div>
          )}
        </div>
      </div>

      <p className="urssaf-disclaimer">
        <i className="fas fa-info-circle"></i>
        Estimation basée sur les taux URSSAF 2025. Non contractuel. Pour EURL/SASU, taux simplifié à titre indicatif.
      </p>
    </div>
  );
};

export default LandingURSSAFCalculator;
