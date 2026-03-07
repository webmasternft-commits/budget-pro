import crypto from 'crypto';

const tigerLines = [
  'Petit pas aujourd\'hui, grand resultat demain 🐯',
  'Vous avancez, et c\'est ce qui compte le plus 🐯',
  'Chaque decision budget renforce votre serenite 🐯',
  'Vous etes sur la bonne voie, continuez 🐯',
  'Rigueur et constance: votre duo gagnant 🐯',
  'Votre progression est deja visible, bravo 🐯',
  'Un plan simple, applique chaque jour, fait la difference 🐯',
  'Vous pouvez reprendre le controle des cette semaine 🐯',
  'Des choix clairs aujourd\'hui, plus de marge demain 🐯',
  'Votre discipline vaut de l\'or, gardez le cap 🐯',
];

const summaryByLevel = (score) => {
  if (score <= 40) return 'Votre budget est sous pression ce mois-ci. Voici quelques pistes pour reprendre le controle.';
  if (score <= 60) return 'Vous etes sur la bonne voie. Quelques ajustements pourraient vous faire progresser.';
  if (score <= 90) return 'Beau travail ! Voici comment aller encore plus loin.';
  return 'Excellent ! Vous maitrisez votre budget. Voici des pistes pour maintenir ce cap.';
};

const whyLine = (name, value) => {
  if (name === 'cashflow') {
    if (value < 10) return 'Votre cashflow est negatif ou tres serre : vous depensez autant (ou plus) que ce que vous gagnez.';
    if (value <= 18) return "Votre cashflow est a l'equilibre mais sans grande marge de manoeuvre.";
    return 'Bon cashflow : vous degagez une marge d\'epargne chaque mois.';
  }
  if (name === 'savings') {
    if (value < 8) return 'Votre matelas de securite est encore faible pour absorber les imprévus.';
    if (value <= 18) return 'Votre reserve progresse, continuez vers un objectif de 3 mois de depenses.';
    return 'Votre reserve de securite est solide, excellent point.';
  }
  if (name === 'debt') {
    if (value < 8) return 'Le poids de la dette limite votre marge mensuelle.';
    if (value <= 18) return 'Votre dette reste presente mais globalement sous controle.';
    return 'Votre dette est bien maitrisee, ce qui renforce votre stabilite.';
  }
  if (value < 8) return 'Vos depenses varient fortement d\'un mois a l\'autre.';
  if (value <= 18) return 'Votre stabilite est correcte mais peut encore etre lissee.';
  return 'Vos depenses sont regulieres : c\'est un vrai atout de pilotage.';
};

const seedPick = (seed) => {
  const hash = crypto.createHash('sha256').update(String(seed || 'coach')).digest('hex');
  const index = Number.parseInt(hash.slice(0, 8), 16) % tigerLines.length;
  return tigerLines[index];
};

