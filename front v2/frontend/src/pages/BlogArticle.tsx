import { useParams, Link } from "react-router-dom";
import Navbar from "@/components/shared/Navbar";
import Footer from "@/components/shared/Footer";
import { posts } from "./Blog";

const articleContent: Record<string, { sections: { heading: string; content: string }[] }> = {
  "micro-entreprise-charges-2025": {
    sections: [
      {
        heading: "Les nouveaux taux URSSAF 2025",
        content:
          "En 2025, les taux de cotisations sociales pour les micro-entrepreneurs ont été ajustés. Pour les prestations de services (BNC), le taux passe à 21,1% du chiffre d'affaires. Pour les activités commerciales (BIC), il reste à 12,3%. Ces taux incluent l'ensemble des cotisations : maladie, retraite, invalidité-décès, allocations familiales et CSG/CRDS.",
      },
      {
        heading: "Calendrier des déclarations",
        content:
          "Vous pouvez choisir de déclarer mensuellement ou trimestriellement. La déclaration mensuelle est due le dernier jour du mois suivant. La déclaration trimestrielle suit un calendrier fixe : 30 avril, 31 juillet, 31 octobre et 31 janvier. Le choix se fait lors de la création de l'entreprise et peut être modifié une fois par an.",
      },
      {
        heading: "Comment anticiper ses charges",
        content:
          "La clé est de provisionner dès la réception de chaque paiement. Mettez de côté le pourcentage correspondant à vos charges sur un compte séparé. Avec BudgetPro, cette provision est calculée automatiquement et vous recevez des rappels avant chaque échéance.",
      },
      {
        heading: "Les pièges à éviter",
        content:
          "Ne confondez pas chiffre d'affaires encaissé et chiffre d'affaires facturé : vous déclarez ce que vous avez réellement encaissé. Attention aussi au dépassement des seuils de franchise de TVA (36 800€ pour les services) qui déclenche l'assujettissement à la TVA.",
      },
    ],
  },
};

const defaultSections = [
  {
    heading: "Introduction",
    content:
      "Cet article explore un sujet essentiel pour les freelances français. Que vous soyez en micro-entreprise, EURL, SASU ou portage salarial, comprendre les mécanismes financiers de votre activité est crucial pour votre réussite.",
  },
  {
    heading: "Les points clés à retenir",
    content:
      "La gestion financière en freelance repose sur trois piliers : la visibilité sur vos revenus réels (après charges), l'anticipation des échéances fiscales et sociales, et la constitution d'une épargne de précaution. Sans ces fondamentaux, vous naviguez à vue.",
  },
  {
    heading: "Mise en pratique",
    content:
      "Commencez par calculer votre revenu net réel en déduisant toutes vos charges (URSSAF, TVA, impôts, charges pro). Ensuite, établissez un budget mensuel qui inclut vos charges personnelles et votre objectif d'épargne. Enfin, mettez en place un système de provisionnement automatique.",
  },
  {
    heading: "Conclusion",
    content:
      "Piloter ses finances en freelance n'est pas compliqué quand on a les bons outils. BudgetPro vous accompagne au quotidien avec un dashboard clair, des alertes intelligentes et un coach IA personnalisé. Créez votre compte pour commencer à y voir plus clair.",
  },
];

export default function BlogArticlePage() {
  const { slug } = useParams<{ slug: string }>();
  const post = posts.find((p) => p.slug === slug);

  if (!post) {
    return (
      <div className="min-h-screen bg-white font-sans antialiased">
        <Navbar />
        <div className="flex flex-col items-center justify-center pt-40 pb-20">
          <h1 className="text-2xl font-bold text-gray-900">
            Article introuvable
          </h1>
          <Link
            to="/blog"
            className="mt-4 text-blue-600 hover:underline font-medium"
          >
            ← Retour au blog
          </Link>
        </div>
        <Footer />
      </div>
    );
  }

  const content = articleContent[slug || ""] || { sections: defaultSections };

  return (
    <div className="min-h-screen bg-white font-sans antialiased">
      <Navbar />

      {/* Article header */}
      <section className="bg-gradient-to-b from-blue-50 to-white pt-28 pb-12">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
          <Link
            to="/blog"
            className="inline-flex items-center gap-1 text-sm font-medium text-blue-600 hover:text-blue-700 mb-6"
          >
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
            </svg>
            Retour au blog
          </Link>

          <div className="flex items-center gap-3 mb-4">
            <span
              className={`rounded-full px-3 py-1 text-xs font-semibold ${post.tagColor}`}
            >
              {post.tag}
            </span>
            <span className="text-sm text-gray-400">{post.date}</span>
          </div>

          <h1 className="text-3xl font-bold tracking-tight text-gray-900 sm:text-4xl leading-tight">
            {post.title}
          </h1>
          <p className="mt-4 text-lg text-gray-600">{post.excerpt}</p>
        </div>
      </section>

      {/* Article body */}
      <article className="py-12">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
          <div className="prose prose-gray max-w-none">
            {content.sections.map((section, i) => (
              <div key={i} className="mb-10">
                <h2 className="text-xl font-bold text-gray-900 mb-4">
                  {section.heading}
                </h2>
                <p className="text-gray-600 leading-relaxed">
                  {section.content}
                </p>
              </div>
            ))}
          </div>

          {/* CTA */}
          <div className="mt-12 rounded-2xl bg-blue-50 border border-blue-100 p-8 text-center">
            <h3 className="text-xl font-bold text-gray-900">
              Envie de piloter tes finances ?
            </h3>
            <p className="mt-2 text-gray-600">
              Découvre BudgetPro et reprends le contrôle de ton budget freelance.
            </p>
            <div className="mt-6 flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link
                to="/demo"
                className="inline-flex items-center justify-center rounded-xl border-2 border-blue-600 px-6 py-3 text-sm font-semibold text-blue-600 transition-all hover:bg-blue-600 hover:text-white"
              >
                Voir la démo
              </Link>
              <Link
                to="/inscription"
                className="inline-flex items-center justify-center rounded-xl bg-orange-500 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-orange-500/25 transition-all hover:bg-orange-600"
              >
                Créer mon compte
              </Link>
            </div>
          </div>
        </div>
      </article>

      <Footer />
    </div>
  );
}