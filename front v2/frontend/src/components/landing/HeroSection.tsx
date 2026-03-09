import { Link } from "react-router-dom";
import { useIntersectionObserver } from "@/hooks/useIntersectionObserver";

const DASHBOARD_IMG =
  "https://mgx-backend-cdn.metadl.com/generate/images/937627/2026-03-09/6c36edf8-f8b2-4658-b167-fafdb0bef687.png";
const TIGER_IMG =
  "https://mgx-backend-cdn.metadl.com/generate/images/937627/2026-03-09/66f8c8ef-31ea-47cb-b5fe-4e5f6a73d605.png";

export default function HeroSection() {
  const { ref, isVisible } = useIntersectionObserver({ threshold: 0.05 });

  return (
    <section
      id="hero"
      className="relative overflow-hidden bg-gradient-to-b from-white via-white to-blue-50/30 dark:from-slate-950 dark:via-slate-950 dark:to-slate-900/50 pt-24 pb-16 md:pt-32 md:pb-24"
    >
      {/* Background decoration */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 -right-40 h-[600px] w-[600px] rounded-full bg-gradient-to-br from-blue-100/60 to-blue-50/30 dark:from-blue-900/20 dark:to-blue-800/10 blur-3xl" />
        <div className="absolute -bottom-20 -left-20 h-[400px] w-[400px] rounded-full bg-gradient-to-tr from-orange-100/40 to-orange-50/20 dark:from-orange-900/15 dark:to-orange-800/10 blur-3xl" />
        <div
          className="absolute inset-0 opacity-[0.02] dark:opacity-[0.04]"
          style={{
            backgroundImage: "radial-gradient(circle, currentColor 1px, transparent 1px)",
            backgroundSize: "32px 32px",
          }}
        />
      </div>

      <div
        ref={ref}
        className={`relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 transition-all duration-700 ${
          isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
        }`}
      >
        <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
          {/* Left: Text */}
          <div className="text-center lg:text-left">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-orange-200/80 dark:border-orange-700/50 bg-gradient-to-r from-orange-50 to-amber-50 dark:from-orange-900/30 dark:to-amber-900/20 px-4 py-2 text-sm font-medium text-orange-700 dark:text-orange-300 shadow-sm">
              <img
                src={TIGER_IMG}
                alt="Mascotte tigre BudgetPro"
                className="h-6 w-6 rounded-full object-cover ring-2 ring-orange-200 dark:ring-orange-700"
              />
              Nouveau : Coach IA intégré 🐯
            </div>

            <h1 className="text-4xl font-extrabold leading-[1.1] tracking-tight text-gray-900 dark:text-white sm:text-5xl lg:text-[56px]">
              Freelance, sais-tu vraiment{" "}
              <span className="bg-gradient-to-r from-blue-600 via-blue-500 to-indigo-500 bg-clip-text text-transparent">
                combien tu gagnes
              </span>{" "}
              ?
            </h1>

            <p className="mt-6 text-lg leading-relaxed text-gray-500 dark:text-gray-400 sm:text-xl">
              BudgetPro t'aide à calculer ton vrai revenu net, anticiper tes
              charges URSSAF et piloter ta tréso.{" "}
              <strong className="text-gray-700 dark:text-gray-200">
                En 5 minutes, tu sais où tu en es.
              </strong>
            </p>

            <div className="mt-8 flex flex-col items-center gap-4 sm:flex-row lg:justify-start">
              <Link
                to="/onboarding"
                className="group inline-flex items-center justify-center rounded-2xl bg-gradient-to-r from-orange-500 to-orange-600 px-8 py-4 text-lg font-semibold text-white shadow-xl shadow-orange-500/25 transition-all duration-200 hover:shadow-2xl hover:shadow-orange-500/30 hover:-translate-y-0.5 active:translate-y-0"
              >
                Commencer maintenant — à partir de 4,90€/mois
                <svg className="ml-2 h-5 w-5 transition-transform duration-200 group-hover:translate-x-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M13 7l5 5m0 0l-5 5m5-5H6" />
                </svg>
              </Link>
              <Link
                to="/demo"
                className="group inline-flex items-center justify-center gap-2 rounded-2xl border-2 border-gray-200 dark:border-slate-600 bg-white dark:bg-slate-800 px-6 py-4 text-lg font-semibold text-gray-600 dark:text-gray-300 transition-all duration-200 hover:border-blue-200 dark:hover:border-blue-600 hover:text-blue-600 dark:hover:text-blue-400 hover:shadow-md hover:-translate-y-0.5"
              >
                <svg className="h-5 w-5 transition-transform duration-200 group-hover:scale-110" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
                  <path strokeLinecap="round" strokeLinejoin="round" d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                Voir la démo
              </Link>
            </div>

            <p className="mt-5 flex items-center justify-center gap-4 text-sm text-gray-400 dark:text-gray-500 lg:justify-start">
              <span className="flex items-center gap-1.5">
                <svg className="h-4 w-4 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                </svg>
                Sans engagement
              </span>
              <span className="flex items-center gap-1.5">
                <svg className="h-4 w-4 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                </svg>
                Annulable en 1 clic
              </span>
            </p>
          </div>

          {/* Right: Dashboard mockup */}
          <div className="relative mx-auto w-full max-w-lg lg:max-w-none">
            <div className="relative rounded-2xl border border-gray-200/60 dark:border-slate-700/60 bg-white dark:bg-slate-800 p-2 shadow-2xl shadow-blue-900/10 dark:shadow-black/30 ring-1 ring-gray-900/5 dark:ring-white/5">
              <img
                src={DASHBOARD_IMG}
                alt="Aperçu du dashboard BudgetPro"
                className="w-full rounded-xl"
              />
              <div className="pointer-events-none absolute inset-0 rounded-2xl bg-gradient-to-tr from-transparent via-white/5 to-white/20 dark:via-white/2 dark:to-white/5" />
            </div>
            {/* Floating badge */}
            <div className="absolute -bottom-4 -left-4 rounded-2xl border border-gray-100 dark:border-slate-700 bg-white dark:bg-slate-800 px-5 py-3.5 shadow-xl shadow-gray-900/5 dark:shadow-black/20 sm:-bottom-6 sm:-left-6 animate-fade-up stagger-3">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-green-100 dark:bg-green-900/40">
                  <svg className="h-5 w-5 text-green-600 dark:text-green-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                  </svg>
                </div>
                <div>
                  <p className="text-sm font-bold text-gray-900 dark:text-white">+2 340€</p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">Revenu net ce mois</p>
                </div>
              </div>
            </div>
            {/* Second floating badge */}
            <div className="absolute -top-3 -right-3 rounded-2xl border border-gray-100 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-2.5 shadow-xl shadow-gray-900/5 dark:shadow-black/20 sm:-top-4 sm:-right-4 animate-fade-up stagger-5 hidden sm:block">
              <div className="flex items-center gap-2">
                <span className="text-lg">🐯</span>
                <p className="text-xs font-semibold text-gray-700 dark:text-gray-300">Score: 72/100</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}