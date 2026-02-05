import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  // Récupérer les utilisateurs
  const proUser = await prisma.user.findUnique({ where: { email: 'pro@budgetpro.fr' } });
  const businessUser = await prisma.user.findUnique({ where: { email: 'business@budgetpro.fr' } });

  const now = new Date();
  const oneYearLater = new Date(now.getTime() + 365 * 24 * 60 * 60 * 1000);

  // Créer abonnement Pro
  if (proUser) {
    await prisma.subscription.upsert({
      where: { userId: proUser.id },
      update: {},
      create: {
        userId: proUser.id,
        stripeSubscriptionId: 'test_sub_pro_' + Date.now(),
        stripePriceId: 'price_test_pro',
        stripeProductId: 'prod_test_pro',
        status: 'active',
        plan: 'pro',
        currentPeriodStart: now,
        currentPeriodEnd: oneYearLater,
        cancelAtPeriodEnd: false
      }
    });
    console.log('✅ Abonnement Pro attribué à pro@budgetpro.fr');
  }

  // Créer abonnement Business
  if (businessUser) {
    await prisma.subscription.upsert({
      where: { userId: businessUser.id },
      update: {},
      create: {
        userId: businessUser.id,
        stripeSubscriptionId: 'test_sub_business_' + Date.now(),
        stripePriceId: 'price_test_business',
        stripeProductId: 'prod_test_business',
        status: 'active',
        plan: 'business',
        currentPeriodStart: now,
        currentPeriodEnd: oneYearLater,
        cancelAtPeriodEnd: false
      }
    });
    console.log('✅ Abonnement Business attribué à business@budgetpro.fr');
  }

  console.log('✅ Comptes de test configurés !');
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
