import { Link } from 'react-router-dom';
import SEOHead from '../components/SEOHead';
import TigerMascot from '../components/TigerMascot';

const tools = [
  {
    href: '/outils/simulateur-revenu-net',
    title: 'Simulateur de revenu net freelance',
    description: 'Comparez votre revenu net entre micro-entreprise, EURL, SASU et portage salarial.',
  },
  {
    href: '/outils/simulateur-budget',
    title: 'Simulateur de budget mensuel',
    description: "Calculez votre score de santé financière et identifiez vos marges d'économie.",
  },
  {
    href: '/outils/simulateur-epargne',
    title: "Calculateur d'épargne de précaution",
    description: "Calculez votre objectif d'épargne idéal selon votre niveau de dépenses.",
  },
  {
    href: '/outils/simulateur-reste-a-vivre',
    title: 'Calculateur de reste à vivre',
    description: 'Visualisez votre marge de manœuvre après charges fixes en quelques clics.',
  },
  {
    href: '/outils/test-sante-financiere',
    title: 'Test de santé financière',
    description: "10 questions pour évaluer votre situation et obtenir un plan d'action clair.",
  },
];

const hubFaq = [
  { q: 'Ces outils sont-ils vraiment gratuits ?', a: 'Oui. Les outils sont utilisables sans paiement et sans création de compte.' },
  { q: 'Mes données sont-elles conservées ?', a: "Les calculs sont instantanés. Les données de simulation ne sont pas persistées côté serveur pour ces pages outils." },
  { q: 'Quelle est la différence entre simulateur et test ?', a: 'Le simulateur utilise vos montants exacts. Le test donne une estimation rapide par questionnaire.' },
  { q: 'Les résultats sont-ils fiables ?', a: 'Les résultats sont pédagogiques et orientés action. Ils ne remplacent pas un conseil financier personnalisé.' },
  { q: 'Dois-je créer un compte ?', a: "Non pour tester. Oui si vous voulez suivre votre progression mois après mois dans BudgetPro." },
];

const jsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'CollectionPage',
      name: 'Outils financiers gratuits - BudgetPro',
      description: "Simulateurs et calculateurs de budget, épargne, reste à vivre et test de santé financière.",
      url: 'https://budgetpro.fr/outils',
      hasPart: tools.map((tool) => ({
        '@type': 'WebApplication',
        name: tool.title,
        url: `https://budgetpro.fr${tool.href}`,
        applicationCategory: 'FinanceApplication',
      })),
    },
    {
      '@type': 'FAQPage',
      mainEntity: hubFaq.map((item) => ({
        '@type': 'Question',
        name: item.q,
        acceptedAnswer: { '@type': 'Answer', text: item.a },
      })),
    },
  ],
};

const OutilsHub = () => (
  <main className="container" style={{ paddingTop: '2rem', paddingBottom: '4rem' }}>
    <SEOHead
      title="Outils financiers gratuits - Simulateurs et calculateurs | BudgetPro"
      description="Simulateurs de budget, d'épargne, de reste à vivre et test de santé financière. Outils gratuits, sans inscription."
      path="/outils"
      image="https://budgetpro.fr/og/outils-hub.png"
      jsonLd={jsonLd}
    />
    <h1>Outils financiers gratuits pour gérer votre budget</h1>
    <p>
      Nos outils vous aident à prendre des décisions financières plus sereines, sans complexité ni jargon inutile.
      Vous pouvez commencer en quelques secondes, sans inscription, et obtenir une lecture claire de votre situation.
      BudgetPro combine une approche pédagogique et actionnable: chaque résultat est pensé pour vous aider à passer à l'action.
      Que vous cherchiez à mieux piloter votre budget mensuel, à construire une épargne de précaution solide, ou à vérifier votre équilibre global,
      vous trouverez ici des calculateurs conçus pour le quotidien.
    </p>
    <TigerMascot level="saver" emotion="coach" size="md" />

    <h2>Nos simulateurs et calculateurs</h2>
    <div className="tool-related-grid">
      {tools.map((tool) => (
        <Link key={tool.href} to={tool.href} className="tool-related-card">
          <h3>{tool.title}</h3>
          <p>{tool.description}</p>
        </Link>
      ))}
    </div>

    <h2>Comment utiliser ces outils</h2>
    <p>
      Commencez par l'outil qui répond à votre besoin immédiat. Si vous voulez une vue d'ensemble, lancez le test de santé financière.
      Si vous avez déjà vos montants, utilisez le simulateur de budget pour un score plus précis. Ensuite, passez au calculateur d'épargne
      pour dimensionner votre matelas de sécurité, puis vérifiez votre reste à vivre pour ajuster vos charges fixes. Cette séquence simple
      permet de transformer un ressenti flou en plan concret: comprendre, prioriser, agir. Les résultats ne sont pas une fin en soi; ils servent
      de point de départ pour des décisions progressives et réalistes. En pratique, vous pouvez refaire les calculs chaque mois pour mesurer
      vos progrès, comparer les périodes et garder un cap cohérent sur vos objectifs.
    </p>

    <h2>Questions fréquentes</h2>
    {hubFaq.map((item) => (
      <details key={item.q}>
        <summary>{item.q}</summary>
        <p>{item.a}</p>
      </details>
    ))}

    <p style={{ marginTop: '1rem' }}>
      <Link to="/outils/test-sante-financiere" className="btn-primary">Commencez par tester votre santé financière</Link>
    </p>
  </main>
);

export default OutilsHub;
