import { useEffect, useMemo, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../Toast';
import { authService } from '../../services/authService';
import {
  LEGAL_STATUS_OPTIONS,
  LEGAL_STATUS_LABELS,
  RATES_VERSION,
  estimateRequiredRevenueForTarget,
  simulateRevenueByStatus,
} from '../../config/freelance-rates';
import './RevenueSimulator.css';

const PROFILE_STORAGE_KEY = 'budgetpro_revenue_simulator_profile_v1';

const VAT_OPTIONS = [
  { value: 'franchise', label: 'Franchise en base (TVA non facturee)' },
  { value: 0, label: 'TVA 0%' },
  { value: 10, label: 'TVA 10%' },
  { value: 20, label: 'TVA 20%' },
];

const PERSONAL_SITUATION_OPTIONS = [
  { value: 'single', label: 'Celibataire', taxParts: 1 },
  { value: 'couple', label: 'Couple', taxParts: 2 },
];

const COMPARISON_STATUS = ['micro_bnc_non_liberal', 'eurl_is', 'eurl_ir', 'sasu', 'portage'];

const EURO = new Intl.NumberFormat('fr-FR', {
  style: 'currency',
  currency: 'EUR',
  maximumFractionDigits: 0,
});

const toEuro = (value) => EURO.format(Number(value || 0));

const normalizeNumber = (value, fallback = 0) => {
  const n = Number(value);
  if (!Number.isFinite(n)) return fallback;
  return Math.max(0, n);
};

const clampTaxParts = (value) => {
  const n = Number(value);
  if (!Number.isFinite(n)) return 1;
  return Math.min(6, Math.max(1, Math.round(n * 10) / 10));
};

const RevenueSimulator = () => {
  const { isAuthenticated } = useAuth();
  const toast = useToast();

  const [form, setForm] = useState({
    legalStatus: 'micro_bnc_non_liberal',
    monthlyRevenueGross: 6000,
    vatMode: 'franchise',
    fixedChargesMonthly: 800,
    personalSituation: 'single',
    taxParts: 1,
    targetMonthlyNet: 3000,
  });
  const [debouncedForm, setDebouncedForm] = useState(form);
  const [isDebouncing, setIsDebouncing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    try {
      const cached = localStorage.getItem(PROFILE_STORAGE_KEY);
      if (!cached) return;
      const parsed = JSON.parse(cached);
      if (!parsed || typeof parsed !== 'object') return;
      setForm((prev) => ({
        ...prev,
        ...parsed,
        monthlyRevenueGross: normalizeNumber(parsed.monthlyRevenueGross, prev.monthlyRevenueGross),
        fixedChargesMonthly: normalizeNumber(parsed.fixedChargesMonthly, prev.fixedChargesMonthly),
        taxParts: clampTaxParts(parsed.taxParts ?? prev.taxParts),
        targetMonthlyNet: normalizeNumber(parsed.targetMonthlyNet, prev.targetMonthlyNet),
      }));
    } catch {
      // ignore corrupted local profile
    }
  }, []);

  useEffect(() => {
    setIsDebouncing(true);
    const timer = setTimeout(() => {
      setDebouncedForm(form);
      setIsDebouncing(false);
    }, 300);
    return () => clearTimeout(timer);
  }, [form]);

  const result = useMemo(
    () =>
      simulateRevenueByStatus({
        legalStatus: debouncedForm.legalStatus,
        monthlyRevenueGross: debouncedForm.monthlyRevenueGross,
        vatMode: debouncedForm.vatMode,
        fixedChargesMonthly: debouncedForm.fixedChargesMonthly,
        taxParts: debouncedForm.taxParts,
      }),
    [debouncedForm]
  );

  const requiredRevenue = useMemo(
    () =>
      estimateRequiredRevenueForTarget({
        legalStatus: debouncedForm.legalStatus,
        vatMode: debouncedForm.vatMode,
        fixedChargesMonthly: debouncedForm.fixedChargesMonthly,
        taxParts: debouncedForm.taxParts,
        targetMonthlyNetAfterTax: debouncedForm.targetMonthlyNet,
      }),
    [debouncedForm]
  );

  const comparison = useMemo(() => {
    const rows = COMPARISON_STATUS.map((status) => {
      const simulation = simulateRevenueByStatus({
        legalStatus: status,
        monthlyRevenueGross: debouncedForm.monthlyRevenueGross,
        vatMode: debouncedForm.vatMode,
        fixedChargesMonthly: debouncedForm.fixedChargesMonthly,
        taxParts: debouncedForm.taxParts,
      });
      return {
        status,
        label: LEGAL_STATUS_LABELS[status],
        value: simulation.monthlyNetAfterTax,
      };
    });
    const max = Math.max(1, ...rows.map((r) => r.value));
    return { rows, max };
  }, [debouncedForm]);

  const handleField = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const handleSituation = (value) => {
    const preset = PERSONAL_SITUATION_OPTIONS.find((option) => option.value === value);
    setForm((prev) => ({
      ...prev,
      personalSituation: value,
      taxParts: preset ? preset.taxParts : prev.taxParts,
    }));
  };

  const buildExportPayload = () => ({
    createdAt: new Date().toISOString(),
    ratesVersion: RATES_VERSION,
    inputs: debouncedForm,
    result,
    comparison,
    requiredRevenueForTarget: requiredRevenue,
  });

  const handleExport = () => {
    const payload = buildExportPayload();
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `simulation-revenu-net-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success('Simulation exportee.');
  };

  const handleSaveProfile = async () => {
    const payload = buildExportPayload();
    localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(payload.inputs));

    if (!isAuthenticated) {
      toast.info('Profil local sauvegarde. Connectez-vous pour l enregistrer dans votre profil BudgetPro.');
      return;
    }

    try {
      setIsSaving(true);
      const legalStatus =
        debouncedForm.legalStatus.startsWith('micro')
          ? 'micro'
          : debouncedForm.legalStatus.startsWith('eurl')
            ? 'eurl'
            : debouncedForm.legalStatus === 'sasu'
              ? 'sasu'
              : 'portage';

      await authService.saveFreelanceProfile({
        legalStatus,
        monthlyRevenue: debouncedForm.monthlyRevenueGross,
        primaryGoal: 'comprendre_revenu_net',
      });

      toast.success('Simulation enregistree dans votre profil.');
    } catch (error) {
      toast.error(error?.response?.data?.message || 'Impossible de sauvegarder le profil pour le moment.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="revenue-simulator">
      <div className="revenue-simulator-grid">
        <section className="revenue-form">
          <p className="revenue-form-intro">Renseigne tes donnees pour obtenir une estimation immediate de ton revenu net.</p>
          <label>
            Statut juridique
            <select
              value={form.legalStatus}
              onChange={(e) => handleField('legalStatus', e.target.value)}
              aria-describedby="legal-status-help"
            >
              {LEGAL_STATUS_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
            <small id="legal-status-help" className="field-help">
              Le statut change fortement les cotisations sociales et la fiscalite estimee.
            </small>
          </label>

          <label>
            Chiffre d affaires mensuel
            <input
              type="range"
              min="500"
              max="25000"
              step="100"
              value={form.monthlyRevenueGross}
              onChange={(e) => handleField('monthlyRevenueGross', normalizeNumber(e.target.value, 0))}
              aria-describedby="monthly-revenue-help monthly-revenue-value"
            />
            <small id="monthly-revenue-value" className="field-live-value">
              Valeur actuelle: {toEuro(form.monthlyRevenueGross)}
            </small>
            <input
              type="number"
              min="0"
              value={form.monthlyRevenueGross}
              onChange={(e) => handleField('monthlyRevenueGross', normalizeNumber(e.target.value, 0))}
              aria-describedby="monthly-revenue-help"
            />
            <small id="monthly-revenue-help" className="field-help">
              Saisis ton CA mensuel. Le calcul prend en compte le regime TVA choisi.
            </small>
          </label>

          <label>
            TVA applicable
            <select
              value={String(form.vatMode)}
              onChange={(e) => {
                const value = e.target.value;
                handleField('vatMode', value === 'franchise' ? 'franchise' : Number(value));
              }}
              aria-describedby="vat-help"
            >
              {VAT_OPTIONS.map((option) => (
                <option key={String(option.value)} value={String(option.value)}>
                  {option.label}
                </option>
              ))}
            </select>
            <small id="vat-help" className="field-help">
              Franchise en base: tu ne factures pas de TVA. Sinon, le CA est converti en base exploitable.
            </small>
          </label>

          <label>
            Charges fixes mensuelles
            <input
              type="number"
              min="0"
              value={form.fixedChargesMonthly}
              onChange={(e) => handleField('fixedChargesMonthly', normalizeNumber(e.target.value, 0))}
              aria-describedby="fixed-charges-help"
            />
            <small id="fixed-charges-help" className="field-help">
              Exemples: outils, assurance, comptable, coworking.
            </small>
          </label>

          <label>
            Situation personnelle
            <select
              value={form.personalSituation}
              onChange={(e) => handleSituation(e.target.value)}
              aria-describedby="personal-situation-help"
            >
              {PERSONAL_SITUATION_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
            <small id="personal-situation-help" className="field-help">
              Utilise pour estimer l impot via le quotient familial.
            </small>
          </label>

          <label>
            Nombre de parts fiscales
            <input
              type="number"
              min="1"
              max="6"
              step="0.5"
              value={form.taxParts}
              onChange={(e) => handleField('taxParts', clampTaxParts(e.target.value))}
              aria-describedby="tax-parts-help"
            />
            <small id="tax-parts-help" className="field-help">
              Ajuste selon ta situation familiale pour affiner l estimation.
            </small>
          </label>

          <label>
            Objectif de revenu net mensuel
            <input
              type="number"
              min="0"
              value={form.targetMonthlyNet}
              onChange={(e) => handleField('targetMonthlyNet', normalizeNumber(e.target.value, 0))}
              aria-describedby="target-net-help"
            />
            <small id="target-net-help" className="field-help">
              Le simulateur estime le CA necessaire pour atteindre cet objectif.
            </small>
          </label>
        </section>

        <section className="revenue-results" aria-live="polite">
          <p className="key-kpi-label">Ce qu il te reste vraiment</p>
          <p className="key-kpi-value">{toEuro(result.monthlyTakeHome)}</p>
          {isDebouncing ? (
            <p className="debounce-indicator">Recalcul en cours...</p>
          ) : (
            <p className="debounce-indicator is-ready">Simulation a jour</p>
          )}

          <div className="result-cards">
            <article>
              <h4>Net apres charges sociales</h4>
              <strong>{toEuro(result.monthlyNetAfterSocial)}</strong>
            </article>
            <article>
              <h4>Net apres impots</h4>
              <strong>{toEuro(result.monthlyNetAfterTax)}</strong>
            </article>
            <article>
              <h4>CA mensuel estime pour atteindre l objectif net</h4>
              <strong>{toEuro(requiredRevenue)}</strong>
            </article>
          </div>

          <div className="comparison-chart">
            <h4>Comparatif net apres impots selon le statut</h4>
            {comparison.rows.map((row) => (
              <div key={row.status} className="comparison-row">
                <span>{row.label}</span>
                <div className="bar-track">
                  <div className="bar-fill" style={{ width: `${(row.value / comparison.max) * 100}%` }} />
                </div>
                <strong>{toEuro(row.value)}</strong>
              </div>
            ))}
          </div>

          <div className="result-actions">
            <button type="button" className="btn-secondary" onClick={handleExport}>
              Exporter la simulation
            </button>
            <button type="button" className="btn-primary" onClick={handleSaveProfile} disabled={isSaving}>
              {isSaving ? 'Sauvegarde...' : isAuthenticated ? 'Sauvegarder dans mon profil' : 'Creer mon compte pour sauvegarder'}
            </button>
          </div>
          {!isAuthenticated && (
            <p className="save-hint">
              Tu peux commencer sans compte. Connecte-toi ensuite pour synchroniser tes simulations.
            </p>
          )}
        </section>
      </div>

      <p className="simulator-disclaimer">
        Estimation pedagogique basee sur des hypotheses 2025 (version {RATES_VERSION}). Les montants affiches ne remplacent pas
        un conseil fiscal ou comptable personnalise.
      </p>
    </div>
  );
};

export default RevenueSimulator;
