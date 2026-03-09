import { useState, useMemo, useCallback, useEffect, useRef } from "react";
import { useIntersectionObserver } from "@/hooks/useIntersectionObserver";
import {
  STATUTS,
  SITUATIONS,
  TVA_OPTIONS,
  MICRO_RATES,
  MICRO_ABATEMENT,
  EURL_IS,
  EURL_IR,
  SASU,
  PORTAGE,
  computeIR,
  computeIS,
  type StatutId,
} from "@/config/freelance-rates";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

// ─── Types ───────────────────────────────────────────────────────────────────

interface SimResult {
  statutId: StatutId;
  label: string;
  shortLabel: string;
  caHT: number;
  chargesSociales: number;
  netAvantIR: number;
  ir: number;
  netApresIR: number;
}

// ─── Debounce hook ───────────────────────────────────────────────────────────

function useDebounce<T>(value: T, delay: number): T {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);
  return debounced;
}

// ─── Info icon for tooltips ──────────────────────────────────────────────────

function InfoIcon() {
  return (
    <svg
      className="h-4 w-4 text-gray-400 hover:text-blue-500 transition-colors cursor-help"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth={2}
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
      />
    </svg>
  );
}

// ─── Calculation engine ──────────────────────────────────────────────────────

function computeForStatut(
  statutId: StatutId,
  caMensuelBrut: number,
  tvaRate: number,
  chargesFixes: number,
  parts: number
): SimResult {
  const statut = STATUTS.find((s) => s.id === statutId)!;
  const caAnnuelTTC = caMensuelBrut * 12;
  const caAnnuelHT = caAnnuelTTC / (1 + tvaRate);
  const chargesFixesAnnuelles = chargesFixes * 12;

  let chargesSociales = 0;
  let revenuImposable = 0;
  let netAvantIR = 0;

  switch (statutId) {
    case "micro_bic": {
      chargesSociales = caAnnuelHT * MICRO_RATES.BIC;
      netAvantIR = caAnnuelHT - chargesSociales - chargesFixesAnnuelles;
      revenuImposable = caAnnuelHT * (1 - MICRO_ABATEMENT.BIC);
      break;
    }
    case "micro_bnc_liberal": {
      chargesSociales = caAnnuelHT * MICRO_RATES.BNC_LIBERAL;
      netAvantIR = caAnnuelHT - chargesSociales - chargesFixesAnnuelles;
      revenuImposable = caAnnuelHT * (1 - MICRO_ABATEMENT.BNC);
      break;
    }
    case "micro_bnc_non_liberal": {
      chargesSociales = caAnnuelHT * MICRO_RATES.BNC_NON_LIBERAL;
      netAvantIR = caAnnuelHT - chargesSociales - chargesFixesAnnuelles;
      revenuImposable = caAnnuelHT * (1 - MICRO_ABATEMENT.BNC);
      break;
    }
    case "eurl_is": {
      // Assume 100% as remuneration for simplicity
      const benefice = caAnnuelHT - chargesFixesAnnuelles;
      const remuneration = benefice * 0.7; // 70% rémunération, 30% dividendes
      chargesSociales = remuneration * EURL_IS.SOCIAL_CHARGES_RATE;
      const netRemuneration = remuneration - chargesSociales;
      const beneficeRestant = benefice - remuneration - chargesSociales;
      const is = computeIS(
        Math.max(0, beneficeRestant),
        EURL_IS.IS_BRACKETS
      );
      const dividendesBruts = Math.max(0, beneficeRestant - is);
      const dividendesNets =
        dividendesBruts * (1 - EURL_IS.DIVIDEND_FLAT_TAX);
      netAvantIR = netRemuneration + dividendesNets;
      chargesSociales =
        chargesSociales + is + dividendesBruts * EURL_IS.DIVIDEND_FLAT_TAX;
      revenuImposable = netRemuneration; // dividendes already flat-taxed
      break;
    }
    case "eurl_ir": {
      const benefice = caAnnuelHT - chargesFixesAnnuelles;
      chargesSociales = benefice * EURL_IR.SOCIAL_CHARGES_RATE;
      netAvantIR = benefice - chargesSociales;
      revenuImposable = netAvantIR;
      break;
    }
    case "sasu": {
      const benefice = caAnnuelHT - chargesFixesAnnuelles;
      const salaireBrut = benefice * 0.6;
      const chargesPatronales = salaireBrut * 0.45;
      const chargesSalariales = salaireBrut * 0.22;
      const salaireNet = salaireBrut - chargesSalariales;
      const coutTotal = salaireBrut + chargesPatronales;
      const beneficeRestant = benefice - coutTotal;
      const is = computeIS(
        Math.max(0, beneficeRestant),
        SASU.IS_BRACKETS
      );
      const dividendesBruts = Math.max(0, beneficeRestant - is);
      const dividendesNets = dividendesBruts * (1 - SASU.DIVIDEND_FLAT_TAX);
      netAvantIR = salaireNet + dividendesNets;
      chargesSociales =
        chargesPatronales +
        chargesSalariales +
        is +
        dividendesBruts * SASU.DIVIDEND_FLAT_TAX;
      revenuImposable = salaireNet;
      break;
    }
    case "portage": {
      const afterFees =
        caAnnuelHT * (1 - PORTAGE.MANAGEMENT_FEE_RATE) -
        chargesFixesAnnuelles;
      chargesSociales = Math.max(0, afterFees) * PORTAGE.TOTAL_CHARGES_RATE;
      netAvantIR = Math.max(0, afterFees) - chargesSociales;
      revenuImposable = netAvantIR;
      break;
    }
  }

  const ir = computeIR(Math.max(0, revenuImposable), parts);
  const netApresIR = Math.max(0, netAvantIR - ir);

  return {
    statutId,
    label: statut.label,
    shortLabel: statut.shortLabel,
    caHT: Math.round(caAnnuelHT),
    chargesSociales: Math.round(chargesSociales),
    netAvantIR: Math.round(Math.max(0, netAvantIR)),
    ir: Math.round(ir),
    netApresIR: Math.round(netApresIR),
  };
}

