import { useState, useMemo, useCallback } from "react";
import { Link } from "react-router-dom";

// ─── Types ───────────────────────────────────────────────────────────────────

interface OnboardingData {
  // Step 1
  prenom: string;
  statut: string;
  activite: string;
  anciennete: string;
  // Step 2
  modeCA: "ca" | "tjm";
  caMensuel: number;
  tjm: number;
  joursParMois: number;
  nbClients: number;
  revenuType: "regulier" | "variable";
  // Step 3
  frequenceURSSAF: "mensuel" | "trimestriel";
  tvaAssujetti: boolean;
  chargesRecurrentes: Record<string, { checked: boolean; montant: number }>;
  // Step 4
  chargesPerso: number;
  objectifEpargne: number;
  objectifVersement: number;
  // Step 5 (computed)
}

const defaultCharges: Record<string, { checked: boolean; montant: number }> = {
  mutuelle: { checked: false, montant: 50 },
  prevoyance: { checked: false, montant: 30 },
  rcPro: { checked: false, montant: 25 },
  loyerBureau: { checked: false, montant: 200 },
  comptable: { checked: false, montant: 80 },
  abonnements: { checked: false, montant: 50 },
};

const chargeLabels: Record<string, string> = {
  mutuelle: "Mutuelle",
  prevoyance: "Prévoyance",
  rcPro: "RC Pro (assurance)",
  loyerBureau: "Loyer bureau / coworking",
  comptable: "Comptable",
  abonnements: "Abonnements SaaS",
};

const initialData: OnboardingData = {
  prenom: "",
  statut: "",
  activite: "",
  anciennete: "",
  modeCA: "ca",
  caMensuel: 5000,
  tjm: 400,
  joursParMois: 18,
  nbClients: 2,
  revenuType: "regulier",
  frequenceURSSAF: "mensuel",
  tvaAssujetti: false,
  chargesRecurrentes: { ...defaultCharges },
  chargesPerso: 1200,
  objectifEpargne: 300,
  objectifVersement: 3000,
};

// ─── Statut options ──────────────────────────────────────────────────────────

const statuts = [
  {
    id: "micro_bic",
    label: "Micro BIC",
    desc: "Activités commerciales, achat/revente",
    icon: "🛒",
  },
  {
    id: "micro_bnc",
    label: "Micro BNC",
    desc: "Prestations de services, libéral",
    icon: "💼",
  },
  {
    id: "eurl_is",
    label: "EURL IS",
    desc: "Société unipersonnelle, impôt sur les sociétés",
    icon: "🏢",
  },
  {
    id: "eurl_ir",
    label: "EURL IR",
    desc: "Société unipersonnelle, impôt sur le revenu",
    icon: "📋",
  },
  {
    id: "sasu",
    label: "SASU",
    desc: "Assimilé salarié, dividendes possibles",
    icon: "🏛️",
  },
  {
    id: "portage",
    label: "Portage salarial",
    desc: "Salarié d'une société de portage",
    icon: "🤝",
  },
];

const activites = [
  { id: "dev", label: "Développement", icon: "💻" },
  { id: "design", label: "Design", icon: "🎨" },
  { id: "consulting", label: "Consulting", icon: "📊" },
  { id: "redaction", label: "Rédaction", icon: "✍️" },
  { id: "formation", label: "Formation", icon: "🎓" },
  { id: "marketing", label: "Marketing", icon: "📣" },
  { id: "autre", label: "Autre", icon: "🔧" },
];

const anciennetes = [
  { id: "lt1", label: "< 1 an", desc: "Je débute" },
  { id: "1to3", label: "1-3 ans", desc: "En croissance" },
  { id: "gt3", label: "> 3 ans", desc: "Expérimenté" },
];

// ─── Steps config ────────────────────────────────────────────────────────────

const steps = [
  { label: "Profil", icon: "👤" },
  { label: "Revenus", icon: "💰" },
  { label: "Charges", icon: "📑" },
  { label: "Budget", icon: "🎯" },
  { label: "Résultat", icon: "🚀" },
];

// ─── Helpers ─────────────────────────────────────────────────────────────────

