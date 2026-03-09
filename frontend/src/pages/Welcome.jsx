import { useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import SEOHead from '../components/SEOHead';
import { authService } from '../services/authService';
import { useToast } from '../components/Toast';
import './Welcome.css';

const LEGAL_STATUS_OPTIONS = [
  { id: 'micro', label: 'Micro-entreprise' },
  { id: 'eurl', label: 'EURL' },
  { id: 'sasu', label: 'SASU' },
  { id: 'portage', label: 'Portage salarial' },
];

const GOAL_OPTIONS = [
  { id: 'comprendre_revenu_net', label: 'Comprendre mon revenu net' },
  { id: 'piloter_treso', label: 'Piloter ma treso' },
  { id: 'anticiper_charges', label: 'Anticiper mes charges' },
];

const Welcome = () => {
  const toast = useToast();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const plan = (searchParams.get('plan') || '').toLowerCase();
  const [legalStatus, setLegalStatus] = useState('micro');
  const [monthlyRevenue, setMonthlyRevenue] = useState(3500);
  const [primaryGoal, setPrimaryGoal] = useState(() => {
    const storedGoal = String(localStorage.getItem('signupGoal') || '').trim();
    return GOAL_OPTIONS.some((option) => option.id === storedGoal)
      ? storedGoal
      : 'comprendre_revenu_net';
  });
  const [saving, setSaving] = useState(false);

  const planLabel = useMemo(() => {
    if (plan === 'pro') return 'Pro';
    if (plan === 'essential') return 'Essentiel';
    return 'BudgetPro';
  }, [plan]);

  const handleContinue = async () => {
    try {
      setSaving(true);
      await authService.saveFreelanceProfile({
        legalStatus,
        monthlyRevenue,
        primaryGoal,
        businessStartDate: new Date().toISOString().slice(0, 10),
        urssafFrequency: 'monthly',
        vatLiable: false,
        vatRegime: null,
        incomeTaxWithholding: false,
        previousCfeAmount: 1200,
      });
      localStorage.removeItem('signupGoal');
      navigate('/dashboard?subscription=success');
    } catch (error) {
      toast.error(error?.response?.data?.message || 'Impossible de sauvegarder votre profil pour le moment.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <main className="welcome-page">
      <SEOHead
        title="Bienvenue dans BudgetPro"
        description="Activez rapidement votre profil freelance et accedez a votre dashboard."
        path="/welcome"
        noindex
      />

      <section className="welcome-card">
        <p className="welcome-pill">Paiement confirme</p>
        <h1>Bienvenue dans BudgetPro ! 🐯</h1>
        <p className="welcome-subtitle">
          Ton plan {planLabel} est active. Reponds a ces 3 questions pour personnaliser ton experience.
        </p>

        <div className="welcome-form">
          <label htmlFor="legal-status">Ton statut juridique ?</label>
          <select
            id="legal-status"
            value={legalStatus}
            onChange={(event) => setLegalStatus(event.target.value)}
            disabled={saving}
          >
            {LEGAL_STATUS_OPTIONS.map((option) => (
              <option value={option.id} key={option.id}>
                {option.label}
              </option>
            ))}
          </select>

          <label htmlFor="monthly-revenue">Ton CA moyen mensuel ?</label>
          <input
            id="monthly-revenue"
            type="range"
            min="500"
            max="20000"
            step="100"
            value={monthlyRevenue}
            onChange={(event) => setMonthlyRevenue(Number(event.target.value))}
            disabled={saving}
          />
          <p className="welcome-slider-value">{monthlyRevenue.toLocaleString('fr-FR')} EUR / mois</p>

          <fieldset>
            <legend>Ton objectif principal ?</legend>
            {GOAL_OPTIONS.map((option) => (
              <label key={option.id} className="welcome-radio">
                <input
                  type="radio"
                  name="primary-goal"
                  value={option.id}
                  checked={primaryGoal === option.id}
                  onChange={(event) => setPrimaryGoal(event.target.value)}
                  disabled={saving}
                />
                <span>{option.label}</span>
              </label>
            ))}
          </fieldset>

        </div>

        <div className="welcome-actions">
          <button type="button" className="welcome-btn primary" onClick={handleContinue} disabled={saving}>
            {saving ? 'Enregistrement...' : 'Acceder a mon dashboard'}
          </button>
          <Link to="/dashboard?subscription=success" className="welcome-btn secondary">
            Passer cette etape
          </Link>
        </div>
      </section>
    </main>
  );
};

export default Welcome;
