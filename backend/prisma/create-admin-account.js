import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('👤 Création du compte administrateur Pro...\n');
  
  const email = process.env.SEED_ACCOUNT_EMAIL;
  const plainPassword = process.env.SEED_ACCOUNT_PASSWORD;

  if (!email || !plainPassword) {
    console.error('❌ Définissez SEED_ACCOUNT_EMAIL et SEED_ACCOUNT_PASSWORD avant de lancer ce script.');
    process.exit(1);
  }
  
  // Vérifier si le compte existe déjà
  const existingUser = await prisma.user.findUnique({
    where: { email }
  });
  
  if (existingUser) {
    console.log('⚠️  Le compte existe déjà. Mise à jour vers Pro...');
    
    // Supprimer l'ancienne subscription si elle existe
    await prisma.subscription.deleteMany({
      where: { userId: existingUser.id }
    });
    
    // Créer la nouvelle subscription Pro
    await prisma.subscription.create({
      data: {
        userId: existingUser.id,
        stripeSubscriptionId: 'sub_admin_pro_' + Date.now(),
        stripePriceId: 'price_1SxW89EUgsgx33NQY7X5KRN7',
        stripeProductId: 'prod_TvMr18nR7HGnv6',
        status: 'active',
        plan: 'pro',
        currentPeriodStart: new Date(),
        currentPeriodEnd: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000), // +1 an
        cancelAtPeriodEnd: false
      }
    });
    
    console.log('✅ Compte mis à jour vers Pro !');
  } else {
    // Hash du mot de passe
    const password = await bcrypt.hash(plainPassword, 12);
    
    // Créer le compte avec subscription Pro
    const user = await prisma.user.create({
      data: {
        email: email,
        password: password,
        firstName: 'Admin',
        lastName: 'BudgetPro',
        subscription: {
          create: {
            stripeSubscriptionId: 'sub_admin_pro_' + Date.now(),
            stripePriceId: 'price_1SxW89EUgsgx33NQY7X5KRN7',
            stripeProductId: 'prod_TvMr18nR7HGnv6',
            status: 'active',
            plan: 'pro',
            currentPeriodStart: new Date(),
            currentPeriodEnd: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000), // +1 an
            cancelAtPeriodEnd: false
          }
        },
        budgets: {
          create: {
            month: 'Février',
            year: 2026,
            data: {
              revenus: [
                { type: 'Salaire', prevu: 3500, reel: 3500 },
                { type: 'Freelance', prevu: 500, reel: 600 }
              ],
              depensesFixes: [
                { facture: 'Loyer', prevu: 900, reel: 900 },
                { facture: 'Électricité', prevu: 80, reel: 75 },
                { facture: 'Internet', prevu: 40, reel: 40 },
                { facture: 'Assurance', prevu: 100, reel: 100 }
              ],
              depensesVariables: [
                { achat: 'Courses', prevu: 500, reel: 450 },
                { achat: 'Restaurants', prevu: 150, reel: 120 },
                { achat: 'Transport', prevu: 100, reel: 90 },
                { achat: 'Loisirs', prevu: 150, reel: 100 }
              ],
              epargne: [
                { type: 'Livret A', prevu: 400, reel: 400 },
                { type: 'PEA', prevu: 200, reel: 200 }
              ]
            }
          }
        }
      }
    });
    
    console.log('✅ Compte créé avec succès !');
  }
  
  console.log('\n========================================');
  console.log('👑 COMPTE ADMINISTRATEUR PRO');
  console.log('========================================');
  console.log(`   Email: ${email}`);
  console.log('   Mot de passe: (celui fourni via SEED_ACCOUNT_PASSWORD)');
  console.log('   Plan: Pro (actif 1 an)');
  console.log('   Accès: Toutes les fonctionnalités');
  console.log('========================================\n');
}

main()
  .catch((e) => {
    console.error('❌ Erreur:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
