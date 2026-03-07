import { lazy } from 'react';
import { Link } from 'react-router-dom';
import ToolPage from '../components/tools/ToolPage';

const ResteAVivreCalculator = lazy(() => import('../components/tools/ResteAVivreCalculator'));

const OutilSimulateurResteAVivre = () => (
  <ToolPage
    slug="simulateur-reste-a-vivre"
    title="Calculateur de reste à vivre : combien vous reste-t-il chaque mois ?"
    metaTitle="Calculateur reste à vivre - Charges fixes et budget libre | BudgetPro"
    metaDescription="Calculez votre reste à vivre: revenus moins charges fixes. Visualisez votre marge mensuelle et optimisez vos dépenses."
    canonical="https://budgetpro.fr/outils/simulateur-reste-a-vivre"
    ogImage="https://budgetpro.fr/og/outils-reste-a-vivre.png"
    heroSubtitle="Mesurez votre marge de manœuvre réelle pour reprendre le contrôle."
    editorialTop={(
      <>
        <p>
          Le reste à vivre correspond à ce qu'il vous reste une fois vos charges fixes payées. Cet indicateur est utilisé par les banques,
          mais il est surtout utile dans votre gestion quotidienne: il montre ce que vous pouvez réellement allouer à vos dépenses courantes,
          à vos imprévus et à votre épargne. Beaucoup de budgets semblent équilibrés sur le papier, mais deviennent fragiles dès qu'une dépense exceptionnelle survient.
          Connaître votre reste à vivre vous aide à anticiper plutôt qu'à subir.
        </p>
        <h3>Pourquoi cet indicateur est essentiel</h3>
        <p>
          Un ratio de charges fixes trop élevé réduit fortement votre flexibilité. Quand plus de la moitié de vos revenus part en engagements récurrents,
          le moindre imprévu devient une tension. Ce calculateur vous permet de visualiser immédiatement ce ratio et d'identifier les postes les plus lourds.
        </p>
        <h3>Quelles charges inclure</h3>
        <p>
          Intégrez loyer ou crédit immobilier, énergie, assurances, télécoms, abonnements, transports et crédits en cours.
          Vous pouvez ajouter des charges personnalisées pour coller à votre réalité.
        </p>
      </>
    )}
    editorialBottom={(
      <>
        <h3>Réduire les charges fixes intelligemment</h3>
        <p>
          Commencez par les trois postes les plus lourds: logement, transport, assurances. Comparez vos contrats, renégociez quand c'est possible,
          et supprimez les abonnements peu utilisés. Une baisse même modeste de charges fixes peut libérer durablement votre budget mensuel.
        </p>
        <h3>Gérer le reste à vivre au quotidien</h3>
        <p>
          Une méthode simple consiste à répartir votre reste à vivre en enveloppes hebdomadaires. Cela limite les écarts et améliore la prévisibilité.
          Pour compléter cette vision, combinez ce calculateur avec le <Link to="/outils/simulateur-budget">simulateur de budget</Link> et le{' '}
          <Link to="/outils/simulateur-epargne">calculateur d'épargne</Link>.
        </p>
        <h3>Quand faut-il s'alerter</h3>
        <p>
          Si votre ratio charges/revenus dépasse 65%, ou si votre reste à vivre devient négatif, il est prioritaire de réduire les engagements fixes.
          L'objectif est de restaurer une marge de sécurité pour éviter l'effet boule de neige.
        </p>
      </>
    )}
    faqItems={[
      { question: "Qu'est-ce que le reste à vivre exactement ?", answer: 'C’est la différence entre vos revenus mensuels et vos charges fixes incompressibles.' },
      { question: 'Quel est un bon reste à vivre en France ?', answer: 'Il n’existe pas de valeur unique, mais un ratio de charges fixes inférieur à 50% est généralement plus confortable.' },
      { question: 'Le reste à vivre est-il utilisé pour les demandes de crédit ?', answer: 'Oui, cet indicateur est souvent étudié pour évaluer votre capacité de remboursement.' },
      { question: 'Comment réduire mes charges fixes ?', answer: 'Comparez régulièrement assurances, énergie, télécoms et abonnements, puis renégociez ou résiliez les moins pertinents.' },
      { question: 'Faut-il inclure les impôts dans les charges fixes ?', answer: 'Oui, incluez les impôts récurrents mensualisés pour une vision plus réaliste.' },
    ]}
    relatedTools={[
      { href: '/outils/simulateur-budget', title: 'Simulateur budget', description: 'Score global et axes de progression budgétaire.' },
      { href: '/outils/simulateur-epargne', title: "Calculateur d'épargne", description: "Objectif de réserve et horizon d'atteinte." },
      { href: '/outils', title: 'Hub des outils', description: 'Parcourez tous les outils gratuits BudgetPro.' },
    ]}
    widgetComponent={ResteAVivreCalculator}
    widgetTitle="Calculer mon reste à vivre"
    toolEventName="simulateur_reste_a_vivre"
  />
);

export default OutilSimulateurResteAVivre;