function formatEuro(n: number): string {
  return new Intl.NumberFormat("fr-FR", {
    style: "currency",
    currency: "EUR",
    maximumFractionDigits: 0,
  }).format(n);
}

function computeHealthScore(data: OnboardingData): number {
  let score = 50;
  const ca =
    data.modeCA === "ca"
      ? data.caMensuel
      : data.tjm * data.joursParMois;

  // Revenue level
  if (ca >= 5000) score += 15;
  else if (ca >= 3000) score += 10;
  else score += 5;

  // Multiple clients
  if (data.nbClients >= 3) score += 10;
  else if (data.nbClients >= 2) score += 5;

  // Regular income
  if (data.revenuType === "regulier") score += 5;

  // Savings goal
  if (data.objectifEpargne > 0) score += 10;

  // Charges coverage
  const totalCharges =
    data.chargesPerso +
    Object.values(data.chargesRecurrentes)
      .filter((c) => c.checked)
      .reduce((sum, c) => sum + c.montant, 0);
  const netEstimate = ca * 0.6; // rough estimate after social charges
  if (netEstimate > totalCharges + data.objectifEpargne + data.objectifVersement) {
    score += 10;
  }

  return Math.min(100, Math.max(0, score));
}

function getScoreColor(score: number): string {
  if (score >= 75) return "text-green-600";
  if (score >= 50) return "text-orange-500";
  return "text-red-500";
}

function getScoreBarColor(score: number): string {
  if (score >= 75) return "bg-green-500";
  if (score >= 50) return "bg-orange-500";
  return "bg-red-500";
}

function getScoreLabel(score: number): string {
  if (score >= 80) return "Excellent ! 🎉";
  if (score >= 65) return "Bonne santé 👍";
  if (score >= 50) return "Peut mieux faire 💪";
  return "Attention requise ⚠️";
}

// ─── Component ───────────────────────────────────────────────────────────────

