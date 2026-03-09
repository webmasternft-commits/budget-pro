import { useCallback, useEffect, useMemo, useState } from 'react';
import { useToast } from './Toast';
import { chargesService } from '../services/chargesService';
import { authService } from '../services/authService';
import './ChargesCalendar.css';

const formatEuro = (value) => new Intl.NumberFormat('fr-FR', {
  style: 'currency',
  currency: 'EUR',
  maximumFractionDigits: 0,
}).format(Number(value || 0));

const toDateInput = (value) => {
  const date = value ? new Date(value) : new Date();
  if (Number.isNaN(date.getTime())) return new Date().toISOString().slice(0, 10);
  return date.toISOString().slice(0, 10);
};

const getDaysRemaining = (dueDate) => {
  const due = new Date(dueDate);
  const now = new Date();
  return Math.ceil((due.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
};

const ChargesCalendar = () => {
  const toast = useToast();
  const [overview, setOverview] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [setup, setSetup] = useState({
    legalStatus: 'micro',
    monthlyRevenue: 3500,
    primaryGoal: 'anticiper_charges',
    businessStartDate: new Date().toISOString().slice(0, 10),
    urssafFrequency: 'monthly',
    vatLiable: false,
    vatRegime: 'reel',
    incomeTaxWithholding: false,
    previousCfeAmount: 1200,
  });

  const loadOverview = useCallback(async () => {
    try {
      setLoading(true);
      const data = await chargesService.getOverview();
      setOverview(data);
      if (data?.profile) {
        setSetup((prev) => ({
          ...prev,
          legalStatus: data.profile.legalStatus || prev.legalStatus,
          monthlyRevenue: Number(data.profile.monthlyRevenue || prev.monthlyRevenue),
          primaryGoal: data.profile.primaryGoal || prev.primaryGoal,
          businessStartDate: toDateInput(data.profile.businessStartDate),
          urssafFrequency: data.profile.urssafFrequency || prev.urssafFrequency,
          vatLiable: Boolean(data.profile.vatLiable),
          vatRegime: data.profile.vatRegime || prev.vatRegime,
          incomeTaxWithholding: Boolean(data.profile.incomeTaxWithholding),
          previousCfeAmount: Number(data.profile.previousCfeAmount || prev.previousCfeAmount),
        }));
      }
    } catch (error) {
      toast.error('Impossible de charger le calendrier des charges');
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    loadOverview();
  }, [loadOverview]);

  const schedule = overview?.schedule || [];
  const provision = overview?.provision || null;

  const hasOnboardingData = useMemo(() => {
    const profile = overview?.profile;
    return Boolean(
      profile
      && profile.legalStatus
      && profile.businessStartDate
      && profile.urssafFrequency
      && typeof profile.vatLiable === 'boolean'
    );
  }, [overview?.profile]);

  const markAsPaid = async (id) => {
    try {
      await chargesService.markPaid(id, {});
      toast.success('Echeance marquee comme payee');
      await loadOverview();
    } catch (error) {
      toast.error('Impossible de marquer cette echeance comme payee');
    }
  };

  const saveSetup = async (event) => {
    event.preventDefault();
    try {
      setSaving(true);
      await authService.saveFreelanceProfile({
        legalStatus: setup.legalStatus,
        monthlyRevenue: Number(setup.monthlyRevenue || 0),
        primaryGoal: setup.primaryGoal,
        businessStartDate: setup.businessStartDate,
        urssafFrequency: setup.urssafFrequency,
        vatLiable: Boolean(setup.vatLiable),
        vatRegime: setup.vatLiable ? setup.vatRegime : null,
        incomeTaxWithholding: Boolean(setup.incomeTaxWithholding),
        previousCfeAmount: Number(setup.previousCfeAmount || 0),
      });
      await chargesService.regenerate({ monthsAhead: 12 });
      toast.success('Calendrier des charges genere');
      await loadOverview();
    } catch (error) {
      toast.error(error?.response?.data?.message || 'Impossible de generer le calendrier');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <section className="charges-calendar-card">Chargement du calendrier des charges...</section>;
  }

  return (
    <section className="charges-calendar">
      {!hasOnboardingData && (
        <article className="charges-calendar-card">
          <h3>Configurer les charges obligatoires</h3>
          <p className="charges-calendar-note">
            Renseignez votre profil fiscal pour generer automatiquement vos echeances URSSAF, TVA, IR et CFE.
          </p>
          <form className="charges-calendar-form" onSubmit={saveSetup}>
            <label>
              Statut juridique
              <select value={setup.legalStatus} onChange={(e) => setSetup((p) => ({ ...p, legalStatus: e.target.value }))}>
                <option value="micro">Micro-entreprise</option>
                <option value="eurl">EURL</option>
                <option value="sasu">SASU</option>
                <option value="portage">Portage salarial</option>
              </select>
            </label>
            <label>
              Date de creation de l activite
              <input type="date" value={setup.businessStartDate} onChange={(e) => setSetup((p) => ({ ...p, businessStartDate: e.target.value }))} />
            </label>
            <label>
              Versement URSSAF
              <select value={setup.urssafFrequency} onChange={(e) => setSetup((p) => ({ ...p, urssafFrequency: e.target.value }))}>
                <option value="monthly">Mensuel</option>
                <option value="quarterly">Trimestriel</option>
              </select>
            </label>
            <label>
              Assujetti TVA
              <select value={setup.vatLiable ? 'yes' : 'no'} onChange={(e) => setSetup((p) => ({ ...p, vatLiable: e.target.value === 'yes' }))}>
                <option value="no">Non</option>
                <option value="yes">Oui</option>
              </select>
            </label>
            {setup.vatLiable && (
              <label>
                Regime TVA
                <select value={setup.vatRegime} onChange={(e) => setSetup((p) => ({ ...p, vatRegime: e.target.value }))}>
                  <option value="reel">Reel</option>
                  <option value="simplifie">Simplifie</option>
                </select>
              </label>
            )}
            <label>
              Prelevement a la source actif
              <select value={setup.incomeTaxWithholding ? 'yes' : 'no'} onChange={(e) => setSetup((p) => ({ ...p, incomeTaxWithholding: e.target.value === 'yes' }))}>
                <option value="no">Non</option>
                <option value="yes">Oui</option>
              </select>
            </label>
            <label>
              CFE annee precedente (ou estimation)
              <input type="number" min="0" value={setup.previousCfeAmount} onChange={(e) => setSetup((p) => ({ ...p, previousCfeAmount: Number(e.target.value || 0) }))} />
            </label>
            <button type="submit" disabled={saving}>{saving ? 'Generation...' : 'Generer mon calendrier'}</button>
          </form>
        </article>
      )}

      {provision && (
        <article className="charges-calendar-card">
          <h3>Provision automatique</h3>
          <div className="provision-grid">
            <div>
              <span>A provisionner / mois</span>
              <strong>{formatEuro(provision.monthlyProvision)}</strong>
            </div>
            <div>
              <span>Compte virtuel de provision</span>
              <strong>{formatEuro(provision.virtualProvisionBalance)}</strong>
            </div>
            <div>
              <span>Prochaine echeance</span>
              <strong>{provision.nextDue ? `${provision.nextDue.label} (${toDateInput(provision.nextDue.dueDate)})` : 'Aucune'}</strong>
            </div>
          </div>
          {provision.isProvisionInsufficient && (
            <p className="provision-alert">
              Provision insuffisante: il manque {formatEuro(provision.provisionGap)} pour la prochaine echeance.
            </p>
          )}
        </article>
      )}

      <article className="charges-calendar-card">
        <h3>Calendrier des charges</h3>
        <div className="charges-calendar-table">
          <table>
            <thead>
              <tr>
                <th>Type</th>
                <th>Echeance</th>
                <th>Montant estime</th>
                <th>Rappel</th>
                <th>Statut</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {schedule.map((item) => {
                const daysRemaining = getDaysRemaining(item.dueDate);
                const reminderTag = daysRemaining <= 3
                  ? 'J-3'
                  : daysRemaining <= 15
                    ? 'J-15'
                    : '-';
                return (
                  <tr key={item.id}>
                    <td>{item.label}</td>
                    <td>{toDateInput(item.dueDate)}</td>
                    <td>{formatEuro(item.amountEstimated)}</td>
                    <td>
                      {reminderTag !== '-' ? (
                        <span className={daysRemaining <= 3 ? 'tag danger' : 'tag warning'}>{reminderTag}</span>
                      ) : (
                        <span>-</span>
                      )}
                    </td>
                    <td>{item.status === 'paid' ? 'Paye' : item.status === 'overdue' ? 'Retard' : 'A payer'}</td>
                    <td>
                      {item.status !== 'paid' ? (
                        <button type="button" className="inline-btn" onClick={() => markAsPaid(item.id)}>Marquer comme paye</button>
                      ) : (
                        <span>{item.paidAt ? toDateInput(item.paidAt) : '-'}</span>
                      )}
                    </td>
                  </tr>
                );
              })}
              {schedule.length === 0 && (
                <tr>
                  <td colSpan={6}>Aucune echeance trouvee. Completez votre profil pour generer le calendrier.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </article>
    </section>
  );
};

export default ChargesCalendar;
