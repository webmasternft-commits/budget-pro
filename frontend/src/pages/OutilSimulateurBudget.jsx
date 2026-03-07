import { lazy } from 'react';
import { Link } from 'react-router-dom';
import ToolPage from '../components/tools/ToolPage';

const LandingDemoWidget = lazy(() => import('../components/LandingDemoWidget'));

const faqItems = [
  { question: 'Comment est calculé le score de santé financière ?', answer: 'Le score repose sur quatre dimensions: cashflow, épargne, dettes et stabilité budgétaire.' },
  { question: "Qu'est-ce que le Financial Gap ?", answer: "Le Financial Gap estime votre potentiel d'amélioration en identifiant les leviers les plus impactants." },
  { question: 'Ce simulateur remplace-t-il un conseiller financier ?', answer: "Non. C'est un outil d'auto-évaluation pédagogique, utile pour décider plus vite." },
  { question: 'Mes données sont-elles stockées ?', answer: 'Le calcul de la démo est réalisé instantanément. Les données de simulation ne sont pas stockées.' },
  { question: 'Comment améliorer mon sous-score cashflow ?', answer: 'Commencez par suivre vos dépenses variables, puis fixez des plafonds hebdomadaires réalistes.' },
];

const relatedTools = [
  { href: '/outils/simulateur-epargne', title: "Calculateur d'épargne", description: 'Définissez une réserve de sécurité adaptée à votre profil.' },
  { href: '/outils/test-sante-financiere', title: 'Test de santé financière', description: '10 questions pour une première estimation rapide.' },
  { href: '/outils', title: 'Hub des outils', description: 'Retrouvez la vue d’ensemble des outils gratuits BudgetPro.' },
];

const editorialTop = (
  <>
    <p>
      Faire son budget est la base de toute progression financière durable. Sans mesure claire, il est difficile de savoir si vos efforts portent leurs fruits.
      Ce simulateur de budget mensuel vous donne un score global sur 100, des sous-scores par dimension et une estimation de votre marge d'amélioration.
      Vous obtenez ainsi une vision structurée de votre situation actuelle, sans noyer votre analyse dans des tableaux complexes.
      L'objectif est simple: transformer des chiffres dispersés en décisions concrètes.
    </p>
    <h3>Comment fonctionne le simulateur de budget</h3>
    <p>
      L'analyse couvre quatre axes clés: votre cashflow mensuel, votre capacité d'épargne, le poids de vos dettes et la stabilité de vos dépenses.
      Chaque axe contribue à un sous-score, puis à un score global. Vous obtenez aussi un niveau Tigre, de Survivor à Master, pour situer rapidement votre maturité financière.
      Le modèle reste volontairement lisible: il vous guide vers les bons réflexes sans exposer des formules techniques difficiles à exploiter.
    </p>
    <h3>Les données dont vous avez besoin</h3>
    <p>
      Préparez vos revenus nets mensuels, vos dépenses totales, votre épargne disponible, vos mensualités de dettes et votre encours restant.
      Ces chiffres se trouvent généralement sur votre application bancaire, vos relevés ou votre tableau de suivi.
      Inutile d'être exact au centime: une estimation sérieuse suffit pour obtenir des recommandations utiles.
    </p>
  </>
);

const editorialBottom = (
  <>
    <h3>Comprendre votre score de santé financière</h3>
    <p>
      Un score faible indique une tension budgétaire immédiate et la nécessité de sécuriser votre cashflow.
      Un score intermédiaire signale une base en construction, souvent avec des efforts d'épargne irréguliers.
      Un score élevé reflète une bonne maîtrise des charges, une épargne solide et une stabilité globale. Le plus important n'est pas d'atteindre un score parfait,
      mais d'améliorer régulièrement vos points faibles en conservant des objectifs atteignables.
    </p>
    <h3>Comment améliorer votre score</h3>
    <p>
      Si votre cashflow est faible, commencez par identifier les dépenses évitables. Si votre sous-score épargne est bas, activez un virement automatique mensuel.
      Si la dette pèse lourd, priorisez les crédits les plus coûteux. Si la stabilité est fragile, formalisez un budget simple par catégorie.
      Pour compléter votre démarche, utilisez aussi le <Link to="/outils/simulateur-epargne">calculateur d'épargne</Link> et le{' '}
      <Link to="/outils/simulateur-reste-a-vivre">calculateur de reste à vivre</Link>.
    </p>
    <h3>Aller plus loin avec BudgetPro</h3>
    <p>
      Le simulateur vous donne un état des lieux immédiat. Avec un compte BudgetPro, vous pouvez suivre vos progrès dans le temps,
      recevoir des missions personnalisées et maintenir une dynamique mensuelle.
    </p>
  </>
);

const OutilSimulateurBudget = () => (
  <ToolPage
    slug="simulateur-budget"
    title="Simulateur de budget mensuel : calculez votre score financier"
    metaTitle="Simulateur budget mensuel gratuit - Score et analyse | BudgetPro"
    metaDescription="Calculez votre budget mensuel en 30 secondes. Score financier, analyse des dépenses et plan d'économies personnalisé."
    canonical="https://budgetpro.fr/outils/simulateur-budget"
    ogImage="https://budgetpro.fr/og/outils-simulateur-budget.png"
    heroSubtitle="Estimez votre santé financière, identifiez vos leviers et passez à l'action."
    editorialTop={editorialTop}
    editorialBottom={editorialBottom}
    faqItems={faqItems}
    relatedTools={relatedTools}
    widgetComponent={() => <LandingDemoWidget toolSlug="simulateur-budget" source="direct" />}
    widgetTitle="Lancez votre simulation de budget"
    toolEventName="simulateur_budget"
  />
);

export default OutilSimulateurBudget;
