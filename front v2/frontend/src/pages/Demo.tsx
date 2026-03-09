import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import Navbar from "@/components/shared/Navbar";
import Footer from "@/components/shared/Footer";

const monthlyData = [
  { month: "Oct", ca: 4800, net: 2900 },
  { month: "Nov", ca: 5500, net: 3300 },
  { month: "Déc", ca: 4200, net: 2500 },
  { month: "Jan", ca: 5800, net: 3500 },
  { month: "Fév", ca: 5200, net: 3063 },
  { month: "Mar", ca: 6100, net: 3700 },
];
const maxCA = Math.max(...monthlyData.map((d) => d.ca));

const echeances = [
  { date: "15 mars", label: "Déclaration URSSAF", montant: "1 097€", color: "bg-red-500" },
  { date: "31 mars", label: "Déclaration TVA", montant: "1 040€", color: "bg-orange-500" },
  { date: "15 avril", label: "Acompte IS (si EURL)", montant: "450€", color: "bg-purple-500" },
  { date: "30 avril", label: "Déclaration URSSAF", montant: "1 150€", color: "bg-red-500" },
];

function formatEuro(n: number): string {
  return new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR", maximumFractionDigits: 0 }).format(n);
}

export default function DemoPage() {
  const [animated, setAnimated] = useState(false);
  useEffect(() => {
    const timer = setTimeout(() => setAnimated(true), 300);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="min-h-screen bg-gray-100 dark:bg-slate-950 font-sans antialiased">
      <Navbar />

      {/* Demo banner */}
      <div className="fixed top-[57px] left-0 right-0 z-40 bg-gradient-to-r from-orange-500 to-orange-600 py-2.5 text-center shadow-md">
        <p className="text-sm font-medium text-white">
          🎯 Ceci est une démo avec des données fictives —{" "}
          <Link to="/inscription" className="underline font-bold hover:text-orange-100 transition-colors">Créez votre compte</Link>{" "}
          pour accéder à votre vrai dashboard
        </p>
      </div>

      <main className="mx-auto max-w-7xl px-4 pt-36 pb-20 sm:px-6 lg:px-8">
        {/* Welcome */}
        <div className={`mb-8 transition-all duration-500 ${animated ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"}`}>
          <h1 className="text-2xl font-extrabold text-gray-900 dark:text-white">Bonjour, Thomas 👋</h1>
          <p className="mt-1 text-gray-500 dark:text-gray-400">Voici un aperçu de ton dashboard BudgetPro — Mars 2026</p>
        </div>

        {/* KPI Cards */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { label: "CA mensuel", value: "5 200€", change: "+8%", positive: true, icon: "📊", color: "bg-blue-50 border-blue-200/80 dark:bg-blue-900/20 dark:border-blue-800/50" },
            { label: "Charges URSSAF", value: "1 097€", change: "21,1%", positive: false, icon: "🏛️", color: "bg-red-50 border-red-200/80 dark:bg-red-900/20 dark:border-red-800/50" },
            { label: "TVA collectée", value: "1 040€", change: "20%", positive: false, icon: "🧾", color: "bg-orange-50 border-orange-200/80 dark:bg-orange-900/20 dark:border-orange-800/50" },
            { label: "Revenu net estimé", value: "3 063€", change: "+12%", positive: true, icon: "💰", color: "bg-green-50 border-green-200/80 dark:bg-green-900/20 dark:border-green-800/50" },
          ].map((kpi, i) => (
            <div
              key={i}
              className={`rounded-2xl border p-5 transition-all duration-500 hover:shadow-md hover:-translate-y-0.5 ${kpi.color} ${animated ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"}`}
              style={{ transitionDelay: `${200 + i * 100}ms` }}
            >
              <div className="flex items-center justify-between">
                <span className="text-2xl">{kpi.icon}</span>
                <span className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${kpi.positive ? "bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-400" : "bg-gray-100 text-gray-500 dark:bg-slate-700 dark:text-gray-400"}`}>
                  {kpi.change}
                </span>
              </div>
              <p className="mt-3 text-2xl font-extrabold text-gray-900 dark:text-white">{kpi.value}</p>
              <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">{kpi.label}</p>
            </div>
          ))}
        </div>

        <div className="mt-8 grid gap-6 lg:grid-cols-3">
          {/* Left column */}
          <div className="lg:col-span-2 space-y-6">
            {/* Chart */}
            <div className={`rounded-2xl border border-gray-200/80 dark:border-slate-700 bg-white dark:bg-slate-800 p-6 shadow-sm transition-all duration-500 ${animated ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"}`} style={{ transitionDelay: "600ms" }}>
              <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-6">Évolution sur 6 mois</h2>
              <div className="flex items-end gap-3 h-48">
                {monthlyData.map((d, i) => (
                  <div key={i} className="flex flex-1 flex-col items-center gap-1">
                    <div className="relative flex w-full flex-col items-center gap-1">
                      <div
                        className="w-full max-w-[32px] rounded-t-lg bg-gradient-to-t from-blue-600 to-blue-400 transition-all duration-700 ease-out"
                        style={{ height: animated ? `${(d.ca / maxCA) * 160}px` : "0px", transitionDelay: `${700 + i * 100}ms` }}
                      >
                        <div className="w-full rounded-t-lg bg-blue-200/60 dark:bg-blue-300/30" style={{ height: `${((d.ca - d.net) / d.ca) * 100}%` }} />
                      </div>
                    </div>
                    <span className="text-xs text-gray-400 dark:text-gray-500 mt-2 font-medium">{d.month}</span>
                    <span className="text-xs font-bold text-gray-700 dark:text-gray-300">{formatEuro(d.net)}</span>
                  </div>
                ))}
              </div>
              <div className="mt-5 flex items-center gap-6 text-xs text-gray-400 dark:text-gray-500">
                <span className="flex items-center gap-1.5"><span className="h-3 w-3 rounded-sm bg-gradient-to-t from-blue-600 to-blue-400" /> CA brut</span>
                <span className="flex items-center gap-1.5"><span className="h-3 w-3 rounded-sm bg-blue-200 dark:bg-blue-300/30" /> Charges</span>
              </div>
            </div>

            {/* Échéances */}
            <div className={`rounded-2xl border border-gray-200/80 dark:border-slate-700 bg-white dark:bg-slate-800 p-6 shadow-sm transition-all duration-500 ${animated ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"}`} style={{ transitionDelay: "800ms" }}>
              <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-4">📅 Prochaines échéances</h2>
              <div className="space-y-3">
                {echeances.map((e, i) => (
                  <div key={i} className="flex items-center gap-4 rounded-xl border border-gray-100 dark:border-slate-700 bg-gray-50/50 dark:bg-slate-700/30 p-4 transition-all duration-200 hover:bg-gray-50 dark:hover:bg-slate-700/50 hover:shadow-sm">
                    <div className={`flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl ${e.color} text-white text-xs font-bold shadow-sm`}>
                      {e.date.split(" ")[0]}
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-semibold text-gray-900 dark:text-white">{e.label}</p>
                      <p className="text-xs text-gray-400 dark:text-gray-500">{e.date} 2026</p>
                    </div>
                    <span className="text-sm font-bold text-gray-900 dark:text-white">{e.montant}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right column */}
          <div className="space-y-6">
            {/* Health Score */}
            <div className={`rounded-2xl border border-gray-200/80 dark:border-slate-700 bg-white dark:bg-slate-800 p-6 shadow-sm text-center transition-all duration-500 ${animated ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"}`} style={{ transitionDelay: "700ms" }}>
              <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-4">Budget Health Score</h2>
              <div className="relative mx-auto h-32 w-32">
                <svg className="h-32 w-32 -rotate-90" viewBox="0 0 120 120">
                  <circle cx="60" cy="60" r="50" fill="none" stroke="currentColor" strokeWidth="10" className="text-gray-100 dark:text-slate-700" />
                  <circle cx="60" cy="60" r="50" fill="none" stroke="url(#scoreGradient)" strokeWidth="10" strokeLinecap="round" strokeDasharray={`${(72 / 100) * 314} 314`} className={animated ? "animate-draw-circle" : ""} style={{ strokeDashoffset: animated ? 0 : 314 }} />
                  <defs>
                    <linearGradient id="scoreGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                      <stop offset="0%" stopColor="#F97316" />
                      <stop offset="100%" stopColor="#FB923C" />
                    </linearGradient>
                  </defs>
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-3xl font-extrabold text-orange-500">72</span>
                  <span className="text-xs text-gray-400 dark:text-gray-500 font-medium">/ 100</span>
                </div>
              </div>
              <p className="mt-4 text-sm font-semibold text-orange-600 dark:text-orange-400">Bonne santé 👍</p>
              <p className="mt-1.5 text-xs text-gray-400 dark:text-gray-500">+3 points vs le mois dernier</p>
            </div>

            {/* Coach IA */}
            <div className={`rounded-2xl border-2 border-orange-200/80 dark:border-orange-700/50 bg-gradient-to-br from-orange-50 to-white dark:from-orange-900/20 dark:to-slate-800 p-6 shadow-sm transition-all duration-500 ${animated ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"}`} style={{ transitionDelay: "900ms" }}>
              <div className="flex items-center gap-3 mb-4">
                <span className="text-2xl">🐯</span>
                <h2 className="text-lg font-bold text-gray-900 dark:text-white">Coach IA</h2>
              </div>
              <div className="rounded-xl bg-white dark:bg-slate-800 border border-orange-100 dark:border-orange-800/30 p-4">
                <p className="text-sm text-gray-600 dark:text-gray-300 leading-relaxed">
                  <strong className="text-gray-800 dark:text-white">Thomas</strong>, ton CA est en hausse de 8% ce mois-ci, bravo ! 🎉 Je remarque que tu n'as qu'un seul client actif. Pour sécuriser tes revenus, je te conseille de diversifier avec au moins 2-3 clients.
                </p>
                <p className="mt-3 text-sm text-gray-600 dark:text-gray-300 leading-relaxed">
                  💡 <strong className="text-gray-800 dark:text-white">Conseil du jour :</strong> Pense à provisionner <strong className="text-orange-600 dark:text-orange-400">1 097€</strong> pour ton URSSAF du 15 mars.
                </p>
              </div>
              <button className="mt-4 w-full rounded-xl border-2 border-orange-200 dark:border-orange-700 bg-white dark:bg-slate-800 py-2.5 text-sm font-semibold text-orange-600 dark:text-orange-400 transition-all duration-200 hover:bg-orange-50 dark:hover:bg-orange-900/20 hover:border-orange-300 dark:hover:border-orange-600 hover:-translate-y-0.5">
                Poser une question au coach →
              </button>
            </div>

            {/* Quick stats */}
            <div className={`rounded-2xl border border-gray-200/80 dark:border-slate-700 bg-white dark:bg-slate-800 p-6 shadow-sm transition-all duration-500 ${animated ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"}`} style={{ transitionDelay: "1000ms" }}>
              <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-4">📈 Résumé rapide</h2>
              <div className="space-y-3">
                {[
                  { label: "CA annuel (cumul)", value: "26 700€" },
                  { label: "Charges payées", value: "5 631€" },
                  { label: "Épargne constituée", value: "1 800€" },
                  { label: "Clients actifs", value: "1" },
                  { label: "Jours facturés / mois", value: "13" },
                ].map((stat, i) => (
                  <div key={i} className="flex items-center justify-between border-b border-gray-50 dark:border-slate-700 pb-2.5 last:border-0 last:pb-0">
                    <span className="text-sm text-gray-400 dark:text-gray-500">{stat.label}</span>
                    <span className="text-sm font-bold text-gray-900 dark:text-white">{stat.value}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Bottom CTA */}
        <div className={`mt-12 rounded-3xl bg-gradient-to-r from-blue-600 via-blue-700 to-indigo-700 p-10 text-center shadow-2xl shadow-blue-900/10 relative overflow-hidden transition-all duration-500 ${animated ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"}`} style={{ transitionDelay: "1100ms" }}>
          <div className="pointer-events-none absolute inset-0">
            <div className="absolute -top-20 -right-20 h-[300px] w-[300px] rounded-full bg-blue-500/20 blur-3xl" />
          </div>
          <div className="relative">
            <h2 className="text-2xl font-extrabold text-white sm:text-3xl">Envie de voir tes vrais chiffres ?</h2>
            <p className="mt-3 text-blue-100/80 max-w-lg mx-auto">Crée ton compte gratuitement et accède à ton dashboard personnalisé.</p>
            <Link to="/inscription" className="mt-8 inline-flex items-center justify-center rounded-2xl bg-gradient-to-r from-orange-500 to-orange-600 px-8 py-4 text-lg font-semibold text-white shadow-xl shadow-orange-500/30 transition-all duration-200 hover:shadow-2xl hover:-translate-y-0.5">
              Créer mon compte gratuitement
            </Link>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}