const actionByWeakness = (weakest) => {
  if (weakest === 'debt') {
    return [
      {
        title: 'Lister toutes les dettes et mensualites',
        impact_description: 'Clarifie les priorites et reduit les retards',
        steps: ['Noter chaque mensualite', 'Identifier la dette la plus couteuse', 'Planifier un paiement supplementaire hebdo'],
        effort_minutes: 30,
        category: 'quick_win',
      },
      {
        title: 'Prioriser la dette au cout le plus eleve',
        impact_description: 'Accelere la baisse du ratio dette/revenu',
        steps: ['Affecter un petit surplus', 'Maintenir les autres mensualites', 'Suivre chaque semaine'],
        effort_minutes: 20,
        category: 'medium_effort',
      },
      {
        title: 'Negocier les conditions de remboursement',
        impact_description: 'Peut alleger la pression mensuelle',
        steps: ['Contacter le creancier', 'Demander un lissage', 'Valider le nouveau calendrier'],
        effort_minutes: 60,
        category: 'long_term',
      },
    ];
  }
  if (weakest === 'savings') {
    return [
      {
        title: 'Activer un virement d\'epargne automatique',
        impact_description: 'Cree une habitude stable chaque mois',
        steps: ['Choisir un montant fixe', 'Programmer le virement', 'Verifier la prochaine execution'],
        effort_minutes: 10,
        category: 'quick_win',
      },
      {
        title: 'Viser un premier mois de reserve',
        impact_description: 'Ameliore le sous-score epargne',
        steps: ['Definir le montant cible', 'Fractionner en sous-objectifs', 'Suivre la progression hebdo'],
        effort_minutes: 15,
        category: 'medium_effort',
      },
      {
        title: 'Rendre l\'epargne prioritaire en debut de mois',
        impact_description: 'Renforce votre discipline budgetaire',
        steps: ['Payer-vous d\'abord', 'Ajuster les categories flexibles', 'Faire un point en fin de semaine'],
        effort_minutes: 30,
        category: 'long_term',
      },
    ];
  }
  if (weakest === 'stability') {
    return [
      {
        title: 'Fixer un plafond par categorie variable',
        impact_description: 'Reduit la volatilite des depenses',
        steps: ['Choisir 3 categories', 'Definir des plafonds', 'Suivre le reste a depenser'],
        effort_minutes: 20,
        category: 'quick_win',
      },
      {
        title: 'Planifier les depenses recurrentes',
        impact_description: 'Lisse le budget sur le mois',
        steps: ['Lister les dates clés', 'Etaler les paiements', 'Mettre un rappel hebdo'],
        effort_minutes: 15,
        category: 'medium_effort',
      },
      {
        title: 'Faire un point budget quotidien',
        impact_description: 'Evite les ecarts de fin de mois',
        steps: ['2 minutes par soir', 'Verifier les categories sensibles', 'Corriger rapidement'],
        effort_minutes: 10,
        category: 'long_term',
      },
    ];
  }
  return [
    {
      title: 'Lister toutes les depenses du mois',
      impact_description: 'Donne une vue claire des fuites budgetaires',
      steps: ['Regrouper les depenses', 'Taguer les categories', 'Reperer les postes compressibles'],
      effort_minutes: 30,
      category: 'quick_win',
    },
    {
      title: 'Identifier 3 postes reductibles',
      impact_description: 'Peut ameliorer rapidement votre cashflow',
      steps: ['Choisir 3 categories', 'Fixer une reduction cible', 'Suivre chaque semaine'],
      effort_minutes: 20,
      category: 'medium_effort',
    },
    {
      title: 'Fixer un budget plafond par categorie',
      impact_description: 'Stabilise vos depenses sur la duree',
      steps: ['Definir le plafond', 'Ajouter un suivi visuel', 'Ajuster en fin de semaine'],
      effort_minutes: 30,
      category: 'long_term',
    },
  ];
};

const build14DaysPlan = () => Array.from({ length: 14 }, (_, i) => ({
  day: i + 1,
  task: i % 2 === 0 ? 'Verifier vos depenses du jour et classer 1 categorie' : 'Appliquer une micro-action de reduction sur un poste variable',
  effort_minutes: i % 3 === 0 ? 15 : 10,
  category: i % 2 === 0 ? 'organisation' : 'budget',
}));

export const generateFallbackReport = (input, options = {}) => {
  const weakest = Object.entries(input.subscores || {}).sort((a, b) => a[1] - b[1])[0]?.[0] || 'cashflow';
  const actions = actionByWeakness(weakest);
  const monthly = Number(input.potential_savings_monthly_rounded || 0);
  const yearly = monthly * 12;
  const daily = Number(input.streak_daily || 0);
  const weekly = Number(input.streak_weekly || 0);
  return {
    summary: summaryByLevel(Number(input.score_total || 0)),
    tiger_emotion: 'coach',
    why_this_score: [
      whyLine('cashflow', Number(input.subscores?.cashflow || 0)),
      whyLine('savings', Number(input.subscores?.savings || 0)),
      whyLine('debt', Number(input.subscores?.debt || 0)),
      whyLine('stability', Number(input.subscores?.stability || 0)),
    ],
    financial_gap: {
      monthly: `Vous pourriez economiser environ ${monthly} EUR/mois.`,
      yearly: `Soit environ ${yearly} EUR/an.`,
      top_levers: (input.top_levers || []).slice(0, 3).map((lever) => ({
        lever: lever.category,
        action: `Reduire d'environ ${lever.suggested_cut_percent}% avec un plafond hebdomadaire.`,
        estimated_savings: '20-60 EUR/mois',
      })),
    },
    next_level: {
      name: input.next_level_name || 'Strategist',
      points_needed: Number(input.points_to_next_level || 0),
      message: `Encore ${Number(input.points_to_next_level || 0)} points pour atteindre ${input.next_level_name}.`,
    },
    streak_nudge: {
      daily,
      weekly,
      message: daily >= 3
        ? `Bravo pour vos ${daily} jours d'affilee ! Visez le prochain palier.`
        : 'Chaque jour compte : une petite action aujourd\'hui maintient votre progression.',
    },
    top_actions: actions,
    plan_14_days: build14DaysPlan(),
    mission_boost: {
      suggestion: 'Completer une mission simple cette semaine pour ancrer la routine.',
      why_it_works: 'Une action concrete par semaine augmente durablement la regularite.',
      estimated_impact: 'Pourrait vous faire gagner 2-3 points.',
    },
    tiger_line: seedPick(options.seed || 'coach'),
  };
};

export default {
  generateFallbackReport,
};
