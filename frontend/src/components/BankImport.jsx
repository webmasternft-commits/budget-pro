import { useState, useRef, useCallback } from 'react';
import './BankImport.css';

// Règles de catégorisation automatique
const CATEGORIZATION_RULES = [
  // Revenus
  { pattern: /salaire|paie|virement.*employeur/i, category: 'revenus', type: 'Salaire' },
  { pattern: /allocations?|caf|pole.?emploi|assedic/i, category: 'revenus', type: 'Allocations' },
  { pattern: /loyer.*recu|location.*recu/i, category: 'revenus', type: 'Revenus locatifs' },
  { pattern: /remboursement/i, category: 'revenus', type: 'Remboursement' },
  
  // Dépenses fixes
  { pattern: /loyer|bailleur|foncier/i, category: 'depensesFixes', type: 'Loyer' },
  { pattern: /edf|engie|gaz|electricite|energie/i, category: 'depensesFixes', type: 'Énergie' },
  { pattern: /eau|veolia|suez/i, category: 'depensesFixes', type: 'Eau' },
  { pattern: /orange|sfr|bouygues|free|mobile|internet|fibre/i, category: 'depensesFixes', type: 'Télécom' },
  { pattern: /assurance|maif|macif|matmut|axa|allianz/i, category: 'depensesFixes', type: 'Assurance' },
  { pattern: /impot|taxe|dgfip|tresor/i, category: 'depensesFixes', type: 'Impôts' },
  { pattern: /mutuelle|sante|cpam/i, category: 'depensesFixes', type: 'Santé' },
  { pattern: /pret|credit|emprunt|mensualite/i, category: 'depensesFixes', type: 'Crédit' },
  { pattern: /netflix|spotify|prime|abonnement|disney|canal/i, category: 'depensesFixes', type: 'Abonnements' },
  
  // Dépenses variables
  { pattern: /carrefour|leclerc|auchan|lidl|intermarche|super\s?u|monoprix|franprix|casino|courses/i, category: 'depensesVariables', type: 'Courses' },
  { pattern: /restaurant|mcdonald|burger|pizza|sushi|uber\s?eat|deliveroo/i, category: 'depensesVariables', type: 'Restaurant' },
  { pattern: /essence|total|bp|shell|carburant|station/i, category: 'depensesVariables', type: 'Carburant' },
  { pattern: /sncf|ratp|train|metro|transport|navigo/i, category: 'depensesVariables', type: 'Transport' },
  { pattern: /pharmacie|medecin|docteur/i, category: 'depensesVariables', type: 'Santé' },
  { pattern: /amazon|fnac|darty|cdiscount|aliexpress/i, category: 'depensesVariables', type: 'Shopping' },
  { pattern: /zara|h&m|uniqlo|celio|vetement/i, category: 'depensesVariables', type: 'Vêtements' },
  { pattern: /cinema|spectacle|concert|theatre|loisir/i, category: 'depensesVariables', type: 'Loisirs' },
  
  // Épargne
  { pattern: /livret|epargne|pel|ldd|assurance.?vie|placement/i, category: 'epargne', type: 'Épargne' },
  { pattern: /virement.*epargne/i, category: 'epargne', type: 'Virement épargne' },
];

// Fonction pour catégoriser une transaction
const categorizeTransaction = (description, amount) => {
  const isExpense = amount < 0;
  const desc = description.toLowerCase();
  
  for (const rule of CATEGORIZATION_RULES) {
    if (rule.pattern.test(desc)) {
      // Si c'est un revenu mais montant négatif, ou dépense mais montant positif, skip
      if (rule.category === 'revenus' && isExpense) continue;
      if ((rule.category === 'depensesFixes' || rule.category === 'depensesVariables') && !isExpense) continue;
      
      return { category: rule.category, type: rule.type };
    }
  }
  
  // Par défaut
  if (isExpense) {
    return { category: 'depensesVariables', type: 'Autre' };
  } else {
    return { category: 'revenus', type: 'Autre' };
  }
};

