/**
 * Script pour créer des comptes de test pour chaque plan
 * 
 * Usage: node prisma/seed-test-accounts.js
 * 
 * ⚠️ À SUPPRIMER APRÈS LES TESTS
 */

import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

// Mot de passe commun pour tous les comptes de test
const TEST_PASSWORD = 'TestAdmin123!';

// Comptes de test à créer
const TEST_ACCOUNTS = [
  {
    email: 'admin-free@budgetpro.fr',
    firstName: 'Admin',
    lastName: 'Free',
    plan: 'free',
    subscription: null // Pas d'abonnement pour le plan gratuit
  },
  {
    email: 'admin-plus@budgetpro.fr',
    firstName: 'Admin',
    lastName: 'Plus',
    plan: 'plus',
    subscription: {
      status: 'active',
      stripePriceId: 'price_plus_monthly_test',
      stripeProductId: 'prod_plus_test',
      stripeSubscriptionId: 'sub_plus_test_' + Date.now(),
    }
  },
  {
    email: 'admin-pro@budgetpro.fr',
    firstName: 'Admin',
    lastName: 'Pro',
    plan: 'pro',
    subscription: {
      status: 'active',
      stripePriceId: 'price_pro_monthly_test',
      stripeProductId: 'prod_pro_test',
      stripeSubscriptionId: 'sub_pro_test_' + Date.now(),
    }
  }
];

async function main() {
  console.log('🚀 Création des comptes de test...\n');
  
  // Hasher le mot de passe
  const hashedPassword = await bcrypt.hash(TEST_PASSWORD, 10);
  
  for (const account of TEST_ACCOUNTS) {
    try {
      // Vérifier si le compte existe déjà
      const existingUser = await prisma.user.findUnique({
        where: { email: account.email }
      });

      if (existingUser) {
        console.log(`⏭️  ${account.email} existe déjà, mise à jour...`);
        
        // Mettre à jour l'utilisateur
        await prisma.user.update({
          where: { email: account.email },
          data: {
            firstName: account.firstName,
            lastName: account.lastName,
            password: hashedPassword
          }
        });

        // Mettre à jour ou créer l'abonnement si nécessaire
        if (account.subscription) {
          await prisma.subscription.upsert({
            where: { userId: existingUser.id },
            update: {
              plan: account.plan,
              status: account.subscription.status,
              currentPeriodStart: new Date(),
              currentPeriodEnd: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000) // +1 an
            },
            create: {
              userId: existingUser.id,
              plan: account.plan,
              status: account.subscription.status,
              stripePriceId: account.subscription.stripePriceId,
              stripeProductId: account.subscription.stripeProductId,
              stripeSubscriptionId: account.subscription.stripeSubscriptionId,
              currentPeriodStart: new Date(),
              currentPeriodEnd: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000)
            }
          });
        } else {
          // Supprimer l'abonnement si le plan est free
          await prisma.subscription.deleteMany({
            where: { userId: existingUser.id }
          });
        }

        console.log(`✅ ${account.email} mis à jour (Plan: ${account.plan.toUpperCase()})`);
        continue;
      }

      // Créer le nouvel utilisateur
      const user = await prisma.user.create({
        data: {
          email: account.email,
          password: hashedPassword,
          firstName: account.firstName,
          lastName: account.lastName,
        }
      });

      // Créer l'abonnement si nécessaire
      if (account.subscription) {
        await prisma.subscription.create({
          data: {
            userId: user.id,
            plan: account.plan,
            status: account.subscription.status,
            stripePriceId: account.subscription.stripePriceId,
            stripeProductId: account.subscription.stripeProductId,
            stripeSubscriptionId: account.subscription.stripeSubscriptionId,
            currentPeriodStart: new Date(),
            currentPeriodEnd: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000) // +1 an
          }
        });
      }

      console.log(`✅ ${account.email} créé (Plan: ${account.plan.toUpperCase()})`);

    } catch (error) {
      console.error(`❌ Erreur pour ${account.email}:`, error.message);
    }
  }

  console.log('\n========================================');
  console.log('📋 COMPTES DE TEST CRÉÉS');
  console.log('========================================');
  console.log('');
  console.log('🔑 Mot de passe commun: ' + TEST_PASSWORD);
  console.log('');
  console.log('📧 Comptes:');
  console.log('   • admin-free@budgetpro.fr  → Plan FREE (gratuit)');
  console.log('   • admin-plus@budgetpro.fr  → Plan PLUS (4.99€/mois)');
  console.log('   • admin-pro@budgetpro.fr   → Plan PRO (9.99€/mois)');
  console.log('');
  console.log('⚠️  N\'oubliez pas de supprimer ces comptes après les tests !');
  console.log('   Exécutez: node prisma/delete-test-accounts.js');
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
