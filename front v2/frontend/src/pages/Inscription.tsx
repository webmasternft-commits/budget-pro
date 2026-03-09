import { useState, FormEvent } from "react";
import { Link } from "react-router-dom";
import { toast } from "sonner";
import Navbar from "@/components/shared/Navbar";
import Footer from "@/components/shared/Footer";

function getPasswordStrength(pw: string) {
  if (pw.length === 0) return { label: "", color: "bg-gray-200", width: "0%" };
  let score = 0;
  if (pw.length >= 8) score++;
  if (pw.length >= 12) score++;
  if (/[A-Z]/.test(pw)) score++;
  if (/[0-9]/.test(pw)) score++;
  if (/[^A-Za-z0-9]/.test(pw)) score++;
  if (score <= 1) return { label: "Faible", color: "bg-red-500", width: "20%" };
  if (score <= 2) return { label: "Moyen", color: "bg-orange-500", width: "40%" };
  if (score <= 3) return { label: "Bon", color: "bg-yellow-500", width: "60%" };
  if (score <= 4) return { label: "Fort", color: "bg-green-500", width: "80%" };
  return { label: "Excellent", color: "bg-green-600", width: "100%" };
}

export default function InscriptionPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [acceptCGU, setAcceptCGU] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const strength = getPasswordStrength(password);

  const validate = (): boolean => {
    const errs: Record<string, string> = {};
    if (!email.trim()) errs.email = "L'email est requis";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errs.email = "Email invalide";
    if (!password) errs.password = "Le mot de passe est requis";
    else if (password.length < 8) errs.password = "8 caractères minimum";
    if (password !== confirmPassword) errs.confirmPassword = "Les mots de passe ne correspondent pas";
    if (!acceptCGU) errs.cgu = "Tu dois accepter les CGU";
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (validate()) {
      toast.success("Compte créé avec succès ! 🎉", { description: "Bienvenue sur BudgetPro." });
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
              <span className="text-4xl">🚀</span>
            </div>
            <h2 className="text-3xl font-extrabold text-white leading-tight">Reprends le contrôle de tes finances freelance</h2>
            <p className="mt-4 text-lg text-blue-100/80">Dashboard, simulateur, coach IA — tout ce qu'il te faut.</p>
            <div className="mt-10 space-y-4">
              {["Calcule ton vrai revenu net", "Anticipe tes charges URSSAF", "Reçois des conseils IA personnalisés"].map((item, i) => (
                <div key={i} className="flex items-center gap-3 text-left">
                  <div className="flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-full bg-white/15">
                    <svg className="h-4 w-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                    </svg>
                  </div>
                  <span className="text-sm font-medium text-blue-100">{item}</span>
                </div>
              ))}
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
              <h1 className="mt-5 text-2xl font-extrabold text-gray-900 dark:text-white">Créer ton compte BudgetPro</h1>
              <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">Commence à piloter tes finances en 5 minutes</p>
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
                  <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="8 caractères minimum" className={inputCls("password")} />
                  {password.length > 0 && (
                    <div className="mt-2.5">
                      <div className="h-1.5 w-full overflow-hidden rounded-full bg-gray-100 dark:bg-slate-700">
                        <div className={`h-full rounded-full transition-all duration-500 ${strength.color}`} style={{ width: strength.width }} />
                      </div>
                      <p className="mt-1.5 text-xs text-gray-400 dark:text-gray-500">Force : <span className="font-semibold text-gray-600 dark:text-gray-300">{strength.label}</span></p>
                    </div>
                  )}
                  {errors.password && <p className="mt-1.5 text-xs text-red-500">{errors.password}</p>}
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5">Confirmer le mot de passe</label>
                  <input type="password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} placeholder="Retape ton mot de passe" className={inputCls("confirmPassword")} />
                  {errors.confirmPassword && <p className="mt-1.5 text-xs text-red-500">{errors.confirmPassword}</p>}
                </div>

                <div>
                  <label className="flex items-start gap-3 cursor-pointer">
                    <input type="checkbox" checked={acceptCGU} onChange={(e) => setAcceptCGU(e.target.checked)} className="mt-0.5 h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500" />
                    <span className="text-sm text-gray-500 dark:text-gray-400">
                      J'accepte les <a href="#" className="text-blue-600 dark:text-blue-400 hover:underline font-medium">conditions générales d'utilisation</a>
                    </span>
                  </label>
                  {errors.cgu && <p className="mt-1.5 text-xs text-red-500">{errors.cgu}</p>}
                </div>

                <button type="submit" className="w-full rounded-xl bg-gradient-to-r from-orange-500 to-orange-600 py-3.5 text-sm font-semibold text-white shadow-lg shadow-orange-500/25 transition-all duration-200 hover:shadow-xl hover:-translate-y-0.5 active:translate-y-0">
                  Créer mon compte
                </button>
              </form>

              <p className="mt-6 text-center text-sm text-gray-500 dark:text-gray-400">
                Déjà un compte ? <Link to="/connexion" className="font-semibold text-blue-600 dark:text-blue-400 hover:text-blue-700 transition-colors">Se connecter</Link>
              </p>
            </div>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
}