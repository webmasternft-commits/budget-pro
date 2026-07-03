import { useState, useEffect, useCallback, useRef, useMemo, lazy, Suspense } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useSubscription } from '../context/SubscriptionContext';
import { useToast } from '../components/Toast';
import { budgetService } from '../services/budgetService';
import { unwrapApiPayload } from '../services/api';
import { formatEuro } from '../lib/formatMoney';
import { UpgradeCard, LimitCounter } from '../components/SubscriptionStatus';
import { FeatureGate, LockedFeatureOverlay } from '../components/FeatureGate';
import { FEATURES } from '../config/subscriptionConfig';
import { 
  SavingsGoals, 
  SmartAlerts, 
  SmartPredictions, 
  AIAdvice,
  QuickAddButton,
  ExpenseCalendar,
  CustomCategories
} from '../components/ProFeatures';
import {
  MultiPortfolio,
  RevenueTracker,
  InvoiceTracker,
  TaxCalculator,
  TaxReminders,
  ExpenseReports,
  FinancialReports,
  AccountantShare
} from '../components/EnterpriseFeatures';
import Sidebar from '../components/Sidebar';
import { TrialExpiredModal } from '../components/TrialBanner';
import jsPDF from 'jspdf';
import 'jspdf-autotable';
import './Dashboard.css';
import './Dashboard-aurora.css';
import './Statistics.css';
import '../components/Sidebar.css';
import '../components/ProFeatures.css';
import '../components/EnterpriseFeatures.css';
import '../components/TrialBanner.css';
import BankImport from '../components/BankImport';
import '../components/BankImport.css';
import OnboardingWizard from '../components/OnboardingWizard';
import { trackActivationCheckpoint, trackExport, trackFeatureLockedClick, trackUpgradeModalOpen } from '../lib/analytics';
import FEATURE_FLAGS from '../config/featureFlags';
import ScoreGapModule from '../components/ScoreGapModule';
import CoachPanel from '../components/CoachPanel';
import GamificationPanel from '../components/GamificationPanel';
import DashboardHeader from '../components/dashboard/DashboardHeader';
import DashboardIntro from '../components/dashboard/DashboardIntro';
import DashboardStats from '../components/dashboard/DashboardStats';
import DashboardCharts from '../components/dashboard/DashboardCharts';
import DashboardTransactions from '../components/dashboard/DashboardTransactions';
import UpgradeFeatureModal from '../components/UpgradeFeatureModal';
import UpgradeNudge from '../components/UpgradeNudge';
import { canShowUpgradeNudge, markUpgradeNudgeShown } from '../lib/upgradeNudges';
import ClientTracker from '../components/ClientTracker';
import ChargesCalendar from '../components/ChargesCalendar';

// Lazy load des graphiques pour améliorer les performances initiales
const DonutChart = lazy(() => 
  import('../components/Charts').then(module => ({ default: module.DonutChart }))
);
const BarChart = lazy(() => 
  import('../components/Charts').then(module => ({ default: module.BarChart }))
);
// Composant de chargement pour les graphiques
const ChartLoader = ({ t }) => (
  <div className="chart-loader">
    <div className="chart-loader-spinner"></div>
    <span>{t ? t('common.loading') : 'Loading...'}</span>
  </div>
);

// Mois en français pour l'API (le backend utilise les noms français)
const MONTHS = [
  'Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin',
  'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'
];

// Clés pour la traduction des mois
const MONTHS_KEYS = [
  'january', 'february', 'march', 'april', 'may', 'june',
  'july', 'august', 'september', 'october', 'november', 'december'
];

