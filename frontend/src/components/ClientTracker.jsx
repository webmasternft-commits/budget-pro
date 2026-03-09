import { useCallback, useEffect, useMemo, useState } from 'react';
import { useToast } from './Toast';
import { clientService } from '../services/clientService';
import { DonutChart } from './Charts';
import './ClientTracker.css';

const euro = (value) => new Intl.NumberFormat('fr-FR', {
  style: 'currency',
  currency: 'EUR',
  maximumFractionDigits: 0,
}).format(Number(value || 0));

const toInputDate = (value) => {
  const date = value ? new Date(value) : new Date();
  return Number.isNaN(date.getTime()) ? new Date().toISOString().slice(0, 10) : date.toISOString().slice(0, 10);
};

const ClientTracker = () => {
  const toast = useToast();
  const [selectedMonth, setSelectedMonth] = useState(new Date().toISOString().slice(0, 7));
  const [overview, setOverview] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  const [newClient, setNewClient] = useState({
    name: '',
    sector: '',
    type: 'recurrent',
  });
  const [newInvoice, setNewInvoice] = useState({
    clientId: '',
    amount: '',
    status: 'sent',
    issuedAt: new Date().toISOString().slice(0, 10),
    dueAt: '',
  });

  const loadOverview = useCallback(async () => {
    try {
      setIsLoading(true);
      const payload = await clientService.getOverview(selectedMonth);
      setOverview(payload);
    } catch (error) {
      toast.error('Impossible de charger le suivi clients');
    } finally {
      setIsLoading(false);
    }
  }, [selectedMonth, toast]);

  useEffect(() => {
    loadOverview();
  }, [loadOverview]);

  const dependencyClients = overview?.alerts?.dependencyClients || [];
  const clients = overview?.clients || [];
  const invoices = overview?.invoices || [];
  const pipeline = overview?.pipeline || {
    quotesPending: 0,
    missionsInProgress: 0,
    billedNotReceived: 0,
  };

  const donutData = useMemo(() => {
    const palette = ['#6366f1', '#14b8a6', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4'];
    return (overview?.monthly?.distributionByClient || []).map((item, index) => ({
      ...item,
      color: palette[index % palette.length],
    }));
  }, [overview?.monthly?.distributionByClient]);

  const paymentRows = useMemo(() => {
    return clients.map((client) => ({
      id: client.id,
      name: client.name,
      billedAmount: client.billedAmount,
      paidAmount: client.paidAmount,
      averagePaymentDelayDays: client.averagePaymentDelayDays,
      overdue30: client.alerts?.overdue30 || 0,
      overdue60: client.alerts?.overdue60 || 0,
    }));
  }, [clients]);

  const handleAddClient = async (event) => {
    event.preventDefault();
    if (!newClient.name.trim()) return;
    try {
      setIsSaving(true);
      await clientService.createClient({
        name: newClient.name.trim(),
        sector: newClient.sector.trim() || null,
        type: newClient.type,
      });
      setNewClient({ name: '', sector: '', type: 'recurrent' });
      toast.success('Client ajoute');
      await loadOverview();
    } catch (error) {
      toast.error(error?.response?.data?.message || 'Echec creation client');
    } finally {
      setIsSaving(false);
    }
  };

  const handleAddInvoice = async (event) => {
    event.preventDefault();
    if (!newInvoice.clientId || !newInvoice.amount) return;
    try {
      setIsSaving(true);
      await clientService.createInvoice(newInvoice.clientId, {
        amount: Number(newInvoice.amount),
        status: newInvoice.status,
        issuedAt: newInvoice.issuedAt,
        dueAt: newInvoice.dueAt || null,
        paidAt: newInvoice.status === 'paid' ? newInvoice.issuedAt : null,
      });
      setNewInvoice((prev) => ({
        ...prev,
        amount: '',
        status: 'sent',
        dueAt: '',
      }));
      toast.success('Facture enregistree');
      await loadOverview();
    } catch (error) {
      toast.error(error?.response?.data?.message || 'Echec creation facture');
    } finally {
      setIsSaving(false);
    }
  };

  const markAsPaid = async (invoiceId) => {
    try {
      await clientService.updateInvoice(invoiceId, {
        status: 'paid',
        paidAt: new Date().toISOString(),
      });
      toast.success('Paiement enregistre');
      await loadOverview();
    } catch (error) {
      toast.error('Impossible de mettre la facture en payee');
    }
  };

  if (isLoading) {
    return <section className="client-tracker-card">Chargement du suivi clients...</section>;
  }

  return (
    <section className="client-tracker">
      {dependencyClients.length > 0 && (
        <div className="client-tracker-alert">
          <i className="fas fa-triangle-exclamation"></i>
          <div>
            <strong>Alerte dependance client</strong>
            <p>
              {dependencyClients.map((client) => `${client.name} (${client.shareOfRevenue.toFixed(1)}%)`).join(', ')}
              {' '}depasse 30% du CA total.
            </p>
          </div>
        </div>
      )}

      <div className="client-tracker-grid">
        <article className="client-tracker-card">
          <h3>Liste des clients</h3>
          <div className="client-tracker-table">
            <table>
              <thead>
                <tr>
                  <th>Client</th>
                  <th>Secteur</th>
                  <th>Type</th>
                  <th>CA cumule</th>
                  <th>% total</th>
                </tr>
              </thead>
              <tbody>
                {clients.map((client) => (
                  <tr key={client.id}>
                    <td>{client.name}</td>
                    <td>{client.sector || '-'}</td>
                    <td>{client.type === 'recurrent' ? 'Recurrent' : 'Ponctuel'}</td>
                    <td>{euro(client.billedAmount)}</td>
                    <td className={client.shareOfRevenue > 30 ? 'risk' : ''}>
                      {client.shareOfRevenue.toFixed(1)}%
                    </td>
                  </tr>
                ))}
                {clients.length === 0 && (
                  <tr>
                    <td colSpan={5}>Aucun client pour le moment.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </article>

        <article className="client-tracker-card">
          <h3>Repartition CA par client (mensuel)</h3>
          <div className="client-tracker-month-filter">
            <label htmlFor="client-month">Mois</label>
            <input
              id="client-month"
              type="month"
              value={selectedMonth}
              onChange={(event) => setSelectedMonth(event.target.value)}
            />
          </div>
          {donutData.length > 0 ? (
            <DonutChart data={donutData} size={220} ariaLabel="Repartition du CA mensuel par client" />
          ) : (
            <p className="client-tracker-empty">Pas de CA facture sur ce mois.</p>
          )}
        </article>
      </div>

      <div className="client-tracker-grid">
        <article className="client-tracker-card">
          <h3>Suivi paiements par client</h3>
          <div className="client-tracker-table">
            <table>
              <thead>
                <tr>
                  <th>Client</th>
                  <th>Facture</th>
                  <th>Encaisse</th>
                  <th>Delai moyen</th>
                  <th>Retard</th>
                </tr>
              </thead>
              <tbody>
                {paymentRows.map((row) => (
                  <tr key={row.id}>
                    <td>{row.name}</td>
                    <td>{euro(row.billedAmount)}</td>
                    <td>{euro(row.paidAmount)}</td>
                    <td>{row.averagePaymentDelayDays == null ? '-' : `${row.averagePaymentDelayDays} j`}</td>
                    <td>
                      {row.overdue60 > 0
                        ? <span className="risk">+60j ({row.overdue60})</span>
                        : row.overdue30 > 0
                          ? <span className="warning">+30j ({row.overdue30})</span>
                          : 'RAS'}
                    </td>
                  </tr>
                ))}
                {paymentRows.length === 0 && (
                  <tr>
                    <td colSpan={5}>Aucune facture enregistree.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </article>

        <article className="client-tracker-card">
          <h3>Pipeline simplifie</h3>
          <div className="pipeline-kpis">
            <div className="pipeline-kpi">
              <span>Devis en attente</span>
              <strong>{pipeline.quotesPending}</strong>
            </div>
            <div className="pipeline-kpi">
              <span>Missions en cours</span>
              <strong>{pipeline.missionsInProgress}</strong>
            </div>
            <div className="pipeline-kpi">
              <span>Facture non encaissee</span>
              <strong>{pipeline.billedNotReceived}</strong>
            </div>
          </div>
        </article>
      </div>

      <div className="client-tracker-grid">
        <article className="client-tracker-card">
          <h3>Ajouter un client</h3>
          <form className="client-tracker-form" onSubmit={handleAddClient}>
            <input
              type="text"
              placeholder="Nom client"
              value={newClient.name}
              onChange={(event) => setNewClient((prev) => ({ ...prev, name: event.target.value }))}
              required
            />
            <input
              type="text"
              placeholder="Secteur (optionnel)"
              value={newClient.sector}
              onChange={(event) => setNewClient((prev) => ({ ...prev, sector: event.target.value }))}
            />
            <select
              value={newClient.type}
              onChange={(event) => setNewClient((prev) => ({ ...prev, type: event.target.value }))}
            >
              <option value="recurrent">Recurrent</option>
              <option value="ponctuel">Ponctuel</option>
            </select>
            <button type="submit" disabled={isSaving}>Ajouter</button>
          </form>
        </article>

        <article className="client-tracker-card">
          <h3>Ajouter une facture</h3>
          <form className="client-tracker-form" onSubmit={handleAddInvoice}>
            <select
              value={newInvoice.clientId}
              onChange={(event) => setNewInvoice((prev) => ({ ...prev, clientId: event.target.value }))}
              required
            >
              <option value="">Choisir un client</option>
              {clients.map((client) => (
                <option key={client.id} value={client.id}>{client.name}</option>
              ))}
            </select>
            <input
              type="number"
              step="0.01"
              min="0"
              placeholder="Montant"
              value={newInvoice.amount}
              onChange={(event) => setNewInvoice((prev) => ({ ...prev, amount: event.target.value }))}
              required
            />
            <input
              type="date"
              value={newInvoice.issuedAt}
              onChange={(event) => setNewInvoice((prev) => ({ ...prev, issuedAt: event.target.value }))}
            />
            <input
              type="date"
              value={newInvoice.dueAt}
              onChange={(event) => setNewInvoice((prev) => ({ ...prev, dueAt: event.target.value }))}
            />
            <select
              value={newInvoice.status}
              onChange={(event) => setNewInvoice((prev) => ({ ...prev, status: event.target.value }))}
            >
              <option value="draft">Devis</option>
              <option value="sent">Facture envoyee</option>
              <option value="paid">Facture payee</option>
              <option value="overdue">En retard</option>
            </select>
            <button type="submit" disabled={isSaving}>Enregistrer</button>
          </form>
        </article>
      </div>

      <article className="client-tracker-card">
        <h3>Factures recentes</h3>
        <div className="client-tracker-table">
          <table>
            <thead>
              <tr>
                <th>Client</th>
                <th>Montant</th>
                <th>Statut</th>
                <th>Echeance</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {invoices.map((invoice) => (
                <tr key={invoice.id}>
                  <td>{invoice.clientName}</td>
                  <td>{euro(invoice.amount)}</td>
                  <td>
                    {invoice.status === 'paid' ? 'Payee' : invoice.status === 'draft' ? 'Devis' : invoice.status === 'overdue' ? 'Retard' : 'Envoyee'}
                  </td>
                  <td>{invoice.dueAt ? toInputDate(invoice.dueAt) : '-'}</td>
                  <td>
                    {invoice.status !== 'paid' ? (
                      <button type="button" className="link-btn" onClick={() => markAsPaid(invoice.id)}>
                        Marquer payee
                      </button>
                    ) : (
                      <span>-</span>
                    )}
                  </td>
                </tr>
              ))}
              {invoices.length === 0 && (
                <tr>
                  <td colSpan={5}>Aucune facture recente.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </article>
    </section>
  );
};

export default ClientTracker;
