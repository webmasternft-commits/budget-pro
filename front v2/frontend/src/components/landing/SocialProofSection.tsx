import { useState } from "react";
import { Link } from "react-router-dom";
import { useIntersectionObserver } from "@/hooks/useIntersectionObserver";

const testimonials = [
  {
    name: "Thomas L.",
    role: "Développeur freelance",
    quote:
      "Avant BudgetPro, je découvrais mes charges URSSAF au dernier moment. Maintenant, je sais exactement combien provisionner chaque mois.",
    initials: "TL",
    color: "bg-gradient-to-br from-blue-500 to-blue-600",
  },
  {
    name: "Marie D.",
    role: "Designer freelance",
    quote:
      "Le simulateur de revenu net m'a ouvert les yeux. Je facturais bien, mais je ne provisionnais pas assez. BudgetPro a changé ça.",
    initials: "MD",
    color: "bg-gradient-to-br from-purple-500 to-purple-600",
  },
  {
    name: "Julien R.",
    role: "Consultant freelance",
    quote:
      "Le coach IA m'a suggéré de passer en EURL. Résultat : 3 200€ d'économies par an. L'outil se rentabilise en une semaine.",
    initials: "JR",
    color: "bg-gradient-to-br from-orange-500 to-orange-600",
  },
];

const comparisonRows = [
  { label: "Vision du revenu net", bp: true, excel: false, rien: false },
  { label: "Rappels de charges", bp: true, excel: false, rien: false },
  { label: "Suivi clients", bp: true, excel: true, rien: false },
  { label: "Coaching IA", bp: true, excel: false, rien: false },
  { label: "Temps de setup", bpText: "5 min", excelText: "2h+", rienText: "0 min" },
];

interface PlanFeature {
  label: string;
  included: boolean;
}

interface Plan {
  name: string;
  monthlyPrice: string;
  yearlyPrice: string;
  yearlyTotal: string;
  description: string;
  features: PlanFeature[];
  highlighted: boolean;
}

const plans: Plan[] = [
  {
    name: "Essentiel",
    monthlyPrice: "4,90€",
    yearlyPrice: "3,90€",
    yearlyTotal: "46,80€/an",
    description: "Pour démarrer sereinement",
    features: [
      { label: "Dashboard complet (CA, charges, tréso)", included: true },
      { label: "Simulateur de revenu net (comparatif statuts)", included: true },
      { label: "Calendrier des charges avec rappels", included: true },
      { label: "Suivi de 5 clients max", included: true },
      { label: "Budget Health Score", included: true },
      { label: "Support email", included: true },
      { label: "Clients illimités", included: false },
      { label: "Coach IA personnalisé", included: false },
      { label: "Gamification (badges, XP, niveaux)", included: false },
      { label: "Alertes avancées", included: false },
      { label: "Export données (CSV, PDF)", included: false },
      { label: "Support prioritaire", included: false },
    ],
    highlighted: false,
  },
  {
    name: "Pro",
    monthlyPrice: "9,90€",
    yearlyPrice: "7,90€",
    yearlyTotal: "94,80€/an",
    description: "Pour optimiser et grandir",
    features: [
      { label: "Dashboard complet (CA, charges, tréso)", included: true },
      { label: "Simulateur de revenu net (comparatif statuts)", included: true },
      { label: "Calendrier des charges avec rappels", included: true },
      { label: "Suivi de 5 clients max", included: true },
      { label: "Budget Health Score", included: true },
      { label: "Support email", included: true },
      { label: "Clients illimités", included: true },
      { label: "Coach IA personnalisé (conversations illimitées)", included: true },
      { label: "Gamification complète (badges, XP, niveaux)", included: true },
      { label: "Alertes avancées (tréso, retard paiement, dépendance client)", included: true },
      { label: "Export données (CSV, PDF)", included: true },
      { label: "Support prioritaire", included: true },
    ],
    highlighted: true,
  },
];

const CheckIcon = () => (
  <svg className="h-5 w-5 flex-shrink-0 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
  </svg>
);

