import { useMemo, useState } from 'react';
import TigerMascot from '../TigerMascot';
import { trackToolEvent } from '../../lib/analytics';

const defaultCharges = [
  { name: 'Loyer / Crédit immobilier', amount: 900 },
  { name: 'Énergie', amount: 120 },
  { name: 'Assurances', amount: 85 },
  { name: 'Télécom', amount: 55 },
];

const ResteAVivreCalculator = () => {
  const [income, setIncome] = useState(2500);
  const [otherIncome, setOtherIncome] = useState(0);
  const [charges, setCharges] = useState(defaultCharges);
  const [computed, setComputed] = useState(false);

  const totals = useMemo(() => {
    const totalIncome = Number(income) + Number(otherIncome);
    const totalCharges = charges.reduce((sum, item) => sum + Number(item.amount || 0), 0);
    const reste = totalIncome - totalCharges;
    const ratio = totalIncome > 0 ? (totalCharges / totalIncome) * 100 : 0;
    const perDay = reste / 30;
    return { totalIncome, totalCharges, reste, ratio, perDay };
  }, [income, otherIncome, charges]);

  const emotion = totals.ratio > 50 ? 'alert' : totals.ratio >= 33 ? 'coach' : 'happy';
  const level = totals.ratio > 65 ? 'survivor' : totals.ratio > 50 ? 'spender' : totals.ratio > 33 ? 'saver' : 'strategist';

  const addCustomCharge = () => {
    setCharges((prev) => [...prev, { name: 'Charge personnalisée', amount: 0 }]);
  };

  const updateCharge = (index, key, value) => {
    setCharges((prev) => prev.map((item, idx) => (idx === index ? { ...item, [key]: value } : item)));
  };

  const compute = () => {
    setComputed(true);
    trackToolEvent('tool_used', { tool_slug: 'simulateur-reste-a-vivre', source: 'direct', completed: true });
    trackToolEvent('tool_result_viewed', { tool_slug: 'simulateur-reste-a-vivre' });
  };

  return (
    <div>
      <div className="demo-widget-form">
        <label>
          Salaire net mensuel
          <input type="number" min="0" value={income} onChange={(e) => setIncome(Number(e.target.value || 0))} />
        </label>
        <label>
          Autres revenus
          <input type="number" min="0" value={otherIncome} onChange={(e) => setOtherIncome(Number(e.target.value || 0))} />
        </label>
      </div>
      {charges.map((charge, index) => (
        <div key={index} className="demo-widget-form" style={{ marginTop: '0.35rem' }}>
          <label>
            Nom de la charge
            <input type="text" value={charge.name} onChange={(e) => updateCharge(index, 'name', e.target.value)} />
          </label>
          <label>
            Montant
            <input type="number" min="0" value={charge.amount} onChange={(e) => updateCharge(index, 'amount', Number(e.target.value || 0))} />
          </label>
        </div>
      ))}
      <div className="demo-cta-actions">
        <button type="button" className="btn-secondary" onClick={addCustomCharge}>+ Ajouter une charge</button>
        <button type="button" className="btn-primary" onClick={compute}>Calculer mon reste à vivre</button>
      </div>
      {computed && (
        <div className="demo-result">
          <TigerMascot level={level} emotion={emotion} size="md" />
          <p>Total revenus: <strong>{totals.totalIncome.toFixed(0)} €</strong></p>
          <p>Total charges fixes: <strong>{totals.totalCharges.toFixed(0)} €</strong></p>
          <p>Reste à vivre: <strong>{totals.reste.toFixed(0)} € /mois</strong></p>
          <p>Reste à vivre par jour: <strong>{totals.perDay.toFixed(1)} € /jour</strong></p>
          <p>Ratio charges/revenus: <strong>{totals.ratio.toFixed(1)}%</strong></p>
        </div>
      )}
    </div>
  );
};

export default ResteAVivreCalculator;