export default function FreelanceOnboarding() {
  const [currentStep, setCurrentStep] = useState(0);
  const [data, setData] = useState<OnboardingData>(initialData);
  const [direction, setDirection] = useState<"next" | "prev">("next");

  const updateData = useCallback(
    <K extends keyof OnboardingData>(key: K, value: OnboardingData[K]) => {
      setData((prev) => ({ ...prev, [key]: value }));
    },
    []
  );

  const goNext = useCallback(() => {
    if (currentStep < 4) {
      setDirection("next");
      setCurrentStep((s) => s + 1);
    }
  }, [currentStep]);

  const goPrev = useCallback(() => {
    if (currentStep > 0) {
      setDirection("prev");
      setCurrentStep((s) => s - 1);
    }
  }, [currentStep]);

  // Pre-fill step 3 based on statut
  const handleStatutChange = useCallback(
    (statutId: string) => {
      updateData("statut", statutId);
      // Smart pre-fill
      if (statutId === "micro_bic" || statutId === "micro_bnc") {
        updateData("tvaAssujetti", false);
        updateData("frequenceURSSAF", "mensuel");
      } else if (statutId === "sasu" || statutId === "eurl_is") {
        updateData("tvaAssujetti", true);
        updateData("frequenceURSSAF", "trimestriel");
      } else if (statutId === "portage") {
        updateData("tvaAssujetti", false);
      }
    },
    [updateData]
  );

  const ca = useMemo(
    () =>
      data.modeCA === "ca"
        ? data.caMensuel
        : data.tjm * data.joursParMois,
    [data.modeCA, data.caMensuel, data.tjm, data.joursParMois]
  );

  const healthScore = useMemo(() => computeHealthScore(data), [data]);

  const totalChargesRecurrentes = useMemo(
    () =>
      Object.values(data.chargesRecurrentes)
        .filter((c) => c.checked)
        .reduce((sum, c) => sum + c.montant, 0),
    [data.chargesRecurrentes]
  );

  const progressPct = ((currentStep + 1) / 5) * 100;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="border-b border-gray-100 bg-white">
        <div className="mx-auto flex max-w-4xl items-center justify-between px-4 py-4">
          <Link to="/" className="flex items-center gap-1.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-600">
              <span className="text-sm font-bold text-white">B</span>
            </div>
            <span className="text-xl font-bold text-gray-900">
              Budget<span className="text-blue-600">Pro</span>
            </span>
          </Link>
          <Link
            to="/"
            className="text-sm text-gray-500 hover:text-gray-700 transition-colors"
          >
            ← Retour au site
          </Link>
        </div>
      </header>

      {/* Stepper */}
      <div className="mx-auto max-w-3xl px-4 pt-8">
        <div className="flex items-center justify-between">
          {steps.map((step, i) => (
            <div key={i} className="flex flex-1 items-center">
              <div className="flex flex-col items-center">
                <div
                  className={`flex h-10 w-10 items-center justify-center rounded-full text-sm font-bold transition-all duration-300 ${
                    i < currentStep
                      ? "bg-green-500 text-white"
                      : i === currentStep
                      ? "bg-blue-600 text-white shadow-lg shadow-blue-600/30"
                      : "bg-gray-200 text-gray-400"
                  }`}
                >
                  {i < currentStep ? (
                    <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                    </svg>
                  ) : (
                    <span>{step.icon}</span>
                  )}
                </div>
                <span
                  className={`mt-2 text-xs font-medium hidden sm:block ${
                    i <= currentStep ? "text-gray-700" : "text-gray-400"
                  }`}
                >
                  {step.label}
                </span>
              </div>
              {i < steps.length - 1 && (
                <div className="mx-2 h-0.5 flex-1">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${
                      i < currentStep ? "bg-green-500" : "bg-gray-200"
                    }`}
                  />
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Progress bar */}
        <div className="mt-6 h-1.5 w-full overflow-hidden rounded-full bg-gray-200">
          <div
            className="h-full rounded-full bg-blue-600 transition-all duration-500"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </div>

      {/* Content */}
      <div className="mx-auto max-w-2xl px-4 py-10">
        <div
          key={currentStep}
          className={`transition-all duration-400 ${
            direction === "next"
              ? "animate-in slide-in-from-right-4 fade-in"
              : "animate-in slide-in-from-left-4 fade-in"
          }`}
        >
          {currentStep === 0 && (
            <Step1
              data={data}
              updateData={updateData}
              onStatutChange={handleStatutChange}
            />
          )}
          {currentStep === 1 && (
            <Step2 data={data} updateData={updateData} />
          )}
          {currentStep === 2 && (
            <Step3 data={data} updateData={updateData} />
          )}
          {currentStep === 3 && (
            <Step4 data={data} updateData={updateData} />
          )}
          {currentStep === 4 && (
            <Step5
              data={data}
              ca={ca}
              healthScore={healthScore}
              totalChargesRecurrentes={totalChargesRecurrentes}
            />
          )}
        </div>
      </div>

      {/* Bottom nav */}
      <div className="fixed bottom-0 left-0 right-0 border-t border-gray-100 bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-2xl items-center justify-between px-4 py-4">
          <button
            onClick={goPrev}
            disabled={currentStep === 0}
            className={`inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-medium transition-all ${
              currentStep === 0
                ? "text-gray-300 cursor-not-allowed"
                : "text-gray-600 hover:bg-gray-100"
            }`}
          >
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
            </svg>
            Précédent
          </button>

          <div className="flex items-center gap-3">
            {currentStep < 4 && (
              <button
                onClick={goNext}
                className="text-xs text-gray-400 hover:text-gray-600 transition-colors"
              >
                Passer cette étape
              </button>
            )}
            {currentStep < 4 ? (
              <button
                onClick={goNext}
                className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-2.5 text-sm font-semibold text-white shadow-md shadow-blue-600/20 transition-all hover:bg-blue-700 hover:-translate-y-0.5"
              >
                Suivant
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                </svg>
              </button>
            ) : (
              <Link
                to="/"
                className="inline-flex items-center gap-2 rounded-xl bg-orange-500 px-6 py-2.5 text-sm font-semibold text-white shadow-md shadow-orange-500/20 transition-all hover:bg-orange-600 hover:-translate-y-0.5"
              >
                Accéder à mon dashboard
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M13 7l5 5m0 0l-5 5m5-5H6" />
                </svg>
              </Link>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Step 1: Profil ──────────────────────────────────────────────────────────

function Step1({
  data,
  updateData,
  onStatutChange,
}: {
  data: OnboardingData;
  updateData: <K extends keyof OnboardingData>(key: K, value: OnboardingData[K]) => void;
  onStatutChange: (id: string) => void;
}) {
  return (
    <div className="space-y-8">
      <div className="text-center">
        <span className="text-4xl">👤</span>
        <h2 className="mt-3 text-2xl font-bold text-gray-900">
          Ton profil freelance
        </h2>
        <p className="mt-2 text-gray-500">
          Dis-nous en un peu plus sur toi pour personnaliser ton expérience.
        </p>
      </div>

      {/* Prénom */}
      <div>
        <label className="block text-sm font-semibold text-gray-700 mb-2">
          Prénom
        </label>
        <input
          type="text"
          value={data.prenom}
          onChange={(e) => updateData("prenom", e.target.value)}
          placeholder="Comment tu t'appelles ?"
          className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-900 placeholder:text-gray-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 transition-all"
        />
      </div>

      {/* Statut juridique */}
      <div>
        <label className="block text-sm font-semibold text-gray-700 mb-3">
          Statut juridique
        </label>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {statuts.map((s) => (
            <button
              key={s.id}
              onClick={() => onStatutChange(s.id)}
              className={`flex flex-col items-center gap-2 rounded-xl border-2 p-4 text-center transition-all ${
                data.statut === s.id
                  ? "border-blue-500 bg-blue-50 shadow-md shadow-blue-500/10"
                  : "border-gray-200 bg-white hover:border-gray-300 hover:shadow-sm"
              }`}
            >
              <span className="text-2xl">{s.icon}</span>
              <span className="text-sm font-semibold text-gray-900">
                {s.label}
              </span>
              <span className="text-xs text-gray-500 leading-tight">
                {s.desc}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Activité principale */}
      <div>
        <label className="block text-sm font-semibold text-gray-700 mb-3">
          Activité principale
        </label>
        <div className="flex flex-wrap gap-2">
          {activites.map((a) => (
            <button
              key={a.id}
              onClick={() => updateData("activite", a.id)}
              className={`inline-flex items-center gap-2 rounded-full border-2 px-4 py-2 text-sm font-medium transition-all ${
                data.activite === a.id
                  ? "border-blue-500 bg-blue-50 text-blue-700"
                  : "border-gray-200 bg-white text-gray-600 hover:border-gray-300"
              }`}
            >
              <span>{a.icon}</span>
              {a.label}
            </button>
          ))}
        </div>
      </div>

      {/* Ancienneté */}
      <div>
        <label className="block text-sm font-semibold text-gray-700 mb-3">
          Ancienneté en freelance
        </label>
        <div className="grid grid-cols-3 gap-3">
          {anciennetes.map((a) => (
            <button
              key={a.id}
              onClick={() => updateData("anciennete", a.id)}
              className={`rounded-xl border-2 p-4 text-center transition-all ${
                data.anciennete === a.id
                  ? "border-blue-500 bg-blue-50 shadow-md shadow-blue-500/10"
                  : "border-gray-200 bg-white hover:border-gray-300"
              }`}
            >
              <span className="text-lg font-bold text-gray-900">
                {a.label}
              </span>
              <p className="mt-1 text-xs text-gray-500">{a.desc}</p>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

// ─── Step 2: Revenus ─────────────────────────────────────────────────────────

function Step2({
  data,
  updateData,
}: {
  data: OnboardingData;
  updateData: <K extends keyof OnboardingData>(key: K, value: OnboardingData[K]) => void;
}) {
  return (
    <div className="space-y-8">
      <div className="text-center">
        <span className="text-4xl">💰</span>
        <h2 className="mt-3 text-2xl font-bold text-gray-900">Tes revenus</h2>
        <p className="mt-2 text-gray-500">
          Comment se porte ton activité ? On va calculer ensemble.
        </p>
      </div>

      {/* Mode de calcul */}
      <div>
        <label className="block text-sm font-semibold text-gray-700 mb-3">
          Mode de calcul
        </label>
        <div className="grid grid-cols-2 gap-3">
          <button
            onClick={() => updateData("modeCA", "ca")}
            className={`rounded-xl border-2 p-4 text-center transition-all ${
              data.modeCA === "ca"
                ? "border-blue-500 bg-blue-50"
                : "border-gray-200 bg-white hover:border-gray-300"
            }`}
          >
            <span className="text-2xl">📊</span>
            <p className="mt-2 text-sm font-semibold text-gray-900">
              Je connais mon CA
            </p>
            <p className="mt-1 text-xs text-gray-500">
              Montant mensuel facturé
            </p>
          </button>
          <button
            onClick={() => updateData("modeCA", "tjm")}
            className={`rounded-xl border-2 p-4 text-center transition-all ${
              data.modeCA === "tjm"
                ? "border-blue-500 bg-blue-50"
                : "border-gray-200 bg-white hover:border-gray-300"
            }`}
          >
            <span className="text-2xl">📅</span>
            <p className="mt-2 text-sm font-semibold text-gray-900">
              Je raisonne en TJM
            </p>
            <p className="mt-1 text-xs text-gray-500">
              Taux journalier × jours
            </p>
          </button>
        </div>
      </div>

      {/* CA ou TJM */}
      {data.modeCA === "ca" ? (
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            CA moyen mensuel (€)
          </label>
          <input
            type="number"
            min={0}
            max={50000}
            value={data.caMensuel}
            onChange={(e) =>
              updateData("caMensuel", Math.min(parseInt(e.target.value) || 0, 50000))
            }
            className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 transition-all"
          />
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              TJM (€)
            </label>
            <input
              type="number"
              min={0}
              max={3000}
              value={data.tjm}
              onChange={(e) =>
                updateData("tjm", Math.min(parseInt(e.target.value) || 0, 3000))
              }
              className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 transition-all"
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Jours / mois
            </label>
            <input
              type="number"
              min={0}
              max={25}
              value={data.joursParMois}
              onChange={(e) =>
                updateData(
                  "joursParMois",
                  Math.min(parseInt(e.target.value) || 0, 25)
                )
              }
              className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 transition-all"
            />
          </div>
          <div className="col-span-2 rounded-lg bg-blue-50 p-3 text-center">
            <p className="text-sm text-blue-700">
              CA estimé :{" "}
              <strong>{formatEuro(data.tjm * data.joursParMois)}</strong> / mois
            </p>
          </div>
        </div>
      )}

      {/* Nombre de clients */}
      <div>
        <label className="block text-sm font-semibold text-gray-700 mb-2">
          Nombre de clients actifs
        </label>
        <div className="flex items-center gap-4">
          {[1, 2, 3, 4, 5].map((n) => (
            <button
              key={n}
              onClick={() => updateData("nbClients", n)}
              className={`flex h-12 w-12 items-center justify-center rounded-xl border-2 text-sm font-bold transition-all ${
                data.nbClients === n
                  ? "border-blue-500 bg-blue-50 text-blue-700"
                  : "border-gray-200 bg-white text-gray-600 hover:border-gray-300"
              }`}
            >
              {n}{n === 5 ? "+" : ""}
            </button>
          ))}
        </div>
      </div>

      {/* Revenu type */}
      <div>
        <label className="block text-sm font-semibold text-gray-700 mb-3">
          Tes revenus sont plutôt...
        </label>
        <div className="grid grid-cols-2 gap-3">
          <button
            onClick={() => updateData("revenuType", "regulier")}
            className={`rounded-xl border-2 p-4 text-center transition-all ${
              data.revenuType === "regulier"
                ? "border-blue-500 bg-blue-50"
                : "border-gray-200 bg-white hover:border-gray-300"
            }`}
          >
            <span className="text-2xl">📈</span>
            <p className="mt-2 text-sm font-semibold text-gray-900">
              Réguliers
            </p>
            <p className="mt-1 text-xs text-gray-500">
              Missions longues, récurrentes
            </p>
          </button>
          <button
            onClick={() => updateData("revenuType", "variable")}
            className={`rounded-xl border-2 p-4 text-center transition-all ${
              data.revenuType === "variable"
                ? "border-blue-500 bg-blue-50"
                : "border-gray-200 bg-white hover:border-gray-300"
            }`}
          >
            <span className="text-2xl">📉</span>
            <p className="mt-2 text-sm font-semibold text-gray-900">
              Variables
            </p>
            <p className="mt-1 text-xs text-gray-500">
              Missions ponctuelles, irrégulières
            </p>
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Step 3: Charges obligatoires ────────────────────────────────────────────

function Step3({
  data,
  updateData,
}: {
  data: OnboardingData;
  updateData: <K extends keyof OnboardingData>(key: K, value: OnboardingData[K]) => void;
}) {
  const toggleCharge = (key: string) => {
    const updated = { ...data.chargesRecurrentes };
    updated[key] = { ...updated[key], checked: !updated[key].checked };
    updateData("chargesRecurrentes", updated);
  };

  const updateChargeMontant = (key: string, montant: number) => {
    const updated = { ...data.chargesRecurrentes };
    updated[key] = { ...updated[key], montant };
    updateData("chargesRecurrentes", updated);
  };

  return (
    <div className="space-y-8">
      <div className="text-center">
        <span className="text-4xl">📑</span>
        <h2 className="mt-3 text-2xl font-bold text-gray-900">
          Tes charges obligatoires
        </h2>
        <p className="mt-2 text-gray-500">
          On pré-remplit selon ton statut. Ajuste si besoin !
        </p>
      </div>

      {/* Fréquence URSSAF */}
      <div>
        <label className="block text-sm font-semibold text-gray-700 mb-3">
          Fréquence de déclaration URSSAF
        </label>
        <div className="grid grid-cols-2 gap-3">
          <button
            onClick={() => updateData("frequenceURSSAF", "mensuel")}
            className={`rounded-xl border-2 p-4 text-center transition-all ${
              data.frequenceURSSAF === "mensuel"
                ? "border-blue-500 bg-blue-50"
                : "border-gray-200 bg-white hover:border-gray-300"
            }`}
          >
            <p className="text-sm font-semibold text-gray-900">Mensuel</p>
            <p className="mt-1 text-xs text-gray-500">Chaque mois</p>
          </button>
          <button
            onClick={() => updateData("frequenceURSSAF", "trimestriel")}
            className={`rounded-xl border-2 p-4 text-center transition-all ${
              data.frequenceURSSAF === "trimestriel"
                ? "border-blue-500 bg-blue-50"
                : "border-gray-200 bg-white hover:border-gray-300"
            }`}
          >
            <p className="text-sm font-semibold text-gray-900">Trimestriel</p>
            <p className="mt-1 text-xs text-gray-500">Tous les 3 mois</p>
          </button>
        </div>
      </div>

      {/* TVA */}
      <div>
        <label className="block text-sm font-semibold text-gray-700 mb-3">
          TVA
        </label>
        <div className="grid grid-cols-2 gap-3">
          <button
            onClick={() => updateData("tvaAssujetti", false)}
            className={`rounded-xl border-2 p-4 text-center transition-all ${
              !data.tvaAssujetti
                ? "border-blue-500 bg-blue-50"
                : "border-gray-200 bg-white hover:border-gray-300"
            }`}
          >
            <p className="text-sm font-semibold text-gray-900">
              Franchise en base
            </p>
            <p className="mt-1 text-xs text-gray-500">Pas de TVA (0%)</p>
          </button>
          <button
            onClick={() => updateData("tvaAssujetti", true)}
            className={`rounded-xl border-2 p-4 text-center transition-all ${
              data.tvaAssujetti
                ? "border-blue-500 bg-blue-50"
                : "border-gray-200 bg-white hover:border-gray-300"
            }`}
          >
            <p className="text-sm font-semibold text-gray-900">Assujetti</p>
            <p className="mt-1 text-xs text-gray-500">TVA à 20%</p>
          </button>
        </div>
      </div>

      {/* Charges récurrentes */}
      <div>
        <label className="block text-sm font-semibold text-gray-700 mb-3">
          Charges récurrentes mensuelles
        </label>
        <div className="space-y-3">
          {Object.entries(data.chargesRecurrentes).map(([key, val]) => (
            <div
              key={key}
              className={`flex items-center gap-4 rounded-xl border-2 p-4 transition-all ${
                val.checked
                  ? "border-blue-200 bg-blue-50/50"
                  : "border-gray-200 bg-white"
              }`}
            >
              <button
                onClick={() => toggleCharge(key)}
                className={`flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-md border-2 transition-all ${
                  val.checked
                    ? "border-blue-500 bg-blue-500"
                    : "border-gray-300 bg-white"
                }`}
              >
                {val.checked && (
                  <svg className="h-4 w-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                  </svg>
                )}
              </button>
              <span className="flex-1 text-sm font-medium text-gray-700">
                {chargeLabels[key]}
              </span>
              {val.checked && (
                <div className="relative w-24">
                  <input
                    type="number"
                    min={0}
                    value={val.montant}
                    onChange={(e) =>
                      updateChargeMontant(
                        key,
                        parseInt(e.target.value) || 0
                      )
                    }
                    className="w-full rounded-lg border border-gray-200 bg-white px-3 py-1.5 pr-7 text-right text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500/20"
                  />
                  <span className="absolute right-2 top-1/2 -translate-y-1/2 text-xs text-gray-400">
                    €
                  </span>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ─── Step 4: Budget perso ────────────────────────────────────────────────────

function Step4({
  data,
  updateData,
}: {
  data: OnboardingData;
  updateData: <K extends keyof OnboardingData>(key: K, value: OnboardingData[K]) => void;
}) {
  return (
    <div className="space-y-8">
      <div className="text-center">
        <span className="text-4xl">🎯</span>
        <h2 className="mt-3 text-2xl font-bold text-gray-900">
          Ton budget perso
        </h2>
        <p className="mt-2 text-gray-500">
          Dernière étape avant ton résultat personnalisé !
        </p>
      </div>

      {/* Charges perso */}
      <div>
        <label className="block text-sm font-semibold text-gray-700 mb-2">
          Charges fixes personnelles (loyer, crédits, abonnements...)
        </label>
        <div className="relative">
          <input
            type="number"
            min={0}
            max={10000}
            value={data.chargesPerso}
            onChange={(e) =>
              updateData(
                "chargesPerso",
                Math.min(parseInt(e.target.value) || 0, 10000)
              )
            }
            className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 pr-10 text-sm text-gray-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 transition-all"
          />
          <span className="absolute right-4 top-1/2 -translate-y-1/2 text-sm text-gray-400">
            €/mois
          </span>
        </div>
      </div>

      {/* Objectif épargne */}
      <div>
        <label className="block text-sm font-semibold text-gray-700 mb-2">
          Objectif d'épargne mensuel
        </label>
        <div className="relative">
          <input
            type="number"
            min={0}
            max={10000}
            value={data.objectifEpargne}
            onChange={(e) =>
              updateData(
                "objectifEpargne",
                Math.min(parseInt(e.target.value) || 0, 10000)
              )
            }
            className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 pr-10 text-sm text-gray-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 transition-all"
          />
          <span className="absolute right-4 top-1/2 -translate-y-1/2 text-sm text-gray-400">
            €/mois
          </span>
        </div>
      </div>

      {/* Objectif versement — mise en avant */}
      <div className="rounded-2xl border-2 border-orange-300 bg-gradient-to-br from-orange-50 to-white p-6">
        <label className="block text-sm font-semibold text-orange-700 mb-1">
          💪 Combien tu veux pouvoir te verser par mois ?
        </label>
        <p className="text-xs text-orange-500 mb-4">
          C'est ton objectif motivant. On va tout calculer pour y arriver.
        </p>
        <div className="relative">
          <input
            type="number"
            min={0}
            max={20000}
            value={data.objectifVersement}
            onChange={(e) =>
              updateData(
                "objectifVersement",
                Math.min(parseInt(e.target.value) || 0, 20000)
              )
            }
            className="w-full rounded-xl border-2 border-orange-200 bg-white px-4 py-4 pr-10 text-lg font-bold text-gray-900 focus:border-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-500/20 transition-all"
          />
          <span className="absolute right-4 top-1/2 -translate-y-1/2 text-sm text-orange-400">
            €/mois
          </span>
        </div>
      </div>
    </div>
  );
}

// ─── Step 5: Résultat ────────────────────────────────────────────────────────

function Step5({
  data,
  ca,
  healthScore,
  totalChargesRecurrentes,
}: {
  data: OnboardingData;
  ca: number;
  healthScore: number;
  totalChargesRecurrentes: number;
}) {
  const statutLabel =
    statuts.find((s) => s.id === data.statut)?.label || "Non défini";
  const activiteLabel =
    activites.find((a) => a.id === data.activite)?.label || "Non définie";

  return (
    <div className="space-y-8 pb-20">
      <div className="text-center">
        <span className="text-4xl">🚀</span>
        <h2 className="mt-3 text-2xl font-bold text-gray-900">
          {data.prenom ? `${data.prenom}, on est prêts !` : "On est prêts !"}
        </h2>
        <p className="mt-2 text-gray-500">
          Voici le résumé de ta situation et ton Budget Health Score.
        </p>
      </div>

      {/* Health Score */}
      <div className="rounded-2xl border-2 border-blue-200 bg-gradient-to-br from-blue-50 to-white p-8 text-center">
        <p className="text-sm font-medium text-blue-600">
          Budget Health Score
        </p>
        <p className={`mt-3 text-6xl font-extrabold ${getScoreColor(healthScore)}`}>
          {healthScore}
        </p>
        <p className="mt-1 text-sm text-gray-500">/ 100</p>

        {/* Score bar */}
        <div className="mx-auto mt-4 h-3 w-full max-w-xs overflow-hidden rounded-full bg-gray-200">
          <div
            className={`h-full rounded-full transition-all duration-1000 ${getScoreBarColor(healthScore)}`}
            style={{ width: `${healthScore}%` }}
          />
        </div>
        <p className="mt-3 text-sm font-semibold text-gray-700">
          {getScoreLabel(healthScore)}
        </p>
      </div>

      {/* Résumé */}
      <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
        <h3 className="text-sm font-bold text-gray-900 mb-4">
          📋 Récapitulatif
        </h3>
        <div className="space-y-3">
          <SummaryRow label="Prénom" value={data.prenom || "—"} />
          <SummaryRow label="Statut" value={statutLabel} />
          <SummaryRow label="Activité" value={activiteLabel} />
          <SummaryRow
            label="CA mensuel estimé"
            value={formatEuro(ca)}
            highlight
          />
          <SummaryRow
            label="Clients actifs"
            value={String(data.nbClients)}
          />
          <SummaryRow
            label="Revenus"
            value={data.revenuType === "regulier" ? "Réguliers" : "Variables"}
          />
          <SummaryRow
            label="URSSAF"
            value={
              data.frequenceURSSAF === "mensuel" ? "Mensuel" : "Trimestriel"
            }
          />
          <SummaryRow
            label="TVA"
            value={data.tvaAssujetti ? "Assujetti (20%)" : "Franchise en base"}
          />
          <SummaryRow
            label="Charges pro récurrentes"
            value={formatEuro(totalChargesRecurrentes) + "/mois"}
          />
          <SummaryRow
            label="Charges perso"
            value={formatEuro(data.chargesPerso) + "/mois"}
          />
          <SummaryRow
            label="Objectif épargne"
            value={formatEuro(data.objectifEpargne) + "/mois"}
          />
          <SummaryRow
            label="Objectif versement"
            value={formatEuro(data.objectifVersement) + "/mois"}
            highlight
          />
        </div>
      </div>
    </div>
  );
}

function SummaryRow({
  label,
  value,
  highlight,
}: {
  label: string;
  value: string;
  highlight?: boolean;
}) {
  return (
    <div className="flex items-center justify-between py-2 border-b border-gray-50 last:border-0">
      <span className="text-sm text-gray-500">{label}</span>
      <span
        className={`text-sm font-semibold ${
          highlight ? "text-blue-600" : "text-gray-900"
        }`}
      >
        {value}
      </span>
    </div>
  );
}