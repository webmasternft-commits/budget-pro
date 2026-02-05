import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  // Corriger l'abonnement business -> pro
  const businessUser = await prisma.user.findUnique({ where: { email: 'business@budgetpro.fr' } });
  
  if (businessUser) {
    await prisma.subscription.updateMany({
      where: { userId: businessUser.id },
      data: { plan: 'pro' }
    });
    console.log('✅ Plan business corrigé en pro pour business@budgetpro.fr');
  }

  // Afficher tous les utilisateurs et leurs abonnements
  const users = await prisma.user.findMany({
    include: { subscription: true }
  });

  console.log('\n📋 Liste des comptes:');
  users.forEach(user => {
    const plan = user.subscription?.plan || 'free';
    const status = user.subscription?.status || 'no subscription';
    console.log(`  - ${user.email}: ${plan} (${status})`);
  });
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
