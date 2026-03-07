import { lazy } from 'react';
import { Link } from 'react-router-dom';
import ToolPage from '../components/tools/ToolPage';

const FinancialHealthQuiz = lazy(() => import('../components/tools/FinancialHealthQuiz'));

const OutilTestSanteFinanciere = () => (
  <ToolPage
    slug="test-sante-financiere"
    title="Test de santé financière : évaluez votre situation en 10 questions"
    metaTitle="Test santé financière - Quiz gratuit en 10 questions | BudgetPro"
    metaDescription="Évaluez votre santé financière en 2 minutes. Quiz gratuit, score personnalisé et recommandations d'action."
    canonical="https://budgetpro.fr/outils/test-sante-financiere"
    ogImage="https://budgetpro.fr/og/outils-test-sante-financiere.png"
    heroSubtitle="Obtenez une estimation rapide de votre profil financier et des actions prioritaires."
    editorialTop={(
      <>
        <p>
          Évaluer votre santé financière régulièrement vous aide à éviter les décisions prises dans l'urgence. Ce quiz en 10 questions
          mesure quatre dimensions: cashflow, épargne, dettes et stabilité. En quelques minutes, vous obtenez un score, un niveau Tigre
          et des recommandations prioritaires. C'est un excellent point d'entrée si vous n'avez pas encore vos montants précis sous la main.
        </p>
        <h3>Ce que le test mesure, et ses limites</h3>
        <p>
          Le test est indicatif. Il capte vos habitudes et votre ressenti, pas un audit chiffré complet.
          Son objectif est d'orienter vos prochaines actions, pas de remplacer une analyse détaillée.
        </p>
        <h3>Comment en tirer le maximum</h3>
        <p>
          Répondez avec honnêteté, puis concentrez-vous sur les catégories les plus faibles.
          Ensuite, enchaînez avec le <Link to="/outils/simulateur-budget">simulateur de budget</Link> pour obtenir une mesure précise.
        </p>
      </>
    )}
    editorialBottom={(
      <>
        <h3>Interpréter votre niveau</h3>
        <p>
          Les niveaux vont de Survivor à Master. Un niveau bas signifie qu'il faut sécuriser rapidement votre base budgétaire.
          Un niveau intermédiaire indique une structure en construction. Un niveau élevé montre une bonne maîtrise globale.
          L'important est la progression régulière, pas la performance instantanée.
        </p>
        <h3>Que faire après le test</h3>
        <p>
          Convertissez vos recommandations en actions concrètes sur 30 jours. Puis validez vos progrès avec des données chiffrées grâce au simulateur.
          Pour renforcer votre sécurité, utilisez aussi le <Link to="/outils/simulateur-epargne">calculateur d'épargne</Link>.
        </p>
        <h3>Erreurs fréquentes à éviter</h3>
        <p>
          Attendre le bon moment pour commencer, viser trop grand d'un coup, ou ignorer les petits écarts de dépenses.
          Une approche progressive et mesurable produit de meilleurs résultats à long terme.
        </p>
      </>
    )}
    faqItems={[
      { question: 'Ce test est-il fiable ?', answer: 'Il est fiable pour une auto-évaluation rapide et pour orienter vos priorités.' },
      { question: 'Quelle différence entre test et simulateur ?', answer: 'Le test est déclaratif, le simulateur utilise des montants exacts pour un score plus précis.' },
      { question: 'Que signifie mon niveau Tigre ?', answer: 'Il représente votre maturité financière actuelle sur une échelle en 6 niveaux.' },
      { question: 'Comment passer de Survivor à Saver ?', answer: 'Concentrez-vous sur le cashflow, stabilisez vos dépenses et constituez une réserve minimale.' },
      { question: 'Puis-je refaire le test ?', answer: 'Oui, vous pouvez le refaire régulièrement pour suivre votre évolution.' },
    ]}
    relatedTools={[
      { href: '/outils/simulateur-budget', title: 'Simulateur budget', description: 'Obtenez un score exact avec vos montants.' },
      { href: '/outils/simulateur-epargne', title: "Calculateur d'épargne", description: 'Définissez une réserve de sécurité atteignable.' },
      { href: '/outils', title: 'Hub des outils', description: 'Explorez tout le cluster des outils BudgetPro.' },
    ]}
    widgetComponent={FinancialHealthQuiz}
    widgetTitle="Lancer le quiz de santé financière"
    toolEventName="test_sante_financiere"
  />
);

export default OutilTestSanteFinanciere;
