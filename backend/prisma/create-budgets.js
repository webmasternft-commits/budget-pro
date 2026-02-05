import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  const now = new Date();
  const months = ['Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin',
                  'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'];
  const currentMonth = months[now.getMonth()];
  const currentYear = now.getFullYear();

  // Récupérer tous les utilisateurs de test
  const users = await prisma.user.findMany({
    where: {
      email: {
        in: ['free@budgetpro.fr', 'pro@budgetpro.fr', 'business@budgetpro.fr']
      }
    }
  });

  const defaultBudgetData = {
    revenus: [{ type: 'Salaire', prevu: 2500, reel: 2500 }],
    depensesFixes: [
      { facture: 'Loyer', prevu: 800, reel: 800 },
      { facture: 'Électricité', prevu: 80, reel: 75 },
      { facture: 'Internet', prevu: 40, reel: 40 }
    ],
    depensesVariables: [
      { achat: 'Courses', prevu: 400, reel: 350 },
      { achat: 'Transport', prevu: 100, reel: 85 },
      { achat: 'Loisirs', prevu: 150, reel: 120 }
    ],
    epargne: [{ type: 'Épargne mensuelle', prevu: 300, reel: 300 }]
  };

  for (const user of users) {
    // Supprimer l'ancien budget si existe
    await prisma.budget.deleteMany({
      where: {
        userId: user.id,
        month: currentMonth,
        year: currentYear
      }
    });

    // Créer le nouveau budget
    await prisma.budget.create({
      data: {
        userId: user.id,
        month: currentMonth,
        year: currentYear,
        data: defaultBudgetData
      }
    });

    console.log(`✅ Budget créé pour ${user.email} (${currentMonth} ${currentYear})`);
  }

  // Aussi nettoyer les budgets avec encodage incorrect
  const badBudgets = await prisma.budget.findMany({
    where: {
      month: { contains: '??' }
    }
  });

  if (badBudgets.length > 0) {
    await prisma.budget.deleteMany({
      where: {
        month: { contains: '??' }
      }
    });
    console.log(`🗑️ ${badBudgets.length} budgets avec encodage incorrect supprimés`);
  }

  console.log('\n✅ Budgets de test créés avec succès !');
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
