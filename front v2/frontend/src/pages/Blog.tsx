import { Link } from "react-router-dom";
import Navbar from "@/components/shared/Navbar";
import Footer from "@/components/shared/Footer";

interface BlogPost {
  slug: string;
  title: string;
  excerpt: string;
  date: string;
  tag: string;
  tagColor: string;
  iconBg: string;
  icon: string;
}

const posts: BlogPost[] = [
  {
    slug: "micro-entreprise-charges-2025",
    title: "Micro-entreprise : tout savoir sur les charges URSSAF en 2025",
    excerpt: "Les taux de cotisations sociales ont évolué en 2025. Découvrez les nouveaux barèmes et comment anticiper vos déclarations.",
    date: "5 mars 2026",
    tag: "Fiscalité",
    tagColor: "bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-400",
    iconBg: "bg-gradient-to-br from-blue-500 to-blue-600",
    icon: "📊",
  },
  {
    slug: "eurl-vs-sasu-comparatif",
    title: "EURL vs SASU : quel statut choisir en freelance ?",
    excerpt: "Comparatif détaillé des deux structures les plus populaires chez les freelances : charges, fiscalité, protection sociale.",
    date: "28 février 2026",
    tag: "Statut juridique",
    tagColor: "bg-purple-100 text-purple-700 dark:bg-purple-900/40 dark:text-purple-400",
    iconBg: "bg-gradient-to-br from-purple-500 to-purple-600",
    icon: "⚖️",
  },
  {
    slug: "calculer-tjm-freelance",
    title: "Comment calculer son TJM quand on est freelance ?",
    excerpt: "Votre TJM doit couvrir bien plus que votre salaire net. Voici la méthode complète pour fixer un tarif rentable.",
    date: "20 février 2026",
    tag: "Conseils",
    tagColor: "bg-orange-100 text-orange-700 dark:bg-orange-900/40 dark:text-orange-400",
    iconBg: "bg-gradient-to-br from-orange-500 to-orange-600",
    icon: "💡",
  },
  {
    slug: "tva-freelance-guide",
    title: "TVA et freelance : franchise, seuils et déclarations",
    excerpt: "Franchise en base, régime réel simplifié ou normal ? Tout comprendre sur la TVA quand on est indépendant.",
    date: "15 février 2026",
    tag: "Fiscalité",
    tagColor: "bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-400",
    iconBg: "bg-gradient-to-br from-blue-500 to-indigo-600",
    icon: "🧾",
  },
  {
    slug: "gerer-tresorerie-freelance",
    title: "5 règles d'or pour gérer sa trésorerie en freelance",
    excerpt: "Provisionnement, fonds de roulement, épargne de précaution : les bonnes pratiques pour ne jamais être à découvert.",
    date: "8 février 2026",
    tag: "Gestion",
    tagColor: "bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-400",
    iconBg: "bg-gradient-to-br from-green-500 to-emerald-600",
    icon: "🏦",
  },
  {
    slug: "portage-salarial-avantages",
    title: "Portage salarial : avantages, inconvénients et coûts réels",
    excerpt: "Le portage séduit de plus en plus de freelances. Mais combien ça coûte vraiment ? Analyse complète avec chiffres.",
    date: "1 février 2026",
    tag: "Statut juridique",
    tagColor: "bg-purple-100 text-purple-700 dark:bg-purple-900/40 dark:text-purple-400",
    iconBg: "bg-gradient-to-br from-purple-500 to-fuchsia-600",
    icon: "🤝",
  },
  {
    slug: "optimiser-charges-freelance",
    title: "7 astuces pour réduire ses charges quand on est freelance",
    excerpt: "Mutuelle, prévoyance, déductions : les leviers concrets pour optimiser vos dépenses professionnelles.",
    date: "25 janvier 2026",
    tag: "Conseils",
    tagColor: "bg-orange-100 text-orange-700 dark:bg-orange-900/40 dark:text-orange-400",
    iconBg: "bg-gradient-to-br from-orange-500 to-amber-600",
    icon: "🎯",
  },
  {
    slug: "declaration-revenus-freelance",
    title: "Déclaration de revenus freelance : le guide pas à pas",
    excerpt: "BIC, BNC, 2042-C-PRO : on vous explique comment remplir votre déclaration sans stress.",
    date: "18 janvier 2026",
    tag: "Fiscalité",
    tagColor: "bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-400",
    iconBg: "bg-gradient-to-br from-blue-600 to-blue-700",
    icon: "📝",
  },
];

export { posts };

export default function BlogPage() {
  return (
    <div className="min-h-screen bg-white dark:bg-slate-950 font-sans antialiased">
      <Navbar />

      {/* Hero */}
      <section className="bg-gradient-to-b from-blue-50/80 to-white dark:from-slate-900 dark:to-slate-950 pt-28 pb-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 text-center">
          <span className="inline-block rounded-full bg-blue-100 dark:bg-blue-900/40 px-4 py-1.5 text-xs font-semibold text-blue-600 dark:text-blue-400 mb-4">
            Blog
          </span>
          <h1 className="text-4xl font-extrabold tracking-tight text-gray-900 dark:text-white sm:text-5xl">
            Le blog{" "}
            <span className="bg-gradient-to-r from-blue-600 to-indigo-500 bg-clip-text text-transparent">
              BudgetPro
            </span>
          </h1>
          <p className="mt-4 text-lg text-gray-500 dark:text-gray-400 max-w-2xl mx-auto">
            Conseils, guides et actualités pour les freelances qui veulent
            maîtriser leurs finances.
          </p>
        </div>
      </section>

      {/* Articles grid */}
      <section className="py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {posts.map((post, i) => (
              <Link
                key={post.slug}
                to={`/blog/${post.slug}`}
                className="group rounded-2xl border border-gray-100 dark:border-slate-700 bg-white dark:bg-slate-800/50 shadow-sm transition-all duration-300 hover:shadow-xl hover:shadow-gray-900/5 dark:hover:shadow-black/20 hover:-translate-y-1.5 overflow-hidden"
                style={{ animationDelay: `${i * 50}ms` }}
              >
                <div className={`flex h-48 items-center justify-center ${post.iconBg} transition-transform duration-500 group-hover:scale-[1.02]`}>
                  <span className="text-5xl drop-shadow-lg transition-transform duration-300 group-hover:scale-110">
                    {post.icon}
                  </span>
                </div>

                <div className="p-6">
                  <div className="flex items-center gap-3">
                    <span className={`rounded-full px-3 py-1 text-xs font-semibold ${post.tagColor}`}>
                      {post.tag}
                    </span>
                    <span className="text-xs text-gray-400 dark:text-gray-500">{post.date}</span>
                  </div>
                  <h2 className="mt-3 text-lg font-bold text-gray-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors duration-200 leading-snug">
                    {post.title}
                  </h2>
                  <p className="mt-2 text-sm text-gray-500 dark:text-gray-400 leading-relaxed line-clamp-2">
                    {post.excerpt}
                  </p>
                  <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-blue-600 dark:text-blue-400">
                    Lire l'article
                    <svg className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                    </svg>
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}