// Parser CSV générique
const parseCSV = (content) => {
  const lines = content.split('\n').filter(line => line.trim());
  if (lines.length < 2) return [];
  
  // Détecter le séparateur
  const firstLine = lines[0];
  const separator = firstLine.includes(';') ? ';' : ',';
  
  // Parser les headers
  const headers = firstLine.split(separator).map(h => h.trim().toLowerCase().replace(/["']/g, ''));
  
  // Trouver les colonnes importantes
  const dateIdx = headers.findIndex(h => h.includes('date'));
  const descIdx = headers.findIndex(h => h.includes('libelle') || h.includes('description') || h.includes('label'));
  const amountIdx = headers.findIndex(h => h.includes('montant') || h.includes('amount') || h.includes('debit') || h.includes('credit'));
  const debitIdx = headers.findIndex(h => h.includes('debit'));
  const creditIdx = headers.findIndex(h => h.includes('credit'));
  
  if (dateIdx === -1 || descIdx === -1) {
    throw new Error('Format CSV non reconnu. Colonnes requises: Date, Libellé/Description, Montant');
  }
  
  const transactions = [];
  
  for (let i = 1; i < lines.length; i++) {
    const values = lines[i].split(separator).map(v => v.trim().replace(/["']/g, ''));
    if (values.length < Math.max(dateIdx, descIdx, amountIdx) + 1) continue;
    
    const dateStr = values[dateIdx];
    const description = values[descIdx];
    let amount = 0;
    
    // Gérer les formats avec colonnes séparées débit/crédit
    if (debitIdx !== -1 && creditIdx !== -1) {
      const debit = parseFloat(values[debitIdx]?.replace(',', '.').replace(/[^\d.-]/g, '')) || 0;
      const credit = parseFloat(values[creditIdx]?.replace(',', '.').replace(/[^\d.-]/g, '')) || 0;
      amount = credit - debit;
    } else if (amountIdx !== -1) {
      amount = parseFloat(values[amountIdx]?.replace(',', '.').replace(/[^\d.-]/g, '')) || 0;
    }
    
    if (description && amount !== 0) {
      // Parser la date
      let date;
      const dateParts = dateStr.match(/(\d{1,4})[\/\-.](\d{1,2})[\/\-.](\d{1,4})/);
      if (dateParts) {
        const [, p1, p2, p3] = dateParts;
        // Format DD/MM/YYYY ou YYYY-MM-DD
        if (p1.length === 4) {
          date = new Date(parseInt(p1), parseInt(p2) - 1, parseInt(p3));
        } else {
          date = new Date(parseInt(p3), parseInt(p2) - 1, parseInt(p1));
        }
      } else {
        date = new Date(dateStr);
      }
      
      if (!isNaN(date.getTime())) {
        const { category, type } = categorizeTransaction(description, amount);
        transactions.push({
          id: `${date.getTime()}_${i}`,
          date,
          description,
          amount: Math.abs(amount),
          originalAmount: amount,
          category,
          type,
          isExpense: amount < 0,
          selected: true
        });
      }
    }
  }
  
  return transactions.sort((a, b) => b.date - a.date);
};

export const BankImport = ({ onImport, currentMonth, currentYear }) => {
  const [transactions, setTransactions] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [importing, setImporting] = useState(false);
  const [error, setError] = useState(null);
  const [step, setStep] = useState('upload'); // upload, review, confirm
  const fileInputRef = useRef(null);

  const handleFileSelect = useCallback((e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    setError(null);
    setImporting(true);
    
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const content = event.target.result;
        const parsed = parseCSV(content);
        
        if (parsed.length === 0) {
          throw new Error('Aucune transaction trouvée dans le fichier');
        }
        
        // Filtrer par mois/année si spécifié
        const months = ['Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin', 
                       'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'];
        const targetMonth = months.indexOf(currentMonth);
        
        const filtered = parsed.filter(t => {
          if (targetMonth === -1) return true;
          return t.date.getMonth() === targetMonth && t.date.getFullYear() === currentYear;
        });
        
        setTransactions(filtered.length > 0 ? filtered : parsed);
        setStep('review');
      } catch (err) {
        setError(err.message);
      } finally {
        setImporting(false);
      }
    };
    reader.onerror = () => {
      setError('Erreur lors de la lecture du fichier');
      setImporting(false);
    };
    reader.readAsText(file);
  }, [currentMonth, currentYear]);

  const toggleTransaction = (id) => {
    setTransactions(prev => 
      prev.map(t => t.id === id ? { ...t, selected: !t.selected } : t)
    );
  };

  const updateCategory = (id, category, type) => {
    setTransactions(prev => 
      prev.map(t => t.id === id ? { ...t, category, type } : t)
    );
  };

  const handleImport = () => {
    const selected = transactions.filter(t => t.selected);
    if (selected.length === 0) {
      setError('Sélectionnez au moins une transaction à importer');
      return;
    }
    
    // Grouper par catégorie
    const grouped = {
      revenus: [],
      depensesFixes: [],
      depensesVariables: [],
      epargne: []
    };
    
    selected.forEach(t => {
      if (grouped[t.category]) {
        // Chercher si le type existe déjà
        const existing = grouped[t.category].find(item => {
          if (t.category === 'revenus' || t.category === 'epargne') {
            return item.type === t.type;
          } else if (t.category === 'depensesFixes') {
            return item.facture === t.type;
          } else {
            return item.achat === t.type;
          }
        });
        
        if (existing) {
          existing.reel = (existing.reel || 0) + t.amount;
        } else {
          if (t.category === 'revenus' || t.category === 'epargne') {
            grouped[t.category].push({ type: t.type, prevu: 0, reel: t.amount });
          } else if (t.category === 'depensesFixes') {
            grouped[t.category].push({ facture: t.type, prevu: 0, reel: t.amount });
          } else {
            grouped[t.category].push({ achat: t.type, prevu: 0, reel: t.amount });
          }
        }
      }
    });
    
    onImport(grouped);
    setShowModal(false);
    setStep('upload');
    setTransactions([]);
  };

  const getCategoryLabel = (category) => {
    switch (category) {
      case 'revenus': return 'Revenus';
      case 'depensesFixes': return 'Dépenses fixes';
      case 'depensesVariables': return 'Dépenses variables';
      case 'epargne': return 'Épargne';
      default: return category;
    }
  };

  const stats = transactions.reduce((acc, t) => {
    if (t.selected) {
      if (t.isExpense) {
        acc.totalExpenses += t.amount;
        acc.expenseCount++;
      } else {
        acc.totalIncome += t.amount;
        acc.incomeCount++;
      }
    }
    return acc;
  }, { totalExpenses: 0, totalIncome: 0, expenseCount: 0, incomeCount: 0 });

  return (
    <>
      <button 
        className="btn-bank-import"
        onClick={() => setShowModal(true)}
        title="Importer un relevé bancaire"
      >
        <i className="fas fa-file-import"></i>
        <span>Import Bancaire</span>
      </button>

      {showModal && (
        <div className="bank-import-modal-overlay" onClick={() => setShowModal(false)}>
          <div className="bank-import-modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2>
                <i className="fas fa-university"></i>
                Import de Relevé Bancaire
              </h2>
              <button className="btn-close" onClick={() => setShowModal(false)}>
                <i className="fas fa-times"></i>
              </button>
            </div>

            <div className="modal-body">
              {step === 'upload' && (
                <div className="upload-section">
                  <div className="upload-info">
                    <i className="fas fa-info-circle"></i>
                    <div>
                      <p><strong>Formats supportés :</strong> CSV (téléchargé depuis votre banque)</p>
                      <p>Les transactions seront automatiquement catégorisées.</p>
                    </div>
                  </div>

                  <div 
                    className="upload-zone"
                    onClick={() => fileInputRef.current?.click()}
                  >
                    {importing ? (
                      <>
                        <i className="fas fa-spinner fa-spin"></i>
                        <p>Analyse en cours...</p>
                      </>
                    ) : (
                      <>
                        <i className="fas fa-cloud-upload-alt"></i>
                        <p>Cliquez pour sélectionner un fichier CSV</p>
                        <span>ou glissez-déposez ici</span>
                      </>
                    )}
                  </div>

                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".csv,.CSV"
                    onChange={handleFileSelect}
                    style={{ display: 'none' }}
                  />

                  {error && (
                    <div className="error-message">
                      <i className="fas fa-exclamation-circle"></i>
                      {error}
                    </div>
                  )}

                  <div className="bank-tips">
                    <h4><i className="fas fa-lightbulb"></i> Comment exporter depuis votre banque :</h4>
                    <ul>
                      <li><strong>BNP :</strong> Comptes → Télécharger → Format CSV</li>
                      <li><strong>Crédit Agricole :</strong> Historique → Exporter → Excel/CSV</li>
                      <li><strong>Société Générale :</strong> Mes comptes → Exporter → CSV</li>
                      <li><strong>LCL :</strong> Relevé de compte → Télécharger → CSV</li>
                      <li><strong>Boursorama :</strong> Historique → Export → CSV</li>
                    </ul>
                  </div>
                </div>
              )}

              {step === 'review' && (
                <div className="review-section">
                  <div className="review-stats">
                    <div className="stat income">
                      <i className="fas fa-arrow-down"></i>
                      <div>
                        <span className="value">{stats.totalIncome.toFixed(2)} €</span>
                        <span className="label">{stats.incomeCount} revenus</span>
                      </div>
                    </div>
                    <div className="stat expense">
                      <i className="fas fa-arrow-up"></i>
                      <div>
                        <span className="value">{stats.totalExpenses.toFixed(2)} €</span>
                        <span className="label">{stats.expenseCount} dépenses</span>
                      </div>
                    </div>
                  </div>

                  <div className="transactions-list">
                    <div className="list-header">
                      <span>{transactions.length} transactions trouvées</span>
                      <button 
                        className="btn-select-all"
                        onClick={() => {
                          const allSelected = transactions.every(t => t.selected);
                          setTransactions(prev => prev.map(t => ({ ...t, selected: !allSelected })));
                        }}
                      >
                        {transactions.every(t => t.selected) ? 'Désélectionner tout' : 'Tout sélectionner'}
                      </button>
                    </div>

                    {transactions.map(t => (
                      <div key={t.id} className={`transaction-item ${t.selected ? 'selected' : ''}`}>
                        <label className="checkbox-wrapper">
                          <input 
                            type="checkbox" 
                            checked={t.selected}
                            onChange={() => toggleTransaction(t.id)}
                          />
                          <span className="checkmark"></span>
                        </label>
                        
                        <div className="transaction-info">
                          <span className="date">{t.date.toLocaleDateString('fr-FR')}</span>
                          <span className="description">{t.description}</span>
                        </div>
                        
                        <span className={`amount ${t.isExpense ? 'expense' : 'income'}`}>
                          {t.isExpense ? '-' : '+'}{t.amount.toFixed(2)} €
                        </span>
                        
                        <select
                          value={`${t.category}:${t.type}`}
                          onChange={(e) => {
                            const [cat, type] = e.target.value.split(':');
                            updateCategory(t.id, cat, type);
                          }}
                          className="category-select"
                        >
                          <optgroup label="Revenus">
                            <option value="revenus:Salaire">Salaire</option>
                            <option value="revenus:Allocations">Allocations</option>
                            <option value="revenus:Revenus locatifs">Revenus locatifs</option>
                            <option value="revenus:Autre">Autre revenu</option>
                          </optgroup>
                          <optgroup label="Dépenses fixes">
                            <option value="depensesFixes:Loyer">Loyer</option>
                            <option value="depensesFixes:Énergie">Énergie</option>
                            <option value="depensesFixes:Télécom">Télécom</option>
                            <option value="depensesFixes:Assurance">Assurance</option>
                            <option value="depensesFixes:Crédit">Crédit</option>
                            <option value="depensesFixes:Abonnements">Abonnements</option>
                            <option value="depensesFixes:Autre">Autre fixe</option>
                          </optgroup>
                          <optgroup label="Dépenses variables">
                            <option value="depensesVariables:Courses">Courses</option>
                            <option value="depensesVariables:Restaurant">Restaurant</option>
                            <option value="depensesVariables:Carburant">Carburant</option>
                            <option value="depensesVariables:Transport">Transport</option>
                            <option value="depensesVariables:Shopping">Shopping</option>
                            <option value="depensesVariables:Loisirs">Loisirs</option>
                            <option value="depensesVariables:Santé">Santé</option>
                            <option value="depensesVariables:Autre">Autre</option>
                          </optgroup>
                          <optgroup label="Épargne">
                            <option value="epargne:Épargne">Épargne</option>
                            <option value="epargne:Virement épargne">Virement épargne</option>
                          </optgroup>
                        </select>
                      </div>
                    ))}
                  </div>

                  {error && (
                    <div className="error-message">
                      <i className="fas fa-exclamation-circle"></i>
                      {error}
                    </div>
                  )}
                </div>
              )}
            </div>

            <div className="modal-footer">
              {step === 'review' && (
                <>
                  <button className="btn-secondary" onClick={() => { setStep('upload'); setTransactions([]); }}>
                    <i className="fas fa-arrow-left"></i>
                    Retour
                  </button>
                  <button className="btn-primary" onClick={handleImport}>
                    <i className="fas fa-check"></i>
                    Importer {transactions.filter(t => t.selected).length} transactions
                  </button>
                </>
              )}
              {step === 'upload' && (
                <button className="btn-secondary" onClick={() => setShowModal(false)}>
                  Annuler
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default BankImport;
