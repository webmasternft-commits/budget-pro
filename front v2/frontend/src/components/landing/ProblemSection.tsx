import { useIntersectionObserver } from "@/hooks/useIntersectionObserver";

const painPoints = [
  {
    emoji: "💸",
    title: "Tu factures 5 000€ mais il te reste combien ?",
    description: "CA ≠ revenu. Entre les charges sociales, les impôts et la TVA, ton vrai revenu net est bien différent de ce que tu factures.",
    gradient: "from-red-50 to-orange-50 dark:from-red-900/20 dark:to-orange-900/15",
    border: "hover:border-red-200 dark:hover:border-red-700",
  },
  {
    emoji: "😰",
    title: "URSSAF, TVA, CFE, IR… tu provisionnes assez ?",
    description: "Le stress des charges qui tombent sans prévenir. Tu ne sais jamais si tu as mis assez de côté pour y faire face.",
    gradient: "from-orange-50 to-amber-50 dark:from-orange-900/20 dark:to-amber-900/15",
    border: "hover:border-orange-200 dark:hover:border-orange-700",
  },
  {
    emoji: "📊",
    title: "Tu gères ton budget dans un tableur (ou pas du tout)",
    description: "Les outils classiques ne sont pas faits pour les freelances. Résultat : tu navigues à vue, sans visibilité sur ta situation réelle.",
    gradient: "from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/15",
    border: "hover:border-blue-200 dark:hover:border-blue-700",
  },
];

export default function ProblemSection() {
  const { ref: titleRef, isVisible: titleVisible } = useIntersectionObserver();
  const { ref: cardsRef, isVisible: cardsVisible } = useIntersectionObserver({
    threshold: 0.05,
  });

  return (
    <section id="probleme" className="relative bg-gray-50/80 dark:bg-slate-900/80 py-24 md:py-32">
      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-gray-200 dark:via-slate-700 to-transparent" />

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div
          ref={titleRef}
          className={`mx-auto max-w-2xl text-center transition-all duration-700 ${
            titleVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
          }`}
        >
          <span className="inline-block rounded-full bg-red-100 dark:bg-red-900/40 px-4 py-1.5 text-xs font-semibold text-red-600 dark:text-red-400 mb-4">
            Le problème
          </span>
          <h2 className="text-3xl font-extrabold tracking-tight text-gray-900 dark:text-white sm:text-4xl lg:text-[42px]">
            Le flou financier du freelance
          </h2>
          <p className="mt-4 text-lg text-gray-500 dark:text-gray-400 leading-relaxed">
            Tu n'es pas seul. La majorité des indépendants naviguent à vue.
          </p>
        </div>

        <div
          ref={cardsRef}
          className={`mt-16 grid gap-6 md:grid-cols-3 transition-all duration-700 delay-200 ${
            cardsVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
          }`}
        >
          {painPoints.map((point, i) => (
            <div
              key={i}
              className={`group relative rounded-2xl border border-gray-100 dark:border-slate-700 bg-gradient-to-br ${point.gradient} p-8 shadow-sm transition-all duration-300 hover:shadow-lg hover:-translate-y-1.5 ${point.border}`}
              style={{ animationDelay: `${i * 100}ms` }}
            >
              <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-white dark:bg-slate-800 shadow-sm text-3xl transition-transform duration-300 group-hover:scale-110">
                {point.emoji}
              </div>
              <h3 className="text-lg font-bold text-gray-900 dark:text-white leading-snug">
                {point.title}
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-gray-600 dark:text-gray-400">
                {point.description}
              </p>
            </div>
          ))}
        </div>

        <div
          className={`mt-16 text-center transition-all duration-700 delay-400 ${
            cardsVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
          }`}
        >
          <p className="inline-flex items-center gap-2 text-xl font-bold text-blue-600 dark:text-blue-400">
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-100 dark:bg-blue-900/40">
              <svg className="h-4 w-4 text-blue-600 dark:text-blue-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M13 7l5 5m0 0l-5 5m5-5H6" />
              </svg>
            </span>
            BudgetPro a été conçu pour régler exactement ça.
          </p>
        </div>
      </div>
    </section>
  );
}