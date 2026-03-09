import { useState } from "react";
import { Link } from "react-router-dom";
import { useIntersectionObserver } from "@/hooks/useIntersectionObserver";
import Footer from "@/components/shared/Footer";

const faqs = [
  {
    question: "BudgetPro remplace-t-il mon comptable ?",
    answer:
      "Non, BudgetPro est un outil de pilotage complémentaire. Il t'aide à suivre ta trésorerie, anticiper tes charges et comprendre ton revenu net au quotidien. Ton comptable reste indispensable pour la déclaration fiscale et les obligations légales.",
  },
  {
    question: "Est-ce adapté à la micro-entreprise ?",
    answer:
      "Absolument ! BudgetPro est conçu pour tous les statuts : micro-entreprise, EI, EURL, SASU, et même le portage salarial. Le simulateur s'adapte automatiquement à ton régime fiscal et social.",
  },
  {
    question: "Mes données sont-elles sécurisées ?",
    answer:
      "Oui, tes données sont chiffrées et hébergées en France (serveurs certifiés ISO 27001). Nous ne revendons jamais tes données et tu peux les exporter ou les supprimer à tout moment.",
  },
  {
    question: "Je peux annuler quand je veux ?",
    answer:
      "Oui, sans engagement. Tu peux annuler ton abonnement en 1 clic depuis ton espace, sans justification ni frais cachés. Ton accès reste actif jusqu'à la fin de la période payée.",
  },
  {
    question: "C'est quoi le coach IA ?",
    answer:
      "Le coach IA analyse ton activité (revenus, charges, tendances) et te donne des conseils personnalisés : optimisation fiscale, alertes de trésorerie, suggestions de provisionnement. C'est comme avoir un conseiller financier disponible 24h/24.",
  },
  {
    question: "Ça marche pour le portage salarial ?",
    answer:
      "Oui ! BudgetPro intègre les spécificités du portage salarial : frais de gestion, charges patronales et salariales, et calcul du net après prélèvements. Tu visualises ton vrai revenu en un instant.",
  },
];

function FAQItem({
  question,
  answer,
  isOpen,
  onToggle,
}: {
  question: string;
  answer: string;
  isOpen: boolean;
  onToggle: () => void;
}) {
  return (
    <div className="border-b border-gray-100 dark:border-slate-700 last:border-0">
      <button
        onClick={onToggle}
        className="group flex w-full items-center justify-between py-6 text-left transition-colors hover:text-blue-600 dark:hover:text-blue-400"
      >
        <span className="text-base font-semibold text-gray-900 dark:text-white pr-6 transition-colors group-hover:text-blue-600 dark:group-hover:text-blue-400">
          {question}
        </span>
        <div
          className={`flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full transition-all duration-300 ${
            isOpen ? "bg-blue-100 dark:bg-blue-900/40 rotate-180" : "bg-gray-100 dark:bg-slate-700 group-hover:bg-blue-50 dark:group-hover:bg-blue-900/30"
          }`}
        >
          <svg
            className={`h-4 w-4 transition-colors duration-300 ${
              isOpen ? "text-blue-600 dark:text-blue-400" : "text-gray-400 dark:text-gray-500 group-hover:text-blue-500"
            }`}
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2.5}
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
          </svg>
        </div>
      </button>
      <div
        className={`overflow-hidden transition-all duration-400 ease-in-out ${
          isOpen ? "max-h-96 pb-6" : "max-h-0"
        }`}
      >
        <p className="text-sm leading-relaxed text-gray-500 dark:text-gray-400 pr-12">{answer}</p>
      </div>
    </div>
  );
}

export default function FAQSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const { ref: faqRef, isVisible: faqVisible } = useIntersectionObserver();
  const { ref: ctaRef, isVisible: ctaVisible } = useIntersectionObserver();

  return (
    <>
      {/* FAQ */}
      <section id="faq" className="relative bg-white dark:bg-slate-950 py-24 md:py-32">
        <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-gray-200 dark:via-slate-700 to-transparent" />
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
          <div
            ref={faqRef}
            className={`transition-all duration-700 ${faqVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"}`}
          >
            <div className="text-center mb-12">
              <span className="inline-block rounded-full bg-gray-100 dark:bg-slate-800 px-4 py-1.5 text-xs font-semibold text-gray-600 dark:text-gray-400 mb-4">
                FAQ
              </span>
              <h2 className="text-3xl font-extrabold tracking-tight text-gray-900 dark:text-white sm:text-4xl lg:text-[42px]">
                Questions fréquentes
              </h2>
              <p className="mt-4 text-lg text-gray-500 dark:text-gray-400">
                Tout ce que tu veux savoir avant de te lancer.
              </p>
            </div>

            <div className="rounded-2xl border border-gray-100 dark:border-slate-700 bg-white dark:bg-slate-800/50 p-2 shadow-sm sm:p-4">
              {faqs.map((faq, i) => (
                <FAQItem
                  key={i}
                  question={faq.question}
                  answer={faq.answer}
                  isOpen={openIndex === i}
                  onToggle={() => setOpenIndex(openIndex === i ? null : i)}
                />
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Footer CTA */}
      <section className="relative bg-gradient-to-br from-blue-600 via-blue-700 to-indigo-700 py-24 md:py-32 overflow-hidden">
        <div className="pointer-events-none absolute inset-0">
          <div className="absolute -top-40 -right-40 h-[500px] w-[500px] rounded-full bg-blue-500/20 blur-3xl" />
          <div className="absolute -bottom-40 -left-40 h-[400px] w-[400px] rounded-full bg-indigo-500/20 blur-3xl" />
        </div>

        <div className="relative mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <div
            ref={ctaRef}
            className={`text-center transition-all duration-700 ${ctaVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"}`}
          >
            <h2 className="text-3xl font-extrabold tracking-tight text-white sm:text-4xl lg:text-5xl">
              Prêt à savoir combien tu gagnes vraiment ?
            </h2>
            <p className="mt-5 text-lg text-blue-100/90 max-w-2xl mx-auto">
              Rejoins les freelances qui ont repris le contrôle de leurs finances.
            </p>
            <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link
                to="/onboarding"
                className="group inline-flex items-center justify-center rounded-2xl bg-gradient-to-r from-orange-500 to-orange-600 px-8 py-4 text-lg font-semibold text-white shadow-xl shadow-orange-500/30 transition-all duration-200 hover:shadow-2xl hover:shadow-orange-500/40 hover:-translate-y-0.5"
              >
                Démarrer maintenant
                <svg className="ml-2 h-5 w-5 transition-transform duration-200 group-hover:translate-x-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M13 7l5 5m0 0l-5 5m5-5H6" />
                </svg>
              </Link>
              <Link
                to="/demo"
                className="group inline-flex items-center justify-center gap-2 rounded-2xl border-2 border-white/25 px-7 py-4 text-lg font-semibold text-white transition-all duration-200 hover:border-white/50 hover:bg-white/10 backdrop-blur-sm"
              >
                Voir la démo
              </Link>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </>
  );
}