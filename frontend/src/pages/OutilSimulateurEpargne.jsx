import { lazy } from 'react';
import { Link } from 'react-router-dom';
import ToolPage from '../components/tools/ToolPage';

const SavingsCalculator = lazy(() => import('../components/tools/SavingsCalculator'));

const OutilSimulateurEpargne = () => (
  <ToolPage
    slug="simulateur-epargne"
    title="Calculateur d'épargne de précaution : combien mettre de côté ?"
    metaTitle="Calculateur épargne de précaution - Objectif et plan | BudgetPro"
    metaDescription="Calculez combien vous devriez épargner selon vos dépenses mensuelles. Objectif personnalisé et plan progressif."
    canonical="https://budgetpro.fr/outils/simulateur-epargne"
    ogImage="https://budgetpro.fr/og/outils-simulateur-epargne.png"
    heroSubtitle="Transformez votre objectif d'épargne en plan concret, mois après mois."
    editorialTop={(
      <>
        <p>
          L'épargne de précaution est votre filet de sécurité. Elle vous protège face aux imprévus et vous évite de recourir au découvert ou à un crédit coûteux.
          Beaucoup de foyers savent qu'il faut épargner, mais sans savoir combien viser ni comment s'organiser. Ce calculateur vous aide à définir un objectif réaliste
          en mois de dépenses, puis à estimer votre progression actuelle.
        </p>
        <h3>La règle des 3 à 6 mois</h3>
        <p>
          La règle courante recommande de constituer entre trois et six mois de dépenses essentielles. Ce repère n'est pas rigide: votre situation professionnelle,
          votre niveau de charges fixes et la stabilité de vos revenus influencent le bon niveau. Un freelance avec des revenus irréguliers aura souvent besoin d'un coussin
          plus large qu'un salarié en CDI avec charges modérées.
        </p>
        <h3>Définir un objectif utile</h3>
        <p>
          Le bon objectif est celui que vous pouvez atteindre de façon régulière. Commencez par calculer vos dépenses mensuelles de base, puis choisissez un horizon progressif.
          Même si votre capacité d'épargne est modeste, la constance reste le facteur le plus important.
        </p>
      </>
    )}
    editorialBottom={(
      <>
        <h3>Épargner quand c'est difficile</h3>
        <p>
          Automatisez un petit virement juste après réception de vos revenus, puis ajustez à la hausse quand votre marge s'améliore.
          Utilisez une méthode simple de répartition budgétaire, comme 50/30/20, pour réserver une part claire à l'épargne.
          Vous pouvez aussi coupler ce calculateur avec le <Link to="/outils/simulateur-budget">simulateur de budget</Link> pour détecter les postes qui freinent votre progression.
        </p>
        <h3>Où placer votre épargne de précaution</h3>
        <p>
          Une épargne de sécurité doit rester disponible, lisible et sans volatilité excessive. Les supports réglementés et liquides sont généralement adaptés à cet usage.
          L'objectif ici n'est pas la performance maximale, mais la disponibilité immédiate en cas de besoin.
        </p>
        <h3>Erreurs courantes à éviter</h3>
        <p>
          Ne confondez pas épargne de précaution et investissement long terme. Ne fixez pas un objectif trop ambitieux au départ, au risque d'abandonner.
          Préférez une montée en puissance progressive et des objectifs intermédiaires.
        </p>
      </>
    )}
    faqItems={[
      { question: "Combien faut-il épargner en épargne de précaution ?", answer: 'La cible courante se situe entre 3 et 6 mois de dépenses essentielles.' },
      { question: "Par où commencer quand on n'a pas d'épargne ?", answer: "Commencez par un montant fixe modeste et automatique chaque mois, puis augmentez progressivement." },
      { question: 'Livret A ou compte courant ?', answer: "Un support liquide et dédié est préférable au compte courant pour éviter les dépenses d'impulsion." },
      { question: "L'épargne de précaution est-elle la même chose qu'investir ?", answer: "Non. L'épargne de précaution vise la sécurité et la disponibilité, l'investissement vise le rendement à long terme." },
      { question: 'Que faire si mes dépenses varient chaque mois ?', answer: 'Basez vos calculs sur une moyenne glissante de 3 à 6 mois pour lisser les variations.' },
    ]}
    relatedTools={[
      { href: '/outils/simulateur-budget', title: 'Simulateur budget', description: 'Mesurez votre équilibre global et vos sous-scores.' },
      { href: '/outils/simulateur-reste-a-vivre', title: 'Reste à vivre', description: 'Visualisez votre marge réelle après charges fixes.' },
      { href: '/outils', title: 'Hub des outils', description: 'Comparez les outils selon votre objectif actuel.' },
    ]}
    widgetComponent={SavingsCalculator}
    widgetTitle="Calculer mon plan d'épargne de précaution"
    toolEventName="simulateur_epargne"
  />
);

export default OutilSimulateurEpargne;
