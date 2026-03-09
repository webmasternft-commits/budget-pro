import { useState, FormEvent } from "react";
import { Link } from "react-router-dom";
import { toast } from "sonner";
import Navbar from "@/components/shared/Navbar";
import Footer from "@/components/shared/Footer";

export default function ConnexionPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const validate = (): boolean => {
    const errs: Record<string, string> = {};
    if (!email.trim()) errs.email = "L'email est requis";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errs.email = "Email invalide";
    if (!password) errs.password = "Le mot de passe est requis";
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (validate()) {
      toast.success("Connexion réussie ! 🎉", { description: "Redirection vers ton dashboard..." });
    }
  };

  const inputCls = (field: string) =>
    `w-full rounded-xl border px-4 py-3 text-sm text-gray-900 dark:text-white dark:bg-slate-700 placeholder:text-gray-400 dark:placeholder:text-gray-500 focus:outline-none focus:ring-2 transition-all duration-200 ${
      errors[field]
        ? "border-red-300 focus:border-red-500 focus:ring-red-500/20"
        : "border-gray-200 dark:border-slate-600 focus:border-blue-500 focus:ring-blue-500/20"
    }`;

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-slate-950 font-sans antialiased">
      <Navbar />
      <div className="flex min-h-screen pt-16">
        {/* Left illustration */}
        <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-blue-600 via-blue-700 to-indigo-700 relative overflow-hidden items-center justify-center p-12">
          <div className="pointer-events-none absolute inset-0">
            <div className="absolute -top-20 -right-20 h-[400px] w-[400px] rounded-full bg-blue-500/20 blur-3xl" />
            <div className="absolute -bottom-20 -left-20 h-[300px] w-[300px] rounded-full bg-indigo-500/20 blur-3xl" />
          </div>
          <div className="relative text-center max-w-md">
            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-3xl bg-white/10 backdrop-blur-sm mb-8">
              <span className="text-4xl">👋</span>
            </div>
            <h2 className="text-3xl font-extrabold text-white leading-tight">Content de te revoir !</h2>
            <p className="mt-4 text-lg text-blue-100/80">Ton dashboard t'attend avec tes dernières données financières.</p>
            <div className="mt-10 rounded-2xl bg-white/10 backdrop-blur-sm border border-white/10 p-6">
              <div className="flex items-center gap-3 mb-3">
                <span className="text-2xl">🐯</span>
                <p className="text-sm font-semibold text-white">Coach IA</p>
              </div>
              <p className="text-sm text-blue-100/80 leading-relaxed italic">"Depuis ta dernière visite, ton CA a progressé de 8%. Continue comme ça !"</p>
            </div>
          </div>
        </div>

        {/* Right form */}
        <div className="flex flex-1 items-center justify-center px-4 py-12">
          <div className="w-full max-w-md">
            <div className="mb-8 text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-600 to-blue-700 shadow-lg shadow-blue-600/20">
                <span className="text-xl font-bold text-white">B</span>
              </div>
              <h1 className="mt-5 text-2xl font-extrabold text-gray-900 dark:text-white">Connexion à BudgetPro</h1>
              <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">Retrouve ton dashboard et tes finances</p>
            </div>

            <div className="rounded-2xl border border-gray-200/80 dark:border-slate-700 bg-white dark:bg-slate-800 p-8 shadow-sm">
              <form onSubmit={handleSubmit} className="space-y-5">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5">Email</label>
                  <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="ton@email.com" className={inputCls("email")} />
                  {errors.email && <p className="mt-1.5 text-xs text-red-500">{errors.email}</p>}
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5">Mot de passe</label>
                  <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Ton mot de passe" className={inputCls("password")} />
                  {errors.password && <p className="mt-1.5 text-xs text-red-500">{errors.password}</p>}
                </div>

                <div className="flex items-center justify-between">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input type="checkbox" checked={rememberMe} onChange={(e) => setRememberMe(e.target.checked)} className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500" />
                    <span className="text-sm text-gray-500 dark:text-gray-400">Se souvenir de moi</span>
                  </label>
                  <button type="button" onClick={() => toast.info("Email de réinitialisation envoyé 📧")} className="text-sm font-medium text-blue-600 dark:text-blue-400 hover:text-blue-700 transition-colors">
                    Mot de passe oublié ?
                  </button>
                </div>

                <button type="submit" className="w-full rounded-xl bg-gradient-to-r from-blue-600 to-blue-700 py-3.5 text-sm font-semibold text-white shadow-lg shadow-blue-600/25 transition-all duration-200 hover:shadow-xl hover:-translate-y-0.5 active:translate-y-0">
                  Se connecter
                </button>
              </form>

              <p className="mt-6 text-center text-sm text-gray-500 dark:text-gray-400">
                Pas encore de compte ? <Link to="/inscription" className="font-semibold text-blue-600 dark:text-blue-400 hover:text-blue-700 transition-colors">S'inscrire</Link>
              </p>
            </div>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
}