const Dashboard = () => {
  const { t, i18n } = useTranslation();
  const { user, logout } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const { currentPlan, plan, isActive, hasFeature, canUpgrade, getLimits, isTrialing, trialInfo, hasDashboardAccess } = useSubscription();
  const toast = useToast();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  useEffect(() => {
    if (searchParams.get('subscription') === 'success') {
      toast.success('Abonnement activé !');
      searchParams.delete('subscription');
      setSearchParams(searchParams, { replace: true });
    } else if (searchParams.get('canceled') === 'true') {
      toast.error(i18n.language === 'en'
        ? 'Payment canceled. You can try again anytime.'
        : 'Paiement annulé. Vous pouvez réessayer à tout moment.');
      searchParams.delete('canceled');
      setSearchParams(searchParams, { replace: true });
    }
  }, [i18n.language, navigate, searchParams, setSearchParams, toast]);

  // Helper pour afficher les mois traduits
  const getMonthDisplay = useCallback((monthIndex) => {
    return t(`dashboard.months.${MONTHS_KEYS[monthIndex]}`);
  }, [t]);
  const [currentMonth, setCurrentMonth] = useState(new Date().getMonth());
  const [currentYear] = useState(new Date().getFullYear());
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const [showCharts, setShowCharts] = useState(false);
  const [showExportMenu, setShowExportMenu] = useState(false);
  const [showProFeatures, setShowProFeatures] = useState(true);
  const [showEnterpriseFeatures, setShowEnterpriseFeatures] = useState(true);
  const [allBudgets, setAllBudgets] = useState([]);
  const [activeSection, setActiveSection] = useState('budget');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [upgradeModalFeature, setUpgradeModalFeature] = useState(null);
  const [earnedNudge, setEarnedNudge] = useState(null);
  const [showOnboardingWizard, setShowOnboardingWizard] = useState(false);
  const [checklistSnoozedUntil, setChecklistSnoozedUntil] = useState(0);
  const [activationTracked, setActivationTracked] = useState({
    income: false,
    expenses: false,
    savings: false,
    firstBudget: false
  });
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [activePortfolio, setActivePortfolio] = useState(() => {
    return localStorage.getItem('budgetpro_active_portfolio') || 'personal';
  });
  const exportMenuRef = useRef(null);
  const isInitialMount = useRef(true);
  const onboardingChecklistStorageKey = useMemo(() => {
    const userKey = user?.id || user?.email || 'anonymous';
    return `budgetpro_onboarding_checklist_snooze_${userKey}`;
  }, [user?.id, user?.email]);
  
  // Vérifier si l'utilisateur a Pro ou Enterprise
  const hasPaidPlan = Boolean(plan) && isActive;
  const hasEnterprise = plan === 'pro';
  const showUpgradeEntryPoint = !isActive || isTrialing;
  
  // Charger tous les budgets pour les statistiques et fonctionnalités Pro/Enterprise
  const loadAllBudgets = useCallback(async () => {
    try {
      const response = await budgetService.getAllBudgets(activePortfolio);
      const payload = unwrapApiPayload(response);
      setAllBudgets(payload?.budgets || []);
    } catch (err) {
      console.error('Erreur chargement tous budgets:', err);
    }
  }, [activePortfolio]);

  useEffect(() => {
    loadAllBudgets();
  }, [loadAllBudgets]);

  // Handler pour ajouter une dépense rapide (Pro feature)
  const handleQuickAddExpense = useCallback((expense) => {
    if (!data) return;
    
    const newData = { ...data };
    if (expense.type === 'fixe') {
      newData.depensesFixes = [
        ...newData.depensesFixes,
        { facture: expense.name, prevu: parseFloat(expense.amount), reel: parseFloat(expense.amount) }
      ];
    } else {
      newData.depensesVariables = [
        ...newData.depensesVariables,
        { achat: expense.name, prevu: parseFloat(expense.amount), reel: parseFloat(expense.amount) }
      ];
    }
    setData(newData);
  }, [data]);

  // Handler pour importer des données CSV (Pro feature)
  const handleCSVImport = useCallback((csvData) => {
    if (!data) return;
    
    const newData = { ...data };
    csvData.forEach(row => {
      const amount = parseFloat(row.montant || row.amount || row.debit || row.credit || 0);
      const label = row.libelle || row.label || row.description || row.nom || 'Import';
      
      if (amount > 0) {
        // C'est probablement un revenu
        newData.revenus = [
          ...newData.revenus,
          { source: label, prevu: amount, reel: amount }
        ];
      } else if (amount < 0) {
        // C'est une dépense
        newData.depensesVariables = [
          ...newData.depensesVariables,
          { achat: label, prevu: Math.abs(amount), reel: Math.abs(amount) }
        ];
      }
    });
    setData(newData);
    toast.success(`${csvData.length} transactions importées`);
  }, [data, toast]);

  // Charger le budget
  const loadBudget = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await budgetService.getBudget(MONTHS[currentMonth], currentYear, activePortfolio);
      const payload = unwrapApiPayload(response);
      const budgetData = payload?.budget?.data;
      if (!budgetData) {
        throw new Error('Données de budget absentes');
      }
      setData(budgetData);
      lastSavedDataRef.current = JSON.stringify(budgetData); // Marquer comme sauvegardé
    } catch (err) {
      console.error('Erreur chargement budget:', err);
      // Message d'erreur plus précis
      const errorMsg = err.response?.data?.message || err.message || 'Erreur inconnue';
      if (err.response?.status === 401) {
        setError('Session expirée. Veuillez vous reconnecter.');
      } else if (err.response?.status === 403) {
        setError('Accès refusé. ' + errorMsg);
      } else if (!err.response) {
        setError('Erreur de connexion au serveur. Vérifiez votre connexion internet.');
      } else {
        setError(`Impossible de charger le budget: ${errorMsg}`);
      }
    } finally {
      setLoading(false);
    }
  }, [currentMonth, currentYear, activePortfolio]);

  useEffect(() => {
    loadBudget();
  }, [loadBudget]);

  // Gérer le changement de portefeuille
  const handlePortfolioChange = useCallback((portfolioId) => {
    setActivePortfolio(portfolioId);
    localStorage.setItem('budgetpro_active_portfolio', portfolioId);
    // Le rechargement se fait automatiquement via les dépendances de useEffect
  }, []);

  // État pour le feedback de sauvegarde
  const [saveStatus, setSaveStatus] = useState('idle'); // idle, saving, saved, error, paused
  const saveTimeoutRef = useRef(null);
  const lastSaveAttemptRef = useRef(0);
  const errorCountRef = useRef(0);
  const lastSavedDataRef = useRef(null); // Pour éviter les sauvegardes en boucle
  const savePlanPromptShownRef = useRef(false);

  // Sauvegarder le budget
  const saveBudget = useCallback(async (budgetData) => {
    if (!budgetData) return;
    if (!hasDashboardAccess) {
      if (!savePlanPromptShownRef.current) {
        savePlanPromptShownRef.current = true;
        toast.info("Activez un plan pour sauvegarder vos modifications.");
        setEarnedNudge({
          trigger: 'save-locked',
          message: 'Vous avez commence votre budget. Activez un plan pour enregistrer vos modifications.',
          ctaTo: '/pricing?source=save_locked',
        });
      }
      return;
    }
    
    // Protection contre les appels trop fréquents (minimum 2 secondes entre chaque)
    const now = Date.now();
    if (now - lastSaveAttemptRef.current < 2000) {
      return;
    }
    lastSaveAttemptRef.current = now;
    
    // Si trop d'erreurs consécutives, attendre plus longtemps et notifier l'utilisateur
    if (errorCountRef.current >= 3) {
      setSaveStatus('paused');
      return;
    }
    
    try {
      setSaving(true);
      setSaveStatus('saving');
      const response = await budgetService.saveBudget(MONTHS[currentMonth], currentYear, budgetData, activePortfolio);
      // Marquer comme sauvegardé seulement après succès : sinon un save ignoré
      // (throttle/pause) serait considéré comme persisté et jamais retenté.
      lastSavedDataRef.current = JSON.stringify(budgetData);
      setSaveStatus('saved');
      errorCountRef.current = 0; // Reset le compteur d'erreurs
      const milestone = response?.data?.data?.streak?.milestone_reached;
      if (milestone) {
        toast.success(`🔥 ${milestone} jours d'affilee !`);
      }
      
      // Réinitialiser le status après 3 secondes
      if (saveTimeoutRef.current) clearTimeout(saveTimeoutRef.current);
      saveTimeoutRef.current = setTimeout(() => {
        setSaveStatus('idle');
      }, 3000);
    } catch (err) {
      console.error('Erreur sauvegarde:', err);
      errorCountRef.current += 1;
      setSaveStatus('error');
      
      // Afficher le toast seulement à la première erreur
      if (errorCountRef.current === 1) {
        toast.error('Erreur lors de la sauvegarde');
      }
      
      // Réinitialiser après 10 secondes et permettre de réessayer
      if (saveTimeoutRef.current) clearTimeout(saveTimeoutRef.current);
      saveTimeoutRef.current = setTimeout(() => {
        setSaveStatus('idle');
        errorCountRef.current = 0; // Reset pour permettre de réessayer
      }, 10000);
    } finally {
      setSaving(false);
    }
  }, [activePortfolio, currentMonth, currentYear, hasDashboardAccess, toast]);

  // Cleanup timeout on unmount
  useEffect(() => {
    return () => {
      if (saveTimeoutRef.current) clearTimeout(saveTimeoutRef.current);
    };
  }, []);

  // Copier le budget du mois précédent
  const copyPreviousMonth = useCallback(async () => {
    const prevMonth = currentMonth === 0 ? 11 : currentMonth - 1;
    const prevYear = currentMonth === 0 ? currentYear - 1 : currentYear;
    
    try {
      const response = await budgetService.getBudget(MONTHS[prevMonth], prevYear, activePortfolio);
      const payload = unwrapApiPayload(response);
      const budgetResponse = payload?.budget?.data;
      
      if (!budgetResponse) {
        toast.error(t('dashboard.loadingError') + ` - ${getMonthDisplay(prevMonth)} ${prevYear}`);
        return;
      }
      
      const prevData = budgetResponse;
      
      // Vérifier que les données existent et ont du contenu
      if (!prevData.revenus?.length && !prevData.depensesFixes?.length && 
          !prevData.depensesVariables?.length && !prevData.epargne?.length) {
        toast.error(`${getMonthDisplay(prevMonth)} - ${i18n.language === 'en' ? 'Budget is empty' : 'Budget vide'}`);
        return;
      }
      
      // Copier les données en gardant les montants prévus et en réinitialisant les réels à 0
      const copiedData = {
        revenus: (prevData.revenus || []).map(r => ({ 
          type: r.type || '', 
          prevu: parseFloat(r.prevu) || 0, 
          reel: 0 
        })),
        depensesFixes: (prevData.depensesFixes || []).map(d => ({ 
          facture: d.facture || '', 
          prevu: parseFloat(d.prevu) || 0, 
          reel: 0 
        })),
        depensesVariables: (prevData.depensesVariables || []).map(d => ({ 
          achat: d.achat || '', 
          prevu: parseFloat(d.prevu) || 0, 
          reel: 0 
        })),
        epargne: (prevData.epargne || []).map(e => ({ 
          type: e.type || '', 
          prevu: parseFloat(e.prevu) || 0, 
          reel: 0 
        }))
      };
      
      setData(copiedData);
      toast.success(i18n.language === 'en' ? `${getMonthDisplay(prevMonth)} budget copied successfully!` : `Budget de ${getMonthDisplay(prevMonth)} copié avec succès !`);
    } catch (err) {
      console.error('Erreur copie budget:', err);
      toast.error(i18n.language === 'en' ? 'Unable to copy budget' : `Impossible de copier le budget`);
    }
    // activePortfolio dans les deps : sinon la copie lit le portefeuille actif
    // au moment de la création du callback (données du mauvais portefeuille)
  }, [currentMonth, currentYear, activePortfolio, toast, t, getMonthDisplay, i18n.language]);

  // Réinitialiser le mois à zéro
  const resetCurrentMonth = useCallback(() => {
    const emptyData = {
      revenus: [{ type: 'Salaire', prevu: 0, reel: 0 }],
      depensesFixes: [{ facture: 'Loyer', prevu: 0, reel: 0 }],
      depensesVariables: [{ achat: 'Courses', prevu: 0, reel: 0 }],
      epargne: [{ type: 'Épargne', prevu: 0, reel: 0 }]
    };
    
    setData(emptyData);
    toast.success(i18n.language === 'en' ? `${getMonthDisplay(currentMonth)} budget reset` : `Budget de ${getMonthDisplay(currentMonth)} réinitialisé`);
  }, [currentMonth, toast]);

  // Gérer l'import des transactions bancaires
  const handleBankImport = useCallback((importedData) => {
    if (!data) return;
    
    // Fusionner les données importées avec les données existantes
    const mergedData = { ...data };
    
    // Fusionner chaque catégorie
    ['revenus', 'depensesFixes', 'depensesVariables', 'epargne'].forEach(category => {
      if (importedData[category] && importedData[category].length > 0) {
        const existingItems = [...(mergedData[category] || [])];
        
        importedData[category].forEach(importedItem => {
          // Trouver si le type existe déjà
          let keyField = 'type';
          if (category === 'depensesFixes') keyField = 'facture';
          if (category === 'depensesVariables') keyField = 'achat';
          
          const existingIdx = existingItems.findIndex(item => item[keyField] === importedItem[keyField]);
          
          if (existingIdx !== -1) {
            // Ajouter au montant réel existant
            existingItems[existingIdx].reel = (parseFloat(existingItems[existingIdx].reel) || 0) + (parseFloat(importedItem.reel) || 0);
          } else {
            // Ajouter comme nouvelle ligne
            existingItems.push(importedItem);
          }
        });
        
        mergedData[category] = existingItems;
      }
    });
    
    setData(mergedData);
    toast.success('Transactions importées avec succès !');
  }, [data, toast]);

  // Auto-save après chaque modification (avec debounce)
  useEffect(() => {
    // Ne pas sauvegarder au premier rendu
    if (isInitialMount.current) {
      isInitialMount.current = false;
      lastSavedDataRef.current = JSON.stringify(data);
      return;
    }

    // Ne pas sauvegarder si en cours de sauvegarde ou en erreur
    if (data && !loading && saveStatus !== 'saving' && saveStatus !== 'error') {
      // Comparer avec les dernières données sauvegardées pour éviter la boucle
      const currentDataStr = JSON.stringify(data);
      if (currentDataStr === lastSavedDataRef.current) {
        return; // Données identiques, pas besoin de sauvegarder
      }
      
      const timer = setTimeout(() => {
        saveBudget(data);
      }, 1500);
      return () => clearTimeout(timer);
    }
  }, [data, loading, saveBudget, saveStatus]);

  const updateData = (section, index, field, value) => {
    const newData = { ...data };
    newData[section] = [...newData[section]];
    
    // Convertir en nombre si c'est un champ numérique (prevu ou reel)
    let processedValue = value;
    if (field === 'prevu' || field === 'reel') {
      // Permettre la chaîne vide pour la saisie, sinon convertir en nombre
      processedValue = value === '' ? 0 : parseFloat(value) || 0;
    }
    
    newData[section][index] = {
      ...newData[section][index],
      [field]: processedValue
    };
    setData(newData);
  };

  const addRow = (section, defaultItem) => {
    const newData = { ...data };
    newData[section] = [...newData[section], defaultItem];
    setData(newData);
  };

  const deleteRow = (section, index) => {
    const newData = { ...data };
    newData[section] = newData[section].filter((_, i) => i !== index);
    setData(newData);
  };

  const calculateTotals = () => {
    if (!data) return { totalRevenus: 0, totalDepenses: 0, totalEpargne: 0, reste: 0 };
    
    const totalRevenus = data.revenus.reduce((sum, r) => sum + parseFloat(r.reel || 0), 0);
    const totalDepensesFixes = data.depensesFixes.reduce((sum, d) => sum + parseFloat(d.reel || 0), 0);
    const totalDepensesVariables = data.depensesVariables.reduce((sum, d) => sum + parseFloat(d.reel || 0), 0);
    const totalEpargne = data.epargne.reduce((sum, e) => sum + parseFloat(e.reel || 0), 0);
    const totalDepenses = totalDepensesFixes + totalDepensesVariables;
    const reste = totalRevenus - totalDepenses - totalEpargne;

    return { totalRevenus, totalDepenses, totalEpargne, reste };
  };

  const calculateRecap = () => {
    if (!data) return {};

    const recap = {
      revenus: { prevu: 0, reel: 0 },
      depensesFixes: { prevu: 0, reel: 0 },
      depensesVariables: { prevu: 0, reel: 0 },
      epargne: { prevu: 0, reel: 0 }
    };

    data.revenus.forEach(r => {
      recap.revenus.prevu += parseFloat(r.prevu || 0);
      recap.revenus.reel += parseFloat(r.reel || 0);
    });

    data.depensesFixes.forEach(d => {
      recap.depensesFixes.prevu += parseFloat(d.prevu || 0);
      recap.depensesFixes.reel += parseFloat(d.reel || 0);
    });

    data.depensesVariables.forEach(d => {
      recap.depensesVariables.prevu += parseFloat(d.prevu || 0);
      recap.depensesVariables.reel += parseFloat(d.reel || 0);
    });

    data.epargne.forEach(e => {
      recap.epargne.prevu += parseFloat(e.prevu || 0);
      recap.epargne.reel += parseFloat(e.reel || 0);
    });

    return recap;
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  // Fermer le menu d'export quand on clique ailleurs
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (exportMenuRef.current && !exportMenuRef.current.contains(event.target)) {
        setShowExportMenu(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Export CSV
  const handleExportCSV = () => {
    if (!data) return;
    
    const monthName = MONTHS[currentMonth];
    const recap = calculateRecap();
    
    // Créer le contenu CSV
    let csvContent = '\uFEFF'; // BOM pour UTF-8
    csvContent += `Budget ${monthName} ${currentYear}\n\n`;
    
    // Revenus
    csvContent += 'REVENUS\n';
    csvContent += 'Type,Prévu,Réel\n';
    data.revenus.forEach(r => {
      csvContent += `"${r.type}",${r.prevu},${r.reel}\n`;
    });
    csvContent += `Total Revenus,${recap.revenus.prevu},${recap.revenus.reel}\n\n`;
    
    // Dépenses Fixes
    csvContent += 'DÉPENSES FIXES\n';
    csvContent += 'Facture,Prévu,Réel\n';
    data.depensesFixes.forEach(d => {
      csvContent += `"${d.facture}",${d.prevu},${d.reel}\n`;
    });
    csvContent += `Total Dépenses Fixes,${recap.depensesFixes.prevu},${recap.depensesFixes.reel}\n\n`;
    
    // Dépenses Variables
    csvContent += 'DÉPENSES VARIABLES\n';
    csvContent += 'Achat,Prévu,Réel\n';
    data.depensesVariables.forEach(d => {
      csvContent += `"${d.achat}",${d.prevu},${d.reel}\n`;
    });
    csvContent += `Total Dépenses Variables,${recap.depensesVariables.prevu},${recap.depensesVariables.reel}\n\n`;
    
    // Épargne
    csvContent += 'ÉPARGNE\n';
    csvContent += 'Type,Prévu,Réel\n';
    data.epargne.forEach(e => {
      csvContent += `"${e.type}",${e.prevu},${e.reel}\n`;
    });
    csvContent += `Total Épargne,${recap.epargne.prevu},${recap.epargne.reel}\n\n`;
    
    // Résumé
    const totals = calculateTotals();
    csvContent += 'RÉSUMÉ\n';
    csvContent += `Total Revenus,,${totals.totalRevenus}\n`;
    csvContent += `Total Dépenses,,${totals.totalDepenses}\n`;
    csvContent += `Total Épargne,,${totals.totalEpargne}\n`;
    csvContent += `Reste à dépenser,,${totals.reste}\n`;
    
    // Télécharger
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `budget-${monthName}-${currentYear}.csv`;
    link.click();
    URL.revokeObjectURL(url);
    
    setShowExportMenu(false);
    trackExport('csv');
    triggerEarnedNudge(
      'report-exported',
      'Votre export est pret, passez Pro pour debloquer des rapports avances et des recommandations actionnables.'
    );
    toast.success('Budget exporté en CSV avec succès');
  };

  // Export PDF
  const handleExportPDF = () => {
    if (!data) return;
    
    const monthName = MONTHS[currentMonth];
    const recap = calculateRecap();
    const totals = calculateTotals();
    
    // Créer le document PDF
    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.getWidth();
    
    // Titre
    doc.setFontSize(22);
    doc.setTextColor(102, 126, 234); // Couleur primaire
    doc.text('BudgetPro', pageWidth / 2, 20, { align: 'center' });
    
    doc.setFontSize(16);
    doc.setTextColor(60, 60, 60);
    doc.text(`Budget ${monthName} ${currentYear}`, pageWidth / 2, 30, { align: 'center' });
    
    doc.setFontSize(10);
    doc.setTextColor(120, 120, 120);
    doc.text(`Généré le ${new Date().toLocaleDateString('fr-FR')}`, pageWidth / 2, 38, { align: 'center' });
    
    let yPos = 50;
    
    // Résumé en haut
    doc.setFillColor(240, 240, 255);
    doc.roundedRect(14, yPos, pageWidth - 28, 30, 3, 3, 'F');
    
    doc.setFontSize(10);
    doc.setTextColor(60, 60, 60);
    
    const summaryItems = [
      { label: 'Revenus', value: totals.totalRevenus, color: [16, 185, 129] },
      { label: 'Dépenses', value: totals.totalDepenses, color: [239, 68, 68] },
      { label: 'Épargne', value: totals.totalEpargne, color: [59, 130, 246] },
      { label: 'Reste', value: totals.reste, color: totals.reste >= 0 ? [16, 185, 129] : [239, 68, 68] }
    ];
    
    const colWidth = (pageWidth - 28) / 4;
    summaryItems.forEach((item, i) => {
      const x = 14 + colWidth * i + colWidth / 2;
      doc.setTextColor(100, 100, 100);
      doc.text(item.label, x, yPos + 12, { align: 'center' });
      doc.setTextColor(...item.color);
      doc.setFontSize(12);
      doc.text(`${item.value.toFixed(2)} €`, x, yPos + 22, { align: 'center' });
      doc.setFontSize(10);
    });
    
    yPos += 40;
    
    // Fonction pour créer un tableau
    const createTable = (title, headers, rows, totalsRow) => {
      doc.setFontSize(12);
      doc.setTextColor(102, 126, 234);
      doc.text(title, 14, yPos);
      yPos += 5;
      
      doc.autoTable({
        startY: yPos,
        head: [headers],
        body: [...rows, totalsRow],
        theme: 'striped',
        headStyles: { 
          fillColor: [102, 126, 234],
          textColor: 255,
          fontStyle: 'bold'
        },
        footStyles: {
          fillColor: [240, 240, 240],
          textColor: [60, 60, 60],
          fontStyle: 'bold'
        },
        alternateRowStyles: { fillColor: [250, 250, 255] },
        margin: { left: 14, right: 14 },
        styles: { fontSize: 9 }
      });
      
      yPos = doc.lastAutoTable.finalY + 10;
    };
    
    // Revenus
    createTable(
      '💵 Revenus',
      ['Type', 'Prévu', 'Réel'],
      data.revenus.map(r => [r.type || '-', `${parseFloat(r.prevu || 0).toFixed(2)} €`, `${parseFloat(r.reel || 0).toFixed(2)} €`]),
      ['TOTAL', `${recap.revenus.prevu.toFixed(2)} €`, `${recap.revenus.reel.toFixed(2)} €`]
    );
    
    // Vérifier si on a besoin d'une nouvelle page
    if (yPos > 220) {
      doc.addPage();
      yPos = 20;
    }
    
    // Dépenses Fixes
    createTable(
      '🏠 Dépenses Fixes',
      ['Facture', 'Prévu', 'Réel'],
      data.depensesFixes.map(d => [d.facture || '-', `${parseFloat(d.prevu || 0).toFixed(2)} €`, `${parseFloat(d.reel || 0).toFixed(2)} €`]),
      ['TOTAL', `${recap.depensesFixes.prevu.toFixed(2)} €`, `${recap.depensesFixes.reel.toFixed(2)} €`]
    );
    
    // Vérifier si on a besoin d'une nouvelle page
    if (yPos > 220) {
      doc.addPage();
      yPos = 20;
    }
    
    // Dépenses Variables
    createTable(
      '🛒 Dépenses Variables',
      ['Achat', 'Prévu', 'Réel'],
      data.depensesVariables.map(d => [d.achat || '-', `${parseFloat(d.prevu || 0).toFixed(2)} €`, `${parseFloat(d.reel || 0).toFixed(2)} €`]),
      ['TOTAL', `${recap.depensesVariables.prevu.toFixed(2)} €`, `${recap.depensesVariables.reel.toFixed(2)} €`]
    );
    
    // Vérifier si on a besoin d'une nouvelle page
    if (yPos > 220) {
      doc.addPage();
      yPos = 20;
    }
    
    // Épargne
    createTable(
      '🏦 Épargne',
      ['Type', 'Prévu', 'Réel'],
      data.epargne.map(e => [e.type || '-', `${parseFloat(e.prevu || 0).toFixed(2)} €`, `${parseFloat(e.reel || 0).toFixed(2)} €`]),
      ['TOTAL', `${recap.epargne.prevu.toFixed(2)} €`, `${recap.epargne.reel.toFixed(2)} €`]
    );
    
    // Sections Pro - Analytics avancés
    if (currentPlan === 'pro') {
      // Nouvelle page pour analytics Pro
      doc.addPage();
      yPos = 20;
      
      // Titre section Pro
      doc.setFontSize(16);
      doc.setTextColor(102, 126, 234);
      doc.text('📊 Analyse Pro', pageWidth / 2, yPos, { align: 'center' });
      yPos += 15;
      
      // Score de santé financière
      const savingsRate = totals.totalRevenus > 0 ? (totals.totalEpargne / totals.totalRevenus) * 100 : 0;
      const fixedExpenseRate = totals.totalRevenus > 0 ? ((recap.depensesFixes?.reel || 0) / totals.totalRevenus) * 100 : 0;
      let healthScore = 50;
      healthScore += savingsRate >= 20 ? 20 : savingsRate;
      healthScore += fixedExpenseRate <= 35 ? 15 : Math.max(0, 15 - (fixedExpenseRate - 35) / 2);
      healthScore += totals.reste >= 0 ? 15 : Math.max(-15, totals.reste / 100);
      healthScore = Math.min(100, Math.max(0, Math.round(healthScore)));
      
      doc.setFillColor(240, 240, 255);
      doc.roundedRect(14, yPos, pageWidth - 28, 45, 3, 3, 'F');
      
      doc.setFontSize(12);
      doc.setTextColor(60, 60, 60);
      doc.text('Score de Santé Financière', 20, yPos + 15);
      
      // Score avec couleur conditionnelle
      const scoreColor = healthScore >= 70 ? [16, 185, 129] : healthScore >= 40 ? [245, 158, 11] : [239, 68, 68];
      doc.setFontSize(28);
      doc.setTextColor(...scoreColor);
      doc.text(`${healthScore}/100`, pageWidth - 40, yPos + 28, { align: 'center' });
      
      const scoreLabel = healthScore >= 80 ? 'Excellent' : healthScore >= 60 ? 'Bon' : healthScore >= 40 ? 'Moyen' : 'À améliorer';
      doc.setFontSize(10);
      doc.text(scoreLabel, pageWidth - 40, yPos + 38, { align: 'center' });
      
      yPos += 55;
      
      // Indicateurs clés
      doc.setFontSize(12);
      doc.setTextColor(102, 126, 234);
      doc.text('📈 Indicateurs Clés', 14, yPos);
      yPos += 8;
      
      const indicators = [
        { label: 'Taux d\'épargne', value: `${savingsRate.toFixed(1)}%`, target: '≥ 20%', ok: savingsRate >= 20 },
        { label: 'Charges fixes / Revenus', value: `${fixedExpenseRate.toFixed(1)}%`, target: '≤ 35%', ok: fixedExpenseRate <= 35 },
        { label: 'Solde mensuel', value: `${totals.reste.toFixed(2)} €`, target: '≥ 0 €', ok: totals.reste >= 0 },
        { label: 'Épargne mensuelle', value: `${totals.totalEpargne.toFixed(2)} €`, target: 'Objectif atteint', ok: totals.totalEpargne > 0 }
      ];
      
      doc.autoTable({
        startY: yPos,
        head: [['Indicateur', 'Valeur', 'Objectif', 'Statut']],
        body: indicators.map(ind => [
          ind.label,
          ind.value,
          ind.target,
          ind.ok ? '✓ OK' : '⚠ Attention'
        ]),
        theme: 'striped',
        headStyles: { fillColor: [102, 126, 234], textColor: 255 },
        columnStyles: {
          3: { textColor: indicators.map(i => i.ok ? [16, 185, 129] : [239, 68, 68]) }
        },
        margin: { left: 14, right: 14 },
        styles: { fontSize: 9 }
      });
      
      yPos = doc.lastAutoTable.finalY + 15;
      
      // Conseils personnalisés
      doc.setFontSize(12);
      doc.setTextColor(102, 126, 234);
      doc.text('💡 Conseils Personnalisés', 14, yPos);
      yPos += 8;
      
      const tips = [];
      if (savingsRate < 20) tips.push('Augmentez votre épargne pour atteindre 20% de vos revenus.');
      if (fixedExpenseRate > 35) tips.push('Réduisez vos charges fixes qui dépassent 35% de vos revenus.');
      if (totals.reste < 0) tips.push('Attention au déficit ! Revoyez vos dépenses variables.');
      if (totals.totalEpargne === 0) tips.push('Mettez en place une épargne automatique même petite.');
      if (tips.length === 0) tips.push('Félicitations ! Votre budget est bien équilibré. Continuez ainsi !');
      
      doc.setFontSize(9);
      doc.setTextColor(60, 60, 60);
      tips.forEach((tip, i) => {
        doc.text(`• ${tip}`, 16, yPos + (i * 6));
      });
      
      yPos += tips.length * 6 + 15;
      
      // Répartition des dépenses par catégorie
      if (yPos < 200) {
        doc.setFontSize(12);
        doc.setTextColor(102, 126, 234);
        doc.text('🏷️ Répartition par Type', 14, yPos);
        yPos += 8;
        
        const totalDep = totals.totalDepenses || 1;
        const repartition = [
          { cat: 'Dépenses Fixes', montant: recap.depensesFixes?.reel || 0 },
          { cat: 'Dépenses Variables', montant: recap.depensesVariables?.reel || 0 }
        ];
        
        doc.autoTable({
          startY: yPos,
          head: [['Catégorie', 'Montant', '% du Total']],
          body: repartition.map(r => [
            r.cat,
            `${r.montant.toFixed(2)} €`,
            `${((r.montant / totalDep) * 100).toFixed(1)}%`
          ]),
          theme: 'striped',
          headStyles: { fillColor: [102, 126, 234], textColor: 255 },
          margin: { left: 14, right: 14 },
          styles: { fontSize: 9 }
        });
      }
    }
    
    // Footer
    const pageCount = doc.internal.getNumberOfPages();
    for (let i = 1; i <= pageCount; i++) {
      doc.setPage(i);
      doc.setFontSize(8);
      doc.setTextColor(150, 150, 150);
      doc.text(
        `BudgetPro${currentPlan === 'pro' ? ' Pro' : ''} - Page ${i}/${pageCount}`,
        pageWidth / 2,
        doc.internal.pageSize.getHeight() - 10,
        { align: 'center' }
      );
    }
    
    // Télécharger
    doc.save(`budget-${monthName}-${currentYear}${currentPlan === 'pro' ? '-pro' : ''}.pdf`);
    
    setShowExportMenu(false);
    trackExport('pdf');
    triggerEarnedNudge(
      'report-exported',
      'Votre export est pret, passez Pro pour debloquer des rapports avances et des recommandations actionnables.'
    );
    toast.success('Budget exporté en PDF avec succès');
  };

  // Export JSON (ancien export)
  const handleExportJSON = async () => {
    try {
      const response = await budgetService.exportBudgets();
      const payload = unwrapApiPayload(response);
      const dataStr = JSON.stringify(payload?.budgets || [], null, 2);
      const dataBlob = new Blob([dataStr], { type: 'application/json' });
      const url = URL.createObjectURL(dataBlob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `budgets-export-${new Date().toISOString().split('T')[0]}.json`;
      link.click();
      URL.revokeObjectURL(url);
      setShowExportMenu(false);
      triggerEarnedNudge(
        'report-exported',
        'Votre export est pret, passez Pro pour debloquer des rapports avances et des recommandations actionnables.'
      );
      toast.success('Export téléchargé avec succès');
    } catch (err) {
      console.error('Erreur export:', err);
      toast.error('Erreur lors de l\'export');
    }
  };

  // Données pour les graphiques
  const chartData = useMemo(() => {
    if (!data) return { donut: [], bar: [] };
    
    const recap = calculateRecap();
    
    const donutData = [
      { label: 'Dépenses Fixes', value: recap.depensesFixes?.reel || 0, color: '#ef4444' },
      { label: 'Dépenses Variables', value: recap.depensesVariables?.reel || 0, color: '#f59e0b' },
      { label: 'Épargne', value: recap.epargne?.reel || 0, color: '#10b981' }
    ].filter(d => d.value > 0);
    
    const barData = [
      { label: 'Revenus', prevu: recap.revenus?.prevu || 0, reel: recap.revenus?.reel || 0 },
      { label: 'Dép. Fixes', prevu: recap.depensesFixes?.prevu || 0, reel: recap.depensesFixes?.reel || 0 },
      { label: 'Dép. Var.', prevu: recap.depensesVariables?.prevu || 0, reel: recap.depensesVariables?.reel || 0 },
      { label: 'Épargne', prevu: recap.epargne?.prevu || 0, reel: recap.epargne?.reel || 0 }
    ];
    
    return { donut: donutData, bar: barData };
  }, [data]);

  // Années disponibles pour les statistiques
  const availableYears = useMemo(() => {
    const years = [...new Set(allBudgets.map(b => b.year))];
    if (years.length === 0) years.push(new Date().getFullYear());
    return years.sort((a, b) => b - a);
  }, [allBudgets]);

  // Filtrer les budgets par année pour les statistiques
  const yearBudgets = useMemo(() => {
    return allBudgets.filter(b => b.year === selectedYear);
  }, [allBudgets, selectedYear]);

  // Statistiques annuelles
  const annualStats = useMemo(() => {
    if (yearBudgets.length === 0) {
      return {
        totalRevenus: 0,
        totalDepenses: 0,
        totalDepensesFixes: 0,
        totalDepensesVariables: 0,
        totalEpargne: 0,
        moyenneRevenus: 0,
        moyenneDepenses: 0,
        tauxEpargne: 0,
        monthlyData: MONTHS.map(month => ({ month: month.substring(0, 3), revenus: 0, depenses: 0, epargne: 0 }))
      };
    }

    let totalRevenus = 0;
    let totalDepensesFixes = 0;
    let totalDepensesVariables = 0;
    let totalEpargne = 0;

    const monthlyData = MONTHS.map((month) => {
      const budget = yearBudgets.find(b => b.month === month);
      if (!budget || !budget.data) {
        return { month: month.substring(0, 3), revenus: 0, depenses: 0, epargne: 0 };
      }

      const budgetData = budget.data;
      const revenus = budgetData.revenus?.reduce((sum, r) => sum + parseFloat(r.reel || 0), 0) || 0;
      const depFixes = budgetData.depensesFixes?.reduce((sum, d) => sum + parseFloat(d.reel || 0), 0) || 0;
      const depVar = budgetData.depensesVariables?.reduce((sum, d) => sum + parseFloat(d.reel || 0), 0) || 0;
      const epargne = budgetData.epargne?.reduce((sum, e) => sum + parseFloat(e.reel || 0), 0) || 0;

      totalRevenus += revenus;
      totalDepensesFixes += depFixes;
      totalDepensesVariables += depVar;
      totalEpargne += epargne;

      return {
        month: month.substring(0, 3),
        revenus,
        depenses: depFixes + depVar,
        epargne
      };
    });

    const totalDepenses = totalDepensesFixes + totalDepensesVariables;
    const monthsWithData = yearBudgets.length;

    return {
      totalRevenus,
      totalDepenses,
      totalDepensesFixes,
      totalDepensesVariables,
      totalEpargne,
      moyenneRevenus: monthsWithData > 0 ? totalRevenus / monthsWithData : 0,
      moyenneDepenses: monthsWithData > 0 ? totalDepenses / monthsWithData : 0,
      tauxEpargne: totalRevenus > 0 ? (totalEpargne / totalRevenus) * 100 : 0,
      monthlyData
    };
  }, [yearBudgets]);

  // Données pour le donut chart des statistiques annuelles
  const statsDonutData = useMemo(() => {
    return [
      { label: 'Dép. Fixes', value: annualStats.totalDepensesFixes, color: '#ef4444' },
      { label: 'Dép. Variables', value: annualStats.totalDepensesVariables, color: '#f59e0b' },
      { label: 'Épargne', value: annualStats.totalEpargne, color: '#10b981' }
    ].filter(d => d.value > 0);
  }, [annualStats]);

  const hasIncomeConfigured = (data?.revenus || []).some(r => (parseFloat(r.prevu) || 0) > 0 || (parseFloat(r.reel) || 0) > 0);
  const hasExpensesConfigured = (data?.depensesFixes || []).some(d => (parseFloat(d.prevu) || 0) > 0 || (parseFloat(d.reel) || 0) > 0)
    || (data?.depensesVariables || []).some(d => (parseFloat(d.prevu) || 0) > 0 || (parseFloat(d.reel) || 0) > 0);
  const hasSavingsConfigured = (data?.epargne || []).some(e => (parseFloat(e.prevu) || 0) > 0 || (parseFloat(e.reel) || 0) > 0);
  const hasConfiguredBudget = hasIncomeConfigured || hasExpensesConfigured || hasSavingsConfigured;
  const activationProgress = [Boolean(user?.onboardingCompleted), hasIncomeConfigured, hasExpensesConfigured, hasSavingsConfigured]
    .filter(Boolean).length;
  const onboardingChecklistProgress = [
    Boolean(user?.onboardingCompleted),
    hasIncomeConfigured,
    (hasExpensesConfigured || hasSavingsConfigured),
  ].filter(Boolean).length;
  const onboardingChecklistCompleted = onboardingChecklistProgress >= 3;
  const onboardingChecklistSnoozed = checklistSnoozedUntil > Date.now();
  const showOnboardingChecklist = activeSection === 'budget'
    && !onboardingChecklistCompleted
    && !onboardingChecklistSnoozed;

  useEffect(() => {
    const raw = localStorage.getItem(onboardingChecklistStorageKey);
    if (!raw) {
      setChecklistSnoozedUntil(0);
      return;
    }

    const parsed = Number(raw);
    setChecklistSnoozedUntil(Number.isFinite(parsed) ? parsed : 0);
  }, [onboardingChecklistStorageKey]);

  useEffect(() => {
    localStorage.setItem(onboardingChecklistStorageKey, String(checklistSnoozedUntil));
  }, [onboardingChecklistStorageKey, checklistSnoozedUntil]);

  useEffect(() => {
    if (onboardingChecklistCompleted && checklistSnoozedUntil !== 0) {
      setChecklistSnoozedUntil(0);
    }
  }, [onboardingChecklistCompleted, checklistSnoozedUntil]);

  const handleSnoozeOnboardingChecklist = useCallback(() => {
    const next = Date.now() + (24 * 60 * 60 * 1000);
    setChecklistSnoozedUntil(next);
    toast.success(i18n.language === 'en' ? 'Checklist hidden for 24 hours' : 'Checklist masquee pour 24h');
  }, [toast, i18n.language]);

  useEffect(() => {
    if (!data) return;
    if (hasIncomeConfigured && !activationTracked.income) {
      trackActivationCheckpoint('income_configured');
      setActivationTracked(prev => ({ ...prev, income: true }));
    }
    if (hasExpensesConfigured && !activationTracked.expenses) {
      trackActivationCheckpoint('expenses_configured');
      setActivationTracked(prev => ({ ...prev, expenses: true }));
    }
    if (hasSavingsConfigured && !activationTracked.savings) {
      trackActivationCheckpoint('savings_configured');
      setActivationTracked(prev => ({ ...prev, savings: true }));
    }
    if (activationProgress === 4 && !activationTracked.firstBudget) {
      trackActivationCheckpoint('activation_complete');
      setActivationTracked(prev => ({ ...prev, firstBudget: true }));
    }
  }, [data, hasIncomeConfigured, hasExpensesConfigured, hasSavingsConfigured, activationProgress, activationTracked]);

  // Données pour le bar chart mensuel des statistiques
  const statsBarData = useMemo(() => {
    return annualStats.monthlyData.map(m => ({
      label: m.month,
      prevu: m.revenus,
      reel: m.depenses
    }));
  }, [annualStats]);

  // IMPORTANT : ces hooks doivent rester déclarés AVANT les returns anticipés
  // (erreur/chargement) ci-dessous, sinon l'ordre des hooks change entre le
  // premier rendu (loading) et les suivants -> crash "Rendered more hooks".
  const triggerEarnedNudge = useCallback((trigger, message) => {
    if (!showUpgradeEntryPoint || !canUpgrade) return false;
    if (!canShowUpgradeNudge(trigger)) return false;

    markUpgradeNudgeShown(trigger);
    setEarnedNudge({
      trigger,
      message,
      ctaTo: `/pricing?source=earned_nudge&trigger=${encodeURIComponent(trigger)}`,
    });
    return true;
  }, [showUpgradeEntryPoint, canUpgrade]);

  const openUpgradeModal = useCallback((featureKey, metadata = {}) => {
    const feature = featureKey || 'pro-experience';
    trackUpgradeModalOpen({
      feature,
      source: metadata.source || 'dashboard',
    });

    if (metadata.fromLockedClick) {
      trackFeatureLockedClick({
        feature,
        source: metadata.source || 'dashboard',
        location: metadata.location || 'dashboard_feature_card',
      });
    }

    if (featureKey === 'coach-ai') {
      const shown = triggerEarnedNudge(
        'coach-tried',
        'Vous avez testé le parcours Coach IA, passez Pro pour recevoir un plan d’action personnalisé chaque semaine.'
      );
      if (shown) return;
    }
    setUpgradeModalFeature(feature);
  }, [triggerEarnedNudge]);

  const closeUpgradeModal = useCallback(() => {
    setUpgradeModalFeature(null);
  }, []);

  const handleUpgradeFromModal = useCallback(() => {
    const feature = upgradeModalFeature || 'pro-experience';
    navigate(`/pricing?source=dashboard_feature_gate&feature=${encodeURIComponent(feature)}`);
  }, [navigate, upgradeModalFeature]);

  // Affichage en cas d'erreur de chargement
  if (error && !data) {
    return (
      <div className="loading-screen">
        <div className="error-icon">⚠️</div>
        <p className="error-message">{error}</p>
        <button className="btn btn-primary" onClick={loadBudget}>
          {i18n.language === 'en' ? 'Retry' : 'Réessayer'}
        </button>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="loading-screen">
        <div className="loader-spinner"></div>
        <p>{i18n.language === 'en' ? 'Loading your budget...' : 'Chargement de votre budget...'}</p>
      </div>
    );
  }

  const totals = calculateTotals();
  const recap = calculateRecap();
  const budgetPercent = totals.totalRevenus > 0
    ? Math.min((totals.totalDepenses / totals.totalRevenus) * 100, 100)
    : 0;

  // Handler pour changer de section via sidebar
  const handleSectionChange = (section) => {
    setActiveSection(section);
    if (section === 'charts') {
      setShowCharts(true);
    } else if (section === 'pro-features') {
      setShowProFeatures(true);
    } else if (section === 'enterprise-features') {
      setShowEnterpriseFeatures(true);
    }
  };

  // Handler pour ouvrir le menu export
  const handleOpenExport = () => {
    setShowExportMenu(!showExportMenu);
  };

  return (
    <div className="dashboard-layout">
      {/* Sidebar Desktop */}
      <Sidebar 
        activeSection={activeSection}
        onSectionChange={handleSectionChange}
        onExport={handleOpenExport}
        isMobileMenuOpen={isMobileMenuOpen}
        setIsMobileMenuOpen={setIsMobileMenuOpen}
        showUpgradeEntryPoint={showUpgradeEntryPoint}
      />

      {/* Main Content */}
      <div className="dashboard-main">
        <DashboardHeader
          activeSection={activeSection}
          t={t}
          i18n={i18n}
          currentMonth={currentMonth}
          currentYear={currentYear}
          getMonthDisplay={getMonthDisplay}
          hasEnterprise={hasEnterprise}
          activePortfolio={activePortfolio}
          handlePortfolioChange={handlePortfolioChange}
          canUpgrade={canUpgrade}
          showUpgradeEntryPoint={showUpgradeEntryPoint}
          navigate={navigate}
          exportMenuRef={exportMenuRef}
          showExportMenu={showExportMenu}
          setShowExportMenu={setShowExportMenu}
          handleExportPDF={handleExportPDF}
          handleExportCSV={handleExportCSV}
          handleExportJSON={handleExportJSON}
          hasPaidPlan={hasPaidPlan}
          handleCSVImport={handleCSVImport}
          saveStatus={saveStatus}
          isMobileMenuOpen={isMobileMenuOpen}
          setIsMobileMenuOpen={setIsMobileMenuOpen}
        />

        {/* Content Container */}
        <div className="dashboard-content">
      {earnedNudge && (
        <UpgradeNudge
          message={earnedNudge.message}
          ctaLabel="Commencer l'essai Pro (7 jours)"
          to={earnedNudge.ctaTo}
          onClose={() => setEarnedNudge(null)}
        />
      )}

      <DashboardIntro
        activeSection={activeSection}
        i18n={i18n}
        user={user}
        isTrialing={isTrialing}
        trialDaysLeft={trialInfo?.daysRemaining ?? null}
        hasIncomeConfigured={hasIncomeConfigured}
        hasExpensesConfigured={hasExpensesConfigured}
        hasSavingsConfigured={hasSavingsConfigured}
        setShowOnboardingWizard={setShowOnboardingWizard}
        showOnboardingChecklist={showOnboardingChecklist}
        onboardingChecklistProgress={onboardingChecklistProgress}
        handleSnoozeOnboardingChecklist={handleSnoozeOnboardingChecklist}
        hasPaidPlan={hasPaidPlan}
        canUpgrade={canUpgrade}
        onRequestUpgrade={openUpgradeModal}
        handleSectionChange={handleSectionChange}
      />

      <DashboardStats
        activeSection={activeSection}
        i18n={i18n}
        totals={totals}
        t={t}
      />

      <DashboardCharts
        activeSection={activeSection}
        showCharts={showCharts}
        i18n={i18n}
        chartData={chartData}
        budgetPercent={budgetPercent}
        ChartLoader={ChartLoader}
      />

      {/* Budget Section - visible uniquement en mode budget */}
      {activeSection === 'budget' && (
      <DashboardTransactions
        activeSection={activeSection}
        MONTHS={MONTHS}
        currentMonth={currentMonth}
        setCurrentMonth={setCurrentMonth}
        getMonthDisplay={getMonthDisplay}
        copyPreviousMonth={copyPreviousMonth}
        resetCurrentMonth={resetCurrentMonth}
        i18n={i18n}
        t={t}
        budgetPercent={budgetPercent}
        saveStatus={saveStatus}
        bankImportNode={(
          <BankImport
            onImport={handleBankImport}
            currentMonth={MONTHS[currentMonth]}
            currentYear={currentYear}
          />
        )}
      >
        {!hasConfiguredBudget && (
          <section className="dashboard-empty-state" aria-label={i18n.language === 'en' ? 'Get started state' : 'État de démarrage'}>
            <div className="dashboard-empty-icon" aria-hidden="true">🐯</div>
            <h3>{i18n.language === 'en' ? 'Ready to build your first budget?' : 'Prêt à construire votre premier budget ?'}</h3>
            <p>
              {i18n.language === 'en'
                ? 'Start with your income and expenses to unlock charts, missions and personalized recommendations.'
                : 'Commencez par vos revenus et dépenses pour débloquer graphiques, missions et recommandations personnalisées.'}
            </p>
            <button type="button" className="btn-primary" onClick={() => setShowOnboardingWizard(true)}>
              <i className="fas fa-rocket"></i>
              {i18n.language === 'en' ? 'Launch setup assistant' : 'Lancer l assistant de configuration'}
            </button>
          </section>
        )}

        {/* Récapitulatif */}
        <div className="section">
          <div className="section-header">
            <h2 className="section-title">
              <div className="section-icon">
                <i className="fas fa-chart-pie"></i>
              </div>
              {t('dashboard.overview')}
            </h2>
          </div>
          <div className="recap-cards">
            {Object.entries(recap).map(([key, value]) => {
              const ecart = value.reel - value.prevu;
              const isPositiveGood = key === 'revenus' || key === 'epargne';
              const ecartClass = ecart === 0 ? 'neutral' : 
                               (isPositiveGood ? (ecart > 0 ? 'positive' : 'negative') : 
                                                (ecart > 0 ? 'negative' : 'positive'));
              
              const labels = {
                revenus: i18n.language === 'en' ? '💵 Income' : '💵 Revenus',
                depensesFixes: i18n.language === 'en' ? '🏠 Fixed Expenses' : '🏠 Dépenses Fixes',
                depensesVariables: i18n.language === 'en' ? '🛒 Variable Expenses' : '🛒 Dépenses Variables',
                epargne: i18n.language === 'en' ? '🏦 Savings' : '🏦 Épargne'
              };
              
              return (
                <div className="recap-card" key={key}>
                  <div className="recap-label">{labels[key] || key}</div>
                  <div className="recap-values">
                    <div className="recap-amount prevu">
                      <div className="recap-amount-label">{t('dashboard.planned')}</div>
                      <div className="recap-amount-value">{formatEuro(value.prevu, i18n.language)}</div>
                    </div>
                    <div className="recap-amount reel">
                      <div className="recap-amount-label">{t('dashboard.actual')}</div>
                      <div className="recap-amount-value">{formatEuro(value.reel, i18n.language)}</div>
                    </div>
                  </div>
                  <div className={`recap-ecart ${ecartClass}`}>
                    <span className="ecart-label">{t('dashboard.difference')}</span>
                    <span className="ecart-value">
                      {ecart > 0 ? '+' : ''}{formatEuro(ecart, i18n.language)}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Revenus */}
        <div className="section">
          <div className="section-header">
            <h2 className="section-title">
              <div className="section-icon">
                <i className="fas fa-wallet"></i>
              </div>
              {t('dashboard.income')}
            </h2>
          </div>
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th scope="col">{t('common.type')}</th>
                  <th scope="col">{t('dashboard.planned')}</th>
                  <th scope="col">{t('dashboard.actual')}</th>
                  <th scope="col" style={{ width: '50px' }}></th>
                </tr>
              </thead>
              <tbody>
                {data?.revenus?.map((revenu, index) => (
                  <tr key={index}>
                    <td>
                      <input
                        type="text"
                        value={revenu.type}
                        onChange={(e) => updateData('revenus', index, 'type', e.target.value)}
                      />
                    </td>
                    <td>
                      <input
                        type="number"
                        value={revenu.prevu}
                        onChange={(e) => updateData('revenus', index, 'prevu', e.target.value)}
                      />
                    </td>
                    <td>
                      <input
                        type="number"
                        value={revenu.reel}
                        onChange={(e) => updateData('revenus', index, 'reel', e.target.value)}
                      />
                    </td>
                    <td>
                      {data.revenus.length > 1 && (
                        <button
                          className="btn btn-delete"
                          onClick={() => deleteRow('revenus', index)}
                        >
                          <i className="fas fa-trash"></i>
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
                <tr className="total-row">
                  <td><strong>TOTAL</strong></td>
                  <td><strong>{formatEuro(data?.revenus?.reduce((sum, r) => sum + parseFloat(r.prevu || 0), 0), i18n.language)}</strong></td>
                  <td><strong>{formatEuro(data?.revenus?.reduce((sum, r) => sum + parseFloat(r.reel || 0), 0), i18n.language)}</strong></td>
                  <td></td>
                </tr>
              </tbody>
            </table>
          </div>
          <button
            className="btn btn-add"
            onClick={() => addRow('revenus', { type: '', prevu: 0, reel: 0 })}
          >
            <i className="fas fa-plus"></i>
            {t('dashboard.addIncome')}
          </button>
        </div>

        {/* Dépenses Fixes */}
        <div className="section">
          <div className="section-header">
            <h2 className="section-title">
              <div className="section-icon">
                <i className="fas fa-home"></i>
              </div>
              {t('dashboard.fixedExpenses')}
            </h2>
          </div>
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th scope="col">{t('dashboard.bill')}</th>
                  <th scope="col">{t('dashboard.planned')}</th>
                  <th scope="col">{t('dashboard.actual')}</th>
                  <th scope="col" style={{ width: '50px' }}></th>
                </tr>
              </thead>
              <tbody>
                {data?.depensesFixes?.map((depense, index) => (
                  <tr key={index}>
                    <td>
                      <input
                        type="text"
                        value={depense.facture}
                        onChange={(e) => updateData('depensesFixes', index, 'facture', e.target.value)}
                      />
                    </td>
                    <td>
                      <input
                        type="number"
                        value={depense.prevu}
                        onChange={(e) => updateData('depensesFixes', index, 'prevu', e.target.value)}
                      />
                    </td>
                    <td>
                      <input
                        type="number"
                        value={depense.reel}
                        onChange={(e) => updateData('depensesFixes', index, 'reel', e.target.value)}
                      />
                    </td>
                    <td>
                      {data.depensesFixes.length > 1 && (
                        <button
                          className="btn btn-delete"
                          onClick={() => deleteRow('depensesFixes', index)}
                        >
                          <i className="fas fa-trash"></i>
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
                <tr className="total-row">
                  <td><strong>TOTAL</strong></td>
                  <td><strong>{formatEuro(data?.depensesFixes?.reduce((sum, d) => sum + parseFloat(d.prevu || 0), 0), i18n.language)}</strong></td>
                  <td><strong>{formatEuro(data?.depensesFixes?.reduce((sum, d) => sum + parseFloat(d.reel || 0), 0), i18n.language)}</strong></td>
                  <td></td>
                </tr>
              </tbody>
            </table>
          </div>
          <button
            className="btn btn-add"
            onClick={() => addRow('depensesFixes', { facture: '', prevu: 0, reel: 0 })}
          >
            <i className="fas fa-plus"></i>
            {i18n.language === 'en' ? 'Add fixed expense' : 'Ajouter une dépense fixe'}
          </button>
        </div>

        {/* Dépenses Variables */}
        <div className="section">
          <div className="section-header">
            <h2 className="section-title">
              <div className="section-icon">
                <i className="fas fa-shopping-cart"></i>
              </div>
              {t('dashboard.variableExpenses')}
            </h2>
          </div>
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th scope="col">{t('dashboard.purchase')}</th>
                  <th scope="col">{t('dashboard.planned')}</th>
                  <th scope="col">{t('dashboard.actual')}</th>
                  <th scope="col" style={{ width: '50px' }}></th>
                </tr>
              </thead>
              <tbody>
                {data?.depensesVariables?.map((depense, index) => (
                  <tr key={index}>
                    <td>
                      <input
                        type="text"
                        value={depense.achat}
                        onChange={(e) => updateData('depensesVariables', index, 'achat', e.target.value)}
                      />
                    </td>
                    <td>
                      <input
                        type="number"
                        value={depense.prevu}
                        onChange={(e) => updateData('depensesVariables', index, 'prevu', e.target.value)}
                      />
                    </td>
                    <td>
                      <input
                        type="number"
                        value={depense.reel}
                        onChange={(e) => updateData('depensesVariables', index, 'reel', e.target.value)}
                      />
                    </td>
                    <td>
                      {data.depensesVariables.length > 1 && (
                        <button
                          className="btn btn-delete"
                          onClick={() => deleteRow('depensesVariables', index)}
                        >
                          <i className="fas fa-trash"></i>
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
                <tr className="total-row">
                  <td><strong>TOTAL</strong></td>
                  <td><strong>{formatEuro(data?.depensesVariables?.reduce((sum, d) => sum + parseFloat(d.prevu || 0), 0), i18n.language)}</strong></td>
                  <td><strong>{formatEuro(data?.depensesVariables?.reduce((sum, d) => sum + parseFloat(d.reel || 0), 0), i18n.language)}</strong></td>
                  <td></td>
                </tr>
              </tbody>
            </table>
          </div>
          <button
            className="btn btn-add"
            onClick={() => addRow('depensesVariables', { achat: '', prevu: 0, reel: 0 })}
          >
            <i className="fas fa-plus"></i>
            {i18n.language === 'en' ? 'Add variable expense' : 'Ajouter une dépense variable'}
          </button>
        </div>

        {/* Épargne */}
        <div className="section">
          <div className="section-header">
            <h2 className="section-title">
              <div className="section-icon">
                <i className="fas fa-piggy-bank"></i>
              </div>
              {t('dashboard.savings')}
            </h2>
          </div>
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th scope="col">{t('common.type')}</th>
                  <th scope="col">{t('dashboard.planned')}</th>
                  <th scope="col">{t('dashboard.actual')}</th>
                  <th scope="col" style={{ width: '50px' }}></th>
                </tr>
              </thead>
              <tbody>
                {data?.epargne?.map((epargne, index) => (
                  <tr key={index}>
                    <td>
                      <input
                        type="text"
                        value={epargne.type}
                        onChange={(e) => updateData('epargne', index, 'type', e.target.value)}
                      />
                    </td>
                    <td>
                      <input
                        type="number"
                        value={epargne.prevu}
                        onChange={(e) => updateData('epargne', index, 'prevu', e.target.value)}
                      />
                    </td>
                    <td>
                      <input
                        type="number"
                        value={epargne.reel}
                        onChange={(e) => updateData('epargne', index, 'reel', e.target.value)}
                      />
                    </td>
                    <td>
                      {data.epargne.length > 1 && (
                        <button
                          className="btn btn-delete"
                          onClick={() => deleteRow('epargne', index)}
                        >
                          <i className="fas fa-trash"></i>
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
                <tr className="total-row">
                  <td><strong>TOTAL</strong></td>
                  <td><strong>{formatEuro(data?.epargne?.reduce((sum, e) => sum + parseFloat(e.prevu || 0), 0), i18n.language)}</strong></td>
                  <td><strong>{formatEuro(data?.epargne?.reduce((sum, e) => sum + parseFloat(e.reel || 0), 0), i18n.language)}</strong></td>
                  <td></td>
                </tr>
              </tbody>
            </table>
          </div>
          <button
            className="btn btn-add"
            onClick={() => addRow('epargne', { type: '', prevu: 0, reel: 0 })}
          >
            <i className="fas fa-plus"></i>
            {i18n.language === 'en' ? 'Add savings' : 'Ajouter une épargne'}
          </button>
        </div>
      </DashboardTransactions>
      )}
      {/* Fin section Budget */}

        {/* ENTERPRISE: Fonctionnalités Entreprise EN PREMIER pour les utilisateurs Enterprise */}
        {hasEnterprise && (activeSection === 'budget' || activeSection === 'enterprise-features') && (
          <div className="enterprise-features-section enterprise-priority">
            <div className="enterprise-features-header" onClick={() => setShowEnterpriseFeatures(!showEnterpriseFeatures)}>
              <h2>
                <i className="fas fa-briefcase"></i>
                {t('dashboard.enterprise.title')}
              </h2>
              <span className="enterprise-badge">{i18n.language === 'en' ? 'PRIORITY' : 'PRIORITAIRE'}</span>
              <button className="btn-toggle-enterprise">
                <i className={`fas fa-chevron-${showEnterpriseFeatures ? 'up' : 'down'}`}></i>
              </button>
            </div>
            
            {showEnterpriseFeatures && (
              <div className="enterprise-features-grid">
                {/* Sélecteur de portefeuille mis en avant */}
                <div className="portfolio-selector-card">
                  <div className="portfolio-selector-header">
                    <i className="fas fa-folder-open"></i>
                    <h3>{i18n.language === 'en' ? 'Active Portfolio' : 'Portefeuille actif'}</h3>
                  </div>
                  <div className="portfolio-selector-options">
                    <button 
                      className={`portfolio-option ${activePortfolio === 'personal' ? 'active' : ''}`}
                      onClick={() => handlePortfolioChange('personal')}
                    >
                      <i className="fas fa-user"></i>
                      <span>{t('dashboard.portfolio.personal')}</span>
                    </button>
                    <button 
                      className={`portfolio-option ${activePortfolio === 'professional' ? 'active' : ''}`}
                      onClick={() => handlePortfolioChange('professional')}
                    >
                      <i className="fas fa-building"></i>
                      <span>{t('dashboard.portfolio.professional')}</span>
                    </button>
                    <button 
                      className={`portfolio-option ${activePortfolio === 'investment' ? 'active' : ''}`}
                      onClick={() => handlePortfolioChange('investment')}
                    >
                      <i className="fas fa-chart-line"></i>
                      <span>{i18n.language === 'en' ? 'Investment' : 'Investissement'}</span>
                    </button>
                    <button 
                      className={`portfolio-option ${activePortfolio === 'savings' ? 'active' : ''}`}
                      onClick={() => handlePortfolioChange('savings')}
                    >
                      <i className="fas fa-piggy-bank"></i>
                      <span>{t('dashboard.savings')}</span>
                    </button>
                  </div>
                </div>

                {/* Suivi CA - Important pour indépendants */}
                <RevenueTracker budgetData={data} allBudgets={allBudgets} />
                
                {/* Calculateur charges - Important pour indépendants */}
                <TaxCalculator />
                
                {/* Rappels fiscaux */}
                <TaxReminders />
                
                {/* Gestion factures */}
                <InvoiceTracker />
                
                {/* Notes de frais */}
                <ExpenseReports />
                
                {/* Rapports financiers */}
                <FinancialReports budgetData={data} allBudgets={allBudgets} />
                
                {/* Multi-portefeuille détaillé */}
                <MultiPortfolio 
                  budgetData={data} 
                  onSwitchPortfolio={handlePortfolioChange}
                  activePortfolioId={activePortfolio}
                />
                
                {/* Partage comptable */}
                <AccountantShare />
              </div>
            )}
          </div>
        )}

        {/* PRO Features Section - visible pour Pro et Enterprise (après Enterprise pour Enterprise) */}
        {hasPaidPlan && (activeSection === 'budget' || activeSection === 'pro-features') && (
          <div className="pro-features-section">
            <div className="pro-features-header" onClick={() => setShowProFeatures(!showProFeatures)}>
              <h2>
                <i className="fas fa-crown"></i>
                Fonctionnalités Pro
              </h2>
              <button className="btn-toggle-pro">
                <i className={`fas fa-chevron-${showProFeatures ? 'up' : 'down'}`}></i>
              </button>
            </div>
            
            {showProFeatures && (
              <div className="pro-features-grid">
                {/* Module Score + Gap sous feature flag */}
                {FEATURE_FLAGS.SCORE_MODULE_ENABLED && <ScoreGapModule />}
                
                {/* Alertes intelligentes */}
                <SmartAlerts budgetData={data} allBudgets={allBudgets} />
                
                {/* Objectifs d'épargne */}
                <SavingsGoals budgetData={data} allBudgets={allBudgets} />
                
                {/* Prévisions */}
                <SmartPredictions budgetData={data} allBudgets={allBudgets} />
                
                {/* Conseils IA */}
                <AIAdvice budgetData={data} allBudgets={allBudgets} />
                
                {/* Calendrier des dépenses */}
                <ExpenseCalendar budgetData={data} allBudgets={allBudgets} />
                
                {/* Catégories personnalisées */}
                <CustomCategories budgetData={data} />
                
              </div>
            )}
          </div>
        )}

        {/* Coach IA - page dédiée */}
        {hasPaidPlan && FEATURE_FLAGS.COACH_ENABLED && activeSection === 'coach-ai' && (
          <div className="pro-focus-page">
            <div className="pro-focus-intro">
              <h3>Coach IA personnalisé</h3>
              <p>Recevez un plan d'action sur 14 jours adapté à votre profil.</p>
              <small>Aperçu réservé aux membres</small>
            </div>
            <CoachPanel />
          </div>
        )}

        {/* Missions - page dédiée */}
        {hasPaidPlan && FEATURE_FLAGS.GAMIFICATION_ENABLED && activeSection === 'missions-weekly' && (
          <div className="pro-focus-page">
            <div className="pro-focus-intro">
              <h3>Missions hebdomadaires</h3>
              <p>Des micro-actions chaque semaine pour améliorer votre score.</p>
              <div className="pro-focus-tags">
                <span>Suivre dépenses</span>
                <span>Épargner 50€</span>
              </div>
            </div>
            <GamificationPanel view="missions" />
          </div>
        )}

        {/* Badges - page dédiée */}
        {hasPaidPlan && FEATURE_FLAGS.GAMIFICATION_ENABLED && activeSection === 'badges-progression' && (
          <div className="pro-focus-page">
            <div className="pro-focus-intro">
              <h3>Badges & progression</h3>
              <p>15 badges à débloquer. Devenez Maître Tigre 🐯</p>
              <div className="pro-focus-emojis" aria-hidden="true">
                <span>🏆</span>
                <span>⭐</span>
                <span>🔒</span>
                <span>🔒</span>
                <span>🔒</span>
              </div>
            </div>
            <GamificationPanel view="badges" />
          </div>
        )}

        {/* Streak - page dédiée */}
        {hasPaidPlan && FEATURE_FLAGS.GAMIFICATION_ENABLED && activeSection === 'streak-tracking' && (
          <div className="pro-focus-page">
            <div className="pro-focus-intro">
              <h3>Streak & suivi</h3>
              <p>Suivez votre régularité jour après jour.</p>
            </div>
            <GamificationPanel view="streak" />
          </div>
        )}

        {/* Statistics Section - visible uniquement en mode statistics */}
        {activeSection === 'statistics' && (
          <div className="statistics-section">
            {/* Header avec sélecteur d'année */}
            <div className="statistics-header-inline">
              <div className="stats-header-left">
                <h2>
                  <i className="fas fa-chart-bar"></i>
                  Analyse pour {selectedYear}
                </h2>
              </div>
              <div className="stats-header-right">
                <select 
                  value={selectedYear} 
                  onChange={(e) => setSelectedYear(parseInt(e.target.value))}
                  className="year-select"
                >
                  {availableYears.map(year => (
                    <option key={year} value={year}>{year}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Cards résumé */}
            <div className="summary-cards">
              <div className="summary-card revenus">
                <div className="summary-icon">
                  <i className="fas fa-wallet"></i>
                </div>
                <div className="summary-info">
                  <span className="summary-label">Total Revenus</span>
                  <span className="summary-value">{annualStats.totalRevenus.toFixed(2)} €</span>
                  <span className="summary-detail">Moy. {annualStats.moyenneRevenus.toFixed(2)} €/mois</span>
                </div>
              </div>

              <div className="summary-card depenses">
                <div className="summary-icon">
                  <i className="fas fa-credit-card"></i>
                </div>
                <div className="summary-info">
                  <span className="summary-label">Total Dépenses</span>
                  <span className="summary-value">{annualStats.totalDepenses.toFixed(2)} €</span>
                  <span className="summary-detail">Moy. {annualStats.moyenneDepenses.toFixed(2)} €/mois</span>
                </div>
              </div>

              <div className="summary-card epargne">
                <div className="summary-icon">
                  <i className="fas fa-piggy-bank"></i>
                </div>
                <div className="summary-info">
                  <span className="summary-label">Total Épargne</span>
                  <span className="summary-value">{annualStats.totalEpargne.toFixed(2)} €</span>
                  <span className="summary-detail">Taux: {annualStats.tauxEpargne.toFixed(1)}%</span>
                </div>
              </div>

              <div className="summary-card balance">
                <div className="summary-icon">
                  <i className="fas fa-balance-scale"></i>
                </div>
                <div className="summary-info">
                  <span className="summary-label">Balance</span>
                  <span className={`summary-value ${annualStats.totalRevenus - annualStats.totalDepenses - annualStats.totalEpargne >= 0 ? 'positive' : 'negative'}`}>
                    {(annualStats.totalRevenus - annualStats.totalDepenses - annualStats.totalEpargne).toFixed(2)} €
                  </span>
                  <span className="summary-detail">Revenus - Dépenses - Épargne</span>
                </div>
              </div>
            </div>

            {/* Graphiques */}
            <div className="charts-row">
              <div className="chart-section">
                <h3>Répartition des Dépenses</h3>
                {statsDonutData.length > 0 ? (
                  <Suspense fallback={<ChartLoader />}>
                    <DonutChart data={statsDonutData} size={250} />
                  </Suspense>
                ) : (
                  <p className="no-data">Aucune donnée disponible</p>
                )}
              </div>

              <div className="chart-section wide">
                <h3>Évolution Mensuelle (Revenus vs Dépenses)</h3>
                <Suspense fallback={<ChartLoader />}>
                  <BarChart data={statsBarData} height={250} />
                </Suspense>
              </div>
            </div>

            {/* Tableau mensuel */}
            <div className="monthly-table-section">
              <h3>Détail Mensuel</h3>
              <div className="table-container">
                <table>
                  <thead>
                    <tr>
                      <th scope="col">Mois</th>
                      <th scope="col">Revenus</th>
                      <th scope="col">Dépenses</th>
                      <th scope="col">Épargne</th>
                      <th scope="col">Balance</th>
                    </tr>
                  </thead>
                  <tbody>
                    {annualStats.monthlyData.map((m, index) => {
                      const balance = m.revenus - m.depenses - m.epargne;
                      return (
                        <tr key={index}>
                          <td><strong>{MONTHS[index]}</strong></td>
                          <td className="revenus">{m.revenus.toFixed(2)} €</td>
                          <td className="depenses">{m.depenses.toFixed(2)} €</td>
                          <td className="epargne">{m.epargne.toFixed(2)} €</td>
                          <td className={balance >= 0 ? 'positive' : 'negative'}>
                            {balance.toFixed(2)} €
                          </td>
                        </tr>
                      );
                    })}
                    <tr className="total-row">
                      <td><strong>TOTAL</strong></td>
                      <td className="revenus"><strong>{annualStats.totalRevenus.toFixed(2)} €</strong></td>
                      <td className="depenses"><strong>{annualStats.totalDepenses.toFixed(2)} €</strong></td>
                      <td className="epargne"><strong>{annualStats.totalEpargne.toFixed(2)} €</strong></td>
                      <td className={(annualStats.totalRevenus - annualStats.totalDepenses - annualStats.totalEpargne) >= 0 ? 'positive' : 'negative'}>
                        <strong>{(annualStats.totalRevenus - annualStats.totalDepenses - annualStats.totalEpargne).toFixed(2)} €</strong>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* Client Tracker Section */}
        {activeSection === 'clients' && (
          <ClientTracker />
        )}

        {/* Charges Calendar Section */}
        {activeSection === 'charges-calendar' && (
          <ChargesCalendar />
        )}

        {/* Upgrade Card - affiché si l'utilisateur peut upgrader */}
        {canUpgrade && activeSection === 'budget' && (
          <div className="upgrade-section">
            <UpgradeCard />
          </div>
        )}

        {/* Bouton saisie rapide - Pro/Enterprise */}
        {hasPaidPlan && activeSection === 'budget' && (
          <QuickAddButton onAddExpense={handleQuickAddExpense} />
        )}

        </div>{/* End dashboard-content */}

        {/* Bottom Navigation Mobile */}
        <nav className="bottom-nav">
          <button 
            className={`bottom-nav-item ${activeSection === 'budget' ? 'active' : ''}`}
            onClick={() => handleSectionChange('budget')}
          >
            <i className="fas fa-home"></i>
            <span>Budget</span>
          </button>
          <button 
            className={`bottom-nav-item ${activeSection === 'charts' ? 'active' : ''}`}
            onClick={() => handleSectionChange('charts')}
          >
            <i className="fas fa-chart-pie"></i>
            <span>{i18n.language === 'en' ? 'Charts' : 'Graphiques'}</span>
          </button>
          <button 
            className={`bottom-nav-item ${activeSection === 'statistics' ? 'active' : ''}`}
            onClick={() => handleSectionChange('statistics')}
          >
            <i className="fas fa-chart-bar"></i>
            <span>Stats</span>
          </button>
          <button
            className={`bottom-nav-item ${activeSection === 'clients' ? 'active' : ''}`}
            onClick={() => handleSectionChange('clients')}
          >
            <i className="fas fa-users"></i>
            <span>Clients</span>
          </button>
          <button
            className={`bottom-nav-item ${activeSection === 'charges-calendar' ? 'active' : ''}`}
            onClick={() => handleSectionChange('charges-calendar')}
          >
            <i className="fas fa-calendar-check"></i>
            <span>Charges</span>
          </button>
          {hasPaidPlan && (
            <button 
              className={`bottom-nav-item ${activeSection === 'pro-features' ? 'active' : ''}`}
              onClick={() => handleSectionChange('pro-features')}
            >
              <i className="fas fa-star"></i>
              <span>Pro</span>
            </button>
          )}
          {showUpgradeEntryPoint && (
            <button
              className="bottom-nav-item"
              onClick={() => navigate('/pricing')}
              aria-label={i18n.language === 'en' ? 'Start Pro trial (7 days)' : "Commencer l'essai Pro (7 jours)"}
            >
              <i className="fas fa-rocket"></i>
              <span>{i18n.language === 'en' ? 'Start Pro trial (7 days)' : "Commencer l'essai Pro (7 jours)"}</span>
            </button>
          )}
          <button 
            className="bottom-nav-item"
            onClick={() => setIsMobileMenuOpen(true)}
          >
            <i className="fas fa-ellipsis-h"></i>
            <span>{i18n.language === 'en' ? 'More' : 'Plus'}</span>
          </button>
        </nav>
      </div>{/* End dashboard-main */}

      {/* Modal bloquant quand l'essai est expiré */}
      <TrialExpiredModal />

      {/* Wizard interactif de configuration du budget */}
      <OnboardingWizard
        forceVisible={showOnboardingWizard}
        onComplete={() => {
          setShowOnboardingWizard(false);
          loadBudget();
          loadAllBudgets();
          toast.success(i18n.language === 'en' ? 'Budget created successfully!' : 'Budget créé avec succès !');
        }}
        onSkip={() => {
          setShowOnboardingWizard(false);
        }}
      />

      <UpgradeFeatureModal
        isOpen={Boolean(upgradeModalFeature)}
        featureKey={upgradeModalFeature}
        onClose={closeUpgradeModal}
        onUpgrade={handleUpgradeFromModal}
      />
    </div>
  );
};

export default Dashboard;