const LockIcon = () => (
  <svg className="h-4 w-4 flex-shrink-0 text-gray-300 dark:text-slate-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 10.5V6.75a4.5 4.5 0 10-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 002.25-2.25v-6.75a2.25 2.25 0 00-2.25-2.25H6.75a2.25 2.25 0 00-2.25 2.25v6.75a2.25 2.25 0 002.25 2.25z" />
  </svg>
);

export default function SocialProofSection() {
  const { ref: testRef, isVisible: testVisible } = useIntersectionObserver();
  const { ref: compRef, isVisible: compVisible } = useIntersectionObserver();
  const { ref: priceRef, isVisible: priceVisible } = useIntersectionObserver();
  const [isAnnual, setIsAnnual] = useState(false);

  return (
    <>
      {/* Testimonials */}
      <section id="temoignages" className="relative bg-gray-50/80 dark:bg-slate-900/80 py-24 md:py-32">
        <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-gray-200 dark:via-slate-700 to-transparent" />
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div
            ref={testRef}
            className={`transition-all duration-700 ${testVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"}`}
          >
            <div className="text-center">
              <span className="inline-block rounded-full bg-purple-100 dark:bg-purple-900/40 px-4 py-1.5 text-xs font-semibold text-purple-600 dark:text-purple-400 mb-4">
                Témoignages
              </span>
              <h2 className="text-3xl font-extrabold tracking-tight text-gray-900 dark:text-white sm:text-4xl lg:text-[42px]">
                Ils pilotent leur budget avec BudgetPro
              </h2>
            </div>
            <div className="mt-16 grid gap-6 md:grid-cols-3">
              {testimonials.map((t, i) => (
                <div key={i} className="group rounded-2xl border border-gray-100 dark:border-slate-700 bg-white dark:bg-slate-800/50 p-8 shadow-sm transition-all duration-300 hover:shadow-lg hover:-translate-y-1">
                  <svg className="h-8 w-8 text-gray-200 dark:text-slate-700 mb-4 transition-colors duration-300 group-hover:text-blue-200 dark:group-hover:text-blue-800" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M14.017 21v-7.391c0-5.704 3.731-9.57 8.983-10.609l.995 2.151c-2.432.917-3.995 3.638-3.995 5.849h4v10H14.017zM0 21v-7.391c0-5.704 3.731-9.57 8.983-10.609l.995 2.151C7.546 6.068 5.983 8.789 5.983 11H10v10H0z" />
                  </svg>
                  <p className="text-gray-600 dark:text-gray-300 leading-relaxed italic">
                    &ldquo;{t.quote}&rdquo;
                  </p>
                  <div className="mt-6 flex items-center gap-4 border-t border-gray-50 dark:border-slate-700 pt-5">
                    <div className={`flex h-11 w-11 items-center justify-center rounded-full text-sm font-bold text-white shadow-md ${t.color}`}>
                      {t.initials}
                    </div>
                    <div>
                      <p className="font-semibold text-gray-900 dark:text-white">{t.name}</p>
                      <p className="text-sm text-gray-500 dark:text-gray-400">{t.role}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Comparison Table */}
      <section id="comparatif" className="relative bg-white dark:bg-slate-950 py-24 md:py-32">
        <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-gray-200 dark:via-slate-700 to-transparent" />
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <div
            ref={compRef}
            className={`transition-all duration-700 ${compVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"}`}
          >
            <div className="text-center mb-12">
              <span className="inline-block rounded-full bg-green-100 dark:bg-green-900/40 px-4 py-1.5 text-xs font-semibold text-green-600 dark:text-green-400 mb-4">
                Comparatif
              </span>
              <h2 className="text-3xl font-extrabold tracking-tight text-gray-900 dark:text-white sm:text-4xl">
                BudgetPro vs Tableur Excel vs Rien du tout
              </h2>
            </div>
            <div className="overflow-x-auto rounded-2xl border border-gray-100 dark:border-slate-700 shadow-sm">
              <table className="w-full text-left" role="table">
                <thead>
                  <tr className="border-b border-gray-100 dark:border-slate-700 bg-gray-50/50 dark:bg-slate-800/50">
                    <th className="py-4 pl-6 pr-4 text-sm font-medium text-gray-500 dark:text-gray-400" />
                    <th className="px-4 py-4 text-center text-sm font-bold text-blue-600 dark:text-blue-400">BudgetPro</th>
                    <th className="px-4 py-4 text-center text-sm font-medium text-gray-400 dark:text-gray-500">Tableur Excel</th>
                    <th className="px-4 py-4 text-center text-sm font-medium text-gray-400 dark:text-gray-500">Rien du tout</th>
                  </tr>
                </thead>
                <tbody>
                  {comparisonRows.map((row, i) => (
                    <tr key={i} className="border-b border-gray-50 dark:border-slate-800 transition-colors hover:bg-blue-50/30 dark:hover:bg-blue-900/10">
                      <td className="py-4 pl-6 pr-4 text-sm font-medium text-gray-700 dark:text-gray-300">{row.label}</td>
                      <td className="px-4 py-4 text-center">
                        {row.bpText ? (
                          <span className="inline-flex rounded-full bg-green-100 dark:bg-green-900/40 px-3 py-1 text-xs font-bold text-green-700 dark:text-green-400">{row.bpText}</span>
                        ) : row.bp ? (
                          <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-green-100 dark:bg-green-900/40 text-green-600 dark:text-green-400">✓</span>
                        ) : (
                          <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-red-50 dark:bg-red-900/20 text-red-400">✗</span>
                        )}
                      </td>
                      <td className="px-4 py-4 text-center">
                        {row.excelText ? (
                          <span className="inline-flex rounded-full bg-gray-100 dark:bg-slate-700 px-3 py-1 text-xs font-medium text-gray-500 dark:text-gray-400">{row.excelText}</span>
                        ) : row.excel ? (
                          <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-green-100 dark:bg-green-900/40 text-green-600 dark:text-green-400">✓</span>
                        ) : (
                          <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-red-50 dark:bg-red-900/20 text-red-400">✗</span>
                        )}
                      </td>
                      <td className="px-4 py-4 text-center">
                        {row.rienText ? (
                          <span className="inline-flex rounded-full bg-gray-100 dark:bg-slate-700 px-3 py-1 text-xs font-medium text-gray-500 dark:text-gray-400">{row.rienText}</span>
                        ) : row.rien ? (
                          <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-green-100 dark:bg-green-900/40 text-green-600 dark:text-green-400">✓</span>
                        ) : (
                          <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-red-50 dark:bg-red-900/20 text-red-400">✗</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="mt-10 text-center">
              <Link
                to="/demo"
                className="group inline-flex items-center justify-center gap-2 rounded-2xl border-2 border-blue-600 px-7 py-3.5 text-sm font-semibold text-blue-600 dark:text-blue-400 dark:border-blue-500 transition-all duration-200 hover:bg-blue-600 hover:text-white dark:hover:bg-blue-600 dark:hover:text-white hover:shadow-lg hover:shadow-blue-600/20 hover:-translate-y-0.5"
              >
                Essayer la démo gratuitement
                <svg className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M13 7l5 5m0 0l-5 5m5-5H6" />
                </svg>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="relative bg-gray-50/80 dark:bg-slate-900/80 py-24 md:py-32">
        <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-gray-200 dark:via-slate-700 to-transparent" />
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <div
            ref={priceRef}
            className={`transition-all duration-700 ${priceVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"}`}
          >
            <div className="text-center">
              <span className="inline-block rounded-full bg-orange-100 dark:bg-orange-900/40 px-4 py-1.5 text-xs font-semibold text-orange-600 dark:text-orange-400 mb-4">
                Tarifs
              </span>
              <h2 className="text-3xl font-extrabold tracking-tight text-gray-900 dark:text-white sm:text-4xl lg:text-[42px]">
                Un prix simple, sans surprise
              </h2>
              <p className="mt-4 text-lg text-gray-500 dark:text-gray-400">
                Choisis le plan qui correspond à tes besoins.
              </p>
            </div>

            {/* Billing toggle */}
            <div className="mt-10 flex items-center justify-center gap-4">
              <span className={`text-sm font-medium transition-colors duration-200 ${!isAnnual ? "text-gray-900 dark:text-white" : "text-gray-400 dark:text-gray-500"}`}>
                Mensuel
              </span>
              <button
                onClick={() => setIsAnnual(!isAnnual)}
                className={`relative inline-flex h-7 w-14 items-center rounded-full transition-colors duration-300 ${isAnnual ? "bg-blue-600" : "bg-gray-300 dark:bg-slate-600"}`}
                aria-label="Basculer entre mensuel et annuel"
              >
                <span className={`inline-block h-5 w-5 rounded-full bg-white shadow-sm transition-transform duration-300 ${isAnnual ? "translate-x-8" : "translate-x-1"}`} />
              </button>
              <span className={`text-sm font-medium transition-colors duration-200 ${isAnnual ? "text-gray-900 dark:text-white" : "text-gray-400 dark:text-gray-500"}`}>
                Annuel
              </span>
              <span className={`rounded-full bg-green-100 dark:bg-green-900/40 px-3 py-1 text-xs font-bold text-green-700 dark:text-green-400 transition-all duration-300 ${isAnnual ? "opacity-100 translate-x-0" : "opacity-0 -translate-x-2"}`}>
                Économise 20%
              </span>
            </div>

            {/* Plan cards */}
            <div className="mt-12 grid gap-8 md:grid-cols-2">
              {plans.map((plan, i) => (
                <div
                  key={i}
                  className={`relative rounded-3xl border-2 p-8 transition-all duration-300 ${
                    plan.highlighted
                      ? "border-orange-400 dark:border-orange-500 bg-white dark:bg-slate-800 shadow-2xl shadow-orange-500/10 dark:shadow-orange-500/5"
                      : "border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800/50 shadow-sm hover:shadow-lg hover:border-gray-300 dark:hover:border-slate-600"
                  }`}
                >
                  {plan.highlighted && (
                    <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 rounded-full bg-gradient-to-r from-orange-500 to-orange-600 px-5 py-1 text-xs font-bold text-white shadow-lg shadow-orange-500/30">
                      🔥 Populaire
                    </div>
                  )}

                  <h3 className="text-xl font-bold text-gray-900 dark:text-white">{plan.name}</h3>
                  <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">{plan.description}</p>

                  <div className="mt-6">
                    <div className="flex items-baseline gap-1">
                      <span className="text-5xl font-extrabold text-gray-900 dark:text-white">
                        {isAnnual ? plan.yearlyPrice : plan.monthlyPrice}
                      </span>
                      <span className="text-gray-400 dark:text-gray-500 font-medium">/mois</span>
                    </div>
                    {isAnnual && (
                      <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">Facturé {plan.yearlyTotal}</p>
                    )}
                    {!isAnnual && (
                      <p className="mt-1 text-sm text-gray-400 dark:text-gray-500">ou {plan.yearlyPrice}/mois en annuel</p>
                    )}
                  </div>

                  <ul className="mt-8 space-y-3">
                    {plan.features.map((f, j) => (
                      <li key={j} className={`flex items-center gap-3 text-sm ${f.included ? "text-gray-700 dark:text-gray-300" : "text-gray-300 dark:text-slate-600"}`}>
                        {f.included ? <CheckIcon /> : <LockIcon />}
                        <span>{f.label}</span>
                      </li>
                    ))}
                  </ul>

                  <Link
                    to="/onboarding"
                    className={`mt-8 block w-full rounded-2xl py-4 text-center font-semibold transition-all duration-200 ${
                      plan.highlighted
                        ? "bg-gradient-to-r from-orange-500 to-orange-600 text-white shadow-lg shadow-orange-500/25 hover:shadow-xl hover:shadow-orange-500/30 hover:-translate-y-0.5"
                        : "bg-blue-600 text-white hover:bg-blue-700 hover:shadow-lg hover:-translate-y-0.5"
                    }`}
                  >
                    Choisir ce plan
                  </Link>

                  <p className="mt-4 text-center text-xs text-gray-400 dark:text-gray-500">
                    Sans engagement · Annulable en 1 clic · Paiement sécurisé
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}