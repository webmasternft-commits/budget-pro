/**
 * Script pour supprimer les comptes de test
 * 
 * Usage: node prisma/delete-test-accounts.js
 */

import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// Emails des comptes de test à supprimer
const TEST_EMAILS = [
  'admin-free@budgetpro.fr',
  'admin-plus@budgetpro.fr',
  'admin-pro@budgetpro.fr'
];

async function main() {
  console.log('🗑️  Suppression des comptes de test...\n');

  for (const email of TEST_EMAILS) {
    try {
      const user = await prisma.user.findUnique({
        where: { email }
      });

      if (!user) {
        console.log(`⏭️  ${email} n'existe pas`);
        continue;
      }

      // Supprimer l'abonnement d'abord (cascade devrait le faire, mais au cas où)
      await prisma.subscription.deleteMany({
        where: { userId: user.id }
      });

      // Supprimer les budgets
      await prisma.budget.deleteMany({
        where: { userId: user.id }
      });

      // Supprimer l'utilisateur
      await prisma.user.delete({
        where: { email }
      });

      console.log(`✅ ${email} supprimé`);

    } catch (error) {
      console.error(`❌ Erreur pour ${email}:`, error.message);
    }
  }

  console.log('\n========================================');
  console.log('✅ Comptes de test supprimés avec succès !');
  console.log('========================================\n');
}

main()
  .catch((e) => {
    console.error('Erreur:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
