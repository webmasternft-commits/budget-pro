import { lazy } from 'react';
import { Link } from 'react-router-dom';
import ToolPage from '../components/tools/ToolPage';

const RevenueSimulator = lazy(() => import('../components/tools/RevenueSimulator'));

const OutilSimulateurRevenuFreelance = () => (
  <ToolPage
    slug="simulateur-revenu-net"
    title="Simulateur de revenu net freelance"
    metaTitle="Simulateur revenu net freelance gratuit (micro, EURL, SASU) | BudgetPro"
    metaDescription="Calculez votre revenu net freelance en 2 min. Comparez micro-entreprise, EURL, SASU et portage avec estimation des charges et impots."
    canonical="https://budgetpro.fr/outils/simulateur-revenu-net"
    ogImage="https://budgetpro.fr/og/outils-hub.png"
    heroSubtitle="Calculez ce qu il vous reste vraiment chaque mois en freelance, puis comparez les statuts en net apres charges et impots."
    heroBenefits={[
      'Estimation en moins de 2 minutes',
      'Comparatif micro, EURL, SASU, portage',
      'Resultat clair: ce qu il te reste vraiment',
    ]}
    editorialTop={(
      <>
        <h2>Pourquoi comparer les statuts freelance</h2>
        <p>
          Le meme chiffre d affaires peut produire des revenus nets tres differents selon votre statut juridique.
          Ce simulateur vous aide a comparer rapidement micro-entreprise, EURL, SASU et portage avec une lecture
          claire de vos charges sociales, fiscalite estimee et revenu final.
        </p>
        <h3>Comment l utiliser efficacement</h3>
        <p>
          Beaucoup de freelances raisonnent en CA brut. Pourtant, ce qui compte vraiment reste le montant
          disponible apres cotisations, impots et charges fixes. Vous obtenez ici une estimation operationnelle
          pour arbitrer votre statut et vos objectifs.
        </p>
      </>
    )}
    editorialBottom={(
      <>
        <h2>Comment interpreter votre revenu net</h2>
        <p>
          Simulation gratuite, sans inscription, resultat immediat. Utilisez-la pour tester plusieurs scenarios:
          variation de CA, changement de statut ou ajustement de charges fixes.
        </p>
        <h3>Un resultat pedagogique, pas un avis fiscal</h3>
        <p>
          Les calculs reposent sur des hypotheses 2025 maintenues dans une configuration dediee pour mise a jour annuelle.
          Utilisez ce simulateur pour comparer des scenarios, puis validez les choix structurants avec un expert-comptable.
        </p>
        <p>
          Vous pouvez ensuite continuer l analyse avec le <Link to="/outils/simulateur-budget">simulateur de budget</Link>{' '}
          , le <Link to="/outils/simulateur-reste-a-vivre">calculateur de reste a vivre</Link>{' '}
          et le <Link to="/outils/test-sante-financiere">test de sante financiere</Link>.
        </p>
      </>
    )}
    faqItems={[
      {
        question: 'Micro-entreprise ou SASU: quel statut donne le meilleur revenu net ?',
        answer: 'Cela depend de votre niveau de CA, de vos charges et de votre situation fiscale. Le simulateur compare les scenarios avec les memes entrees pour visualiser le net estimatif.',
      },
      {
        question: 'Quel pourcentage de charges prevoir en freelance ?',
        answer: 'Le ratio varie selon le statut, la protection sociale et le niveau de charges fixes. Cette page fournit une estimation pedagogique adaptee a vos parametres.',
      },
      {
        question: 'Le simulateur inclut-il impots et cotisations sociales ?',
        answer: 'Oui. Le calcul integre les cotisations sociales et une estimation de fiscalite selon les informations renseignees.',
      },
      {
        question: 'Puis-je sauvegarder ma simulation ?',
        answer: 'Oui. Vous pouvez sauvegarder localement sans compte, puis synchroniser dans votre profil en vous connectant.',
      },
    ]}
    relatedTools={[
      {
        href: '/outils/simulateur-budget',
        title: 'Simulateur budget',
        description: 'Mesurez votre equilibre financier global.',
      },
      {
        href: '/outils/simulateur-reste-a-vivre',
        title: 'Reste a vivre',
        description: 'Visualisez votre marge reelle apres charges fixes.',
      },
      {
        href: '/outils',
        title: 'Hub des outils',
        description: 'Accedez a tous les calculateurs BudgetPro.',
      },
      {
        href: '/outils/simulateur-epargne',
        title: 'Simulateur epargne',
        description: 'Projetez votre epargne de precaution mois par mois.',
      },
    ]}
    widgetComponent={RevenueSimulator}
    widgetTitle="Lancer ma simulation de revenu net"
    toolEventName="simulateur_revenu_net"
  />
);

export default OutilSimulateurRevenuFreelance;
