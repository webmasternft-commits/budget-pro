export const questions = [
  {
    id: 1,
    category: 'cashflow',
    text: 'En fin de mois, que reste-t-il généralement sur votre compte ?',
    options: [
      { label: 'Je suis souvent à découvert', value: 0 },
      { label: 'Il ne reste presque rien', value: 3 },
      { label: 'Il reste un peu, mais ça varie', value: 6 },
      { label: 'Je mets régulièrement de côté', value: 10 },
    ],
  },
  {
    id: 2,
    category: 'cashflow',
    text: 'Connaissez-vous le montant exact de vos dépenses mensuelles ?',
    options: [
      { label: 'Pas du tout', value: 0 },
      { label: "J'ai une vague idée", value: 3 },
      { label: 'Je connais les grandes catégories', value: 7 },
      { label: 'Oui, je suis tout en détail', value: 10 },
    ],
  },
  {
    id: 3,
    category: 'savings',
    text: "Combien d'épargne de précaution avez-vous ?",
    options: [
      { label: 'Aucune', value: 0 },
      { label: "Moins d'un mois de dépenses", value: 3 },
      { label: '1 à 3 mois de dépenses', value: 6 },
      { label: 'Plus de 3 mois de dépenses', value: 10 },
    ],
  },
  {
    id: 4,
    category: 'savings',
    text: 'Épargnez-vous régulièrement chaque mois ?',
    options: [
      { label: "Jamais, je n'y arrive pas", value: 0 },
      { label: "Parfois, quand il reste de l'argent", value: 3 },
      { label: 'Souvent, mais pas systématiquement', value: 6 },
      { label: "Oui, c'est automatique", value: 10 },
    ],
  },
  {
    id: 5,
    category: 'debt',
    text: 'Quel est le poids de vos dettes (hors immobilier) ?',
    options: [
      { label: "Elles pèsent lourd, j'ai du mal à rembourser", value: 0 },
      { label: "J'ai des crédits mais je gère", value: 4 },
      { label: 'Très peu de dettes', value: 7 },
      { label: 'Aucune dette', value: 10 },
    ],
  },
  {
    id: 6,
    category: 'debt',
    text: 'Avez-vous déjà eu recours au découvert bancaire ces 6 derniers mois ?',
    options: [
      { label: 'Presque tous les mois', value: 0 },
      { label: 'Quelques fois', value: 3 },
      { label: 'Une fois ou deux', value: 6 },
      { label: 'Jamais', value: 10 },
    ],
  },
  {
    id: 7,
    category: 'stability',
    text: 'Vos dépenses mensuelles sont-elles régulières ou fluctuantes ?',
    options: [
      { label: 'Très fluctuantes', value: 0 },
      { label: 'Ça varie pas mal', value: 3 },
      { label: 'Assez régulières', value: 7 },
      { label: "Très stables d'un mois à l'autre", value: 10 },
    ],
  },
  {
    id: 8,
    category: 'stability',
    text: 'Avez-vous un budget mensuel défini ?',
    options: [
      { label: 'Non', value: 0 },
      { label: "J'ai une idée approximative", value: 3 },
      { label: "J'ai des plafonds par catégorie", value: 7 },
      { label: 'Oui, un budget détaillé que je suis', value: 10 },
    ],
  },
  {
    id: 9,
    category: 'cashflow',
    text: 'Si vous receviez une dépense imprévue de 500 €, comment réagiriez-vous ?',
    options: [
      { label: 'Panique', value: 0 },
      { label: 'Je devrais emprunter', value: 3 },
      { label: 'Je pourrais payer mais ça ferait mal', value: 6 },
      { label: "Pas de problème, j'ai de quoi absorber", value: 10 },
    ],
  },
  {
    id: 10,
    category: 'savings',
    text: 'Avez-vous des objectifs financiers définis ?',
    options: [
      { label: 'Non, je vis au jour le jour', value: 0 },
      { label: "J'y pense mais rien de concret", value: 3 },
      { label: "J'ai quelques objectifs en tête", value: 6 },
      { label: 'Oui, des objectifs chiffrés et datés', value: 10 },
    ],
  },
];

const levelFromScore = (score) => {
  if (score <= 25) return { level_name: 'Survivor', level_number: 1 };
  if (score <= 40) return { level_name: 'Spender', level_number: 2 };
  if (score <= 60) return { level_name: 'Saver', level_number: 3 };
  if (score <= 75) return { level_name: 'Strategist', level_number: 4 };
  if (score <= 90) return { level_name: 'Sage', level_number: 5 };
  return { level_name: 'Master', level_number: 6 };
};

export const computeQuizResult = (answers) => {
  const total_points = answers.reduce((sum, value) => sum + Number(value || 0), 0);
  const bucket = { cashflow: [], savings: [], debt: [], stability: [] };
  answers.forEach((value, index) => {
    bucket[questions[index].category].push(value);
  });
  const cashflow = ((bucket.cashflow.reduce((a, b) => a + b, 0) / 30) * 25);
  const savings = ((bucket.savings.reduce((a, b) => a + b, 0) / 30) * 25);
  const debt = ((bucket.debt.reduce((a, b) => a + b, 0) / 20) * 25);
  const stability = ((bucket.stability.reduce((a, b) => a + b, 0) / 20) * 25);
  const roundedSubscores = {
    cashflow: Math.round(cashflow),
    savings: Math.round(savings),
    debt: Math.round(debt),
    stability: Math.round(stability),
  };
  const weakest = Object.entries(roundedSubscores).sort((a, b) => a[1] - b[1])[0][0];
  const recommendationsByWeakest = {
    cashflow: [
      'Pistez vos dépenses 7 jours pour identifier les fuites.',
      'Fixez un plafond hebdomadaire sur vos postes variables.',
      'Planifiez vos dépenses fixes en début de mois.',
    ],
    savings: [
      "Lancez un virement automatique d'épargne mensuel.",
      "Commencez petit mais régulier pour bâtir votre réserve.",
      "Visez d'abord 1 mois de dépenses de sécurité.",
    ],
    debt: [
      'Listez vos dettes et priorisez les plus coûteuses.',
      'Négociez un lissage de mensualités si nécessaire.',
      'Évitez le découvert bancaire autant que possible.',
    ],
    stability: [
      'Mettez en place un budget mensuel par catégorie.',
      'Suivez vos dépenses chaque semaine.',
      'Anticipez les dépenses exceptionnelles dans une enveloppe dédiée.',
    ],
  };

  return {
    total_points,
    subscores: roundedSubscores,
    ...levelFromScore(total_points),
    tiger_emotion: total_points > 60 ? 'proud' : 'coach',
    recommendations: recommendationsByWeakest[weakest],
  };
};