// ─── Format helpers ──────────────────────────────────────────────────────────

function formatEuro(n: number): string {
  return new Intl.NumberFormat("fr-FR", {
    style: "currency",
    currency: "EUR",
    maximumFractionDigits: 0,
  }).format(n);
}

// ─── Component ───────────────────────────────────────────────────────────────

export default function RevenueSimulator() {
  const { ref, isVisible } = useIntersectionObserver();

  // Inputs
  const [statut, setStatut] = useState<StatutId>("micro_bnc_liberal");
  const [caBrut, setCaBrut] = useState(5000);
  const [tvaRate, setTvaRate] = useState(0);
  const [chargesFixes, setChargesFixes] = useState(200);
  const [situationIdx, setSituationIdx] = useState(0);
  const [objectifNet, setObjectifNet] = useState(3000);

  // Debounced values
  const dCaBrut = useDebounce(caBrut, 300);
  const dChargesFixes = useDebounce(chargesFixes, 300);
  const dObjectifNet = useDebounce(objectifNet, 300);

  const parts = SITUATIONS[situationIdx].parts;

  // Main result for selected statut
  const result = useMemo(
    () => computeForStatut(statut, dCaBrut, tvaRate, dChargesFixes, parts),
    [statut, dCaBrut, tvaRate, dChargesFixes, parts]
  );

  // Comparative results for all statuts
  const allResults = useMemo(
    () =>
      STATUTS.map((s) =>
        computeForStatut(s.id, dCaBrut, tvaRate, dChargesFixes, parts)
      ),
    [dCaBrut, tvaRate, dChargesFixes, parts]
  );

  const maxNet = useMemo(
    () => Math.max(...allResults.map((r) => r.netApresIR), 1),
    [allResults]
  );

  // TJM calculation (22 working days/month)
  const tjmNeeded = useMemo(() => {
    if (result.netApresIR <= 0) return 0;
    const ratio = dObjectifNet / (result.netApresIR / 12);
    return Math.round((dCaBrut * ratio) / 22);
  }, [result, dObjectifNet, dCaBrut]);

  // Save handler
  const [showSaveMsg, setShowSaveMsg] = useState(false);
  const saveTimer = useRef<ReturnType<typeof setTimeout>>();
  const handleSave = useCallback(() => {
    setShowSaveMsg(true);
    if (saveTimer.current) clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(() => setShowSaveMsg(false), 3000);
  }, []);

  // Slider input sync
  const handleCaSlider = (val: number[]) => setCaBrut(val[0]);
  const handleCaInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const v = parseInt(e.target.value.replace(/\D/g, ""), 10);
    if (!isNaN(v)) setCaBrut(Math.min(v, 30000));
  };

  return (
    <section id="simulateur" className="bg-white dark:bg-slate-950 py-20 md:py-28">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div
          ref={ref}
          className={`transition-all duration-700 ${
            isVisible
              ? "opacity-100 translate-y-0"
              : "opacity-0 translate-y-8"
          }`}
        >
          {/* Header */}
          <div className="text-center">
            <span className="inline-block rounded-full bg-blue-100 dark:bg-blue-900/40 px-4 py-1.5 text-xs font-semibold text-blue-700 dark:text-blue-400">
              Simulateur gratuit
            </span>
            <h2 className="mt-4 text-3xl font-bold tracking-tight text-gray-900 dark:text-white sm:text-4xl">
              Combien te reste-t-il vraiment ?
            </h2>
            <p className="mt-3 text-lg text-gray-600 dark:text-gray-400">
              Simule ton revenu net en fonction de ton statut, ton CA et tes
              charges.
            </p>
          </div>

          <TooltipProvider delayDuration={200}>
            <div className="mt-14 grid gap-10 lg:grid-cols-5">
              {/* ─── LEFT: Inputs ─── */}
              <div className="space-y-6 lg:col-span-2">
                {/* Statut */}
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <Label className="text-sm font-semibold text-gray-700 dark:text-gray-300">
                      Statut juridique
                    </Label>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <span>
                          <InfoIcon />
                        </span>
                      </TooltipTrigger>
                      <TooltipContent className="max-w-xs text-xs">
                        Choisis le statut qui correspond à ta situation
                        actuelle ou celui que tu envisages.
                      </TooltipContent>
                    </Tooltip>
                  </div>
                  <Select
                    value={statut}
                    onValueChange={(v) => setStatut(v as StatutId)}
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {STATUTS.map((s) => (
                        <SelectItem key={s.id} value={s.id}>
                          <div className="flex flex-col">
                            <span>{s.label}</span>
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <p className="text-xs text-gray-400 dark:text-gray-500">
                    {STATUTS.find((s) => s.id === statut)?.tooltip}
                  </p>
                </div>

                {/* CA mensuel brut */}
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <Label className="text-sm font-semibold text-gray-700 dark:text-gray-300">
                      CA mensuel brut (TTC)
                    </Label>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <span>
                          <InfoIcon />
                        </span>
                      </TooltipTrigger>
                      <TooltipContent className="max-w-xs text-xs">
                        Le montant total que tu factures chaque mois, TVA
                        incluse.
                      </TooltipContent>
                    </Tooltip>
                  </div>
                  <div className="flex items-center gap-4">
                    <Slider
                      value={[caBrut]}
                      onValueChange={handleCaSlider}
                      min={0}
                      max={30000}
                      step={100}
                      className="flex-1"
                    />
                    <div className="relative w-28">
                      <Input
                        type="text"
                        value={caBrut.toLocaleString("fr-FR")}
                        onChange={handleCaInput}
                        className="pr-8 text-right font-semibold"
                      />
                      <span className="absolute right-3 top-1/2 -translate-y-1/2 text-sm text-gray-400">
                        €
                      </span>
                    </div>
                  </div>
                </div>

                {/* TVA */}
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <Label className="text-sm font-semibold text-gray-700 dark:text-gray-300">
                      Taux de TVA
                    </Label>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <span>
                          <InfoIcon />
                        </span>
                      </TooltipTrigger>
                      <TooltipContent className="max-w-xs text-xs">
                        En micro-entreprise sous le seuil, tu es en franchise
                        en base (0%). Sinon, 20% est le taux standard.
                      </TooltipContent>
                    </Tooltip>
                  </div>
                  <Select
                    value={String(tvaRate)}
                    onValueChange={(v) => setTvaRate(parseFloat(v))}
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {TVA_OPTIONS.map((opt) => (
                        <SelectItem
                          key={opt.value}
                          value={String(opt.value)}
                        >
                          {opt.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* Charges fixes */}
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <Label className="text-sm font-semibold text-gray-700 dark:text-gray-300">
                      Charges fixes mensuelles
                    </Label>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <span>
                          <InfoIcon />
                        </span>
                      </TooltipTrigger>
                      <TooltipContent className="max-w-xs text-xs">
                        Loyer de bureau, abonnements SaaS, comptable,
                        assurance RC Pro, etc.
                      </TooltipContent>
                    </Tooltip>
                  </div>
                  <div className="relative w-full">
                    <Input
                      type="number"
                      min={0}
                      max={10000}
                      value={chargesFixes}
                      onChange={(e) =>
                        setChargesFixes(
                          Math.min(parseInt(e.target.value) || 0, 10000)
                        )
                      }
                      className="pr-8"
                    />
                    <span className="absolute right-3 top-1/2 -translate-y-1/2 text-sm text-gray-400">
                      €
                    </span>
                  </div>
                </div>

                {/* Situation personnelle */}
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <Label className="text-sm font-semibold text-gray-700 dark:text-gray-300">
                      Situation personnelle
                    </Label>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <span>
                          <InfoIcon />
                        </span>
                      </TooltipTrigger>
                      <TooltipContent className="max-w-xs text-xs">
                        Détermine le nombre de parts fiscales pour le calcul
                        de l'impôt sur le revenu.
                      </TooltipContent>
                    </Tooltip>
                  </div>
                  <Select
                    value={String(situationIdx)}
                    onValueChange={(v) => setSituationIdx(parseInt(v))}
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {SITUATIONS.map((s, i) => (
                        <SelectItem key={i} value={String(i)}>
                          {s.label} ({s.parts} part{s.parts > 1 ? "s" : ""})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* Objectif revenu net */}
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <Label className="text-sm font-semibold text-gray-700 dark:text-gray-300">
                      Objectif de revenu net mensuel
                    </Label>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <span>
                          <InfoIcon />
                        </span>
                      </TooltipTrigger>
                      <TooltipContent className="max-w-xs text-xs">
                        Le montant net que tu souhaites toucher chaque mois
                        après impôts. On calculera le TJM nécessaire.
                      </TooltipContent>
                    </Tooltip>
                  </div>
                  <div className="relative w-full">
                    <Input
                      type="number"
                      min={0}
                      max={20000}
                      value={objectifNet}
                      onChange={(e) =>
                        setObjectifNet(
                          Math.min(parseInt(e.target.value) || 0, 20000)
                        )
                      }
                      className="pr-8"
                    />
                    <span className="absolute right-3 top-1/2 -translate-y-1/2 text-sm text-gray-400">
                      €
                    </span>
                  </div>
                </div>
              </div>

              {/* ─── RIGHT: Results ─── */}
              <div className="space-y-6 lg:col-span-3">
                {/* Key figure */}
                <div className="rounded-2xl border-2 border-blue-500 bg-gradient-to-br from-blue-50 to-white dark:from-blue-900/30 dark:to-slate-800 p-6 text-center shadow-lg shadow-blue-500/10">
                  <p className="text-sm font-medium text-blue-600 dark:text-blue-400">
                    Ce qu'il te reste vraiment (par mois)
                  </p>
                  <p className="mt-2 text-5xl font-extrabold text-gray-900 dark:text-white">
                    {formatEuro(Math.round(result.netApresIR / 12))}
                  </p>
                  <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                    soit {formatEuro(result.netApresIR)} / an
                  </p>
                </div>

                {/* Breakdown cards */}
                <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                  <div className="rounded-xl bg-gray-50 dark:bg-slate-800 p-4 text-center">
                    <p className="text-xs font-medium text-gray-500 dark:text-gray-400">
                      CA HT / an
                    </p>
                    <p className="mt-1 text-lg font-bold text-gray-900 dark:text-white">
                      {formatEuro(result.caHT)}
                    </p>
                  </div>
                  <div className="rounded-xl bg-red-50 dark:bg-red-900/20 p-4 text-center">
                    <p className="text-xs font-medium text-red-500 dark:text-red-400">
                      Charges & cotis.
                    </p>
                    <p className="mt-1 text-lg font-bold text-red-600 dark:text-red-400">
                      -{formatEuro(result.chargesSociales)}
                    </p>
                  </div>
                  <div className="rounded-xl bg-orange-50 dark:bg-orange-900/20 p-4 text-center">
                    <p className="text-xs font-medium text-orange-500 dark:text-orange-400">
                      Impôt (IR)
                    </p>
                    <p className="mt-1 text-lg font-bold text-orange-600 dark:text-orange-400">
                      -{formatEuro(result.ir)}
                    </p>
                  </div>
                  <div className="rounded-xl bg-green-50 dark:bg-green-900/20 p-4 text-center">
                    <p className="text-xs font-medium text-green-600 dark:text-green-400">
                      Net final
                    </p>
                    <p className="mt-1 text-lg font-bold text-green-700 dark:text-green-400">
                      {formatEuro(result.netApresIR)}
                    </p>
                  </div>
                </div>

                {/* TJM */}
                <div className="rounded-xl border border-orange-200 dark:border-orange-700/50 bg-orange-50 dark:bg-orange-900/20 p-5">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-semibold text-orange-700 dark:text-orange-400">
                        TJM nécessaire
                      </p>
                      <p className="mt-0.5 text-xs text-orange-500 dark:text-orange-400/70">
                        Pour atteindre{" "}
                        {formatEuro(dObjectifNet)} net/mois (22 jours ouvrés)
                      </p>
                    </div>
                    <p className="text-3xl font-extrabold text-orange-600 dark:text-orange-400">
                      {formatEuro(tjmNeeded)}
                    </p>
                  </div>
                </div>

                {/* Comparative chart */}
                <div className="rounded-2xl border border-gray-100 dark:border-slate-700 bg-gray-50 dark:bg-slate-800/50 p-6">
                  <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300">
                    Comparatif entre statuts (net annuel après IR)
                  </h3>
                  <div className="mt-4 space-y-3">
                    {allResults.map((r) => {
                      const pct =
                        maxNet > 0
                          ? Math.max(
                              (r.netApresIR / maxNet) * 100,
                              2
                            )
                          : 2;
                      const isSelected = r.statutId === statut;
                      return (
                        <button
                          key={r.statutId}
                          onClick={() => setStatut(r.statutId)}
                          className={`group flex w-full items-center gap-3 rounded-lg p-2 text-left transition-colors ${
                            isSelected
                              ? "bg-blue-50 dark:bg-blue-900/30"
                              : "hover:bg-white dark:hover:bg-slate-700/50"
                          }`}
                        >
                          <span
                            className={`w-24 flex-shrink-0 text-xs font-medium ${
                              isSelected
                                ? "text-blue-700 dark:text-blue-400"
                                : "text-gray-500 dark:text-gray-400"
                            }`}
                          >
                            {r.shortLabel}
                          </span>
                          <div className="flex-1">
                            <div className="h-6 w-full overflow-hidden rounded-full bg-gray-200 dark:bg-slate-700">
                              <div
                                className={`h-full rounded-full transition-all duration-500 ${
                                  isSelected
                                    ? "bg-blue-500"
                                    : "bg-gray-400 group-hover:bg-gray-500"
                                }`}
                                style={{ width: `${pct}%` }}
                              />
                            </div>
                          </div>
                          <span
                            className={`w-20 flex-shrink-0 text-right text-xs font-bold ${
                              isSelected
                                ? "text-blue-700 dark:text-blue-400"
                                : "text-gray-600 dark:text-gray-400"
                            }`}
                          >
                            {formatEuro(r.netApresIR)}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Save / Export */}
                <div className="flex items-center justify-between">
                  <button
                    onClick={handleSave}
                    className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white shadow-md shadow-blue-600/20 transition-all hover:bg-blue-700 hover:-translate-y-0.5"
                  >
                    <svg
                      className="h-4 w-4"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      strokeWidth={2}
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M8 7H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-3m-1 4l-3 3m0 0l-3-3m3 3V4"
                      />
                    </svg>
                    Sauvegarder ma simulation
                  </button>
                  {showSaveMsg && (
                    <span className="animate-fade-in text-sm text-blue-600 font-medium">
                      ✨ Créez votre compte pour sauvegarder vos simulations !
                    </span>
                  )}
                </div>
              </div>
            </div>
          </TooltipProvider>
        </div>
      </div>
    </section>
  );
}