import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🏢 Création du compte Entreprise...\n');
  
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
    console.log('⚠️  Le compte existe déjà. Mise à jour vers Entreprise...');
    
    // Supprimer l'ancienne subscription si elle existe
    await prisma.subscription.deleteMany({
      where: { userId: existingUser.id }
    });
    
    // Créer la nouvelle subscription Entreprise
    await prisma.subscription.create({
      data: {
        userId: existingUser.id,
        stripeSubscriptionId: 'sub_enterprise_' + Date.now(),
        stripePriceId: 'price_enterprise_monthly', // À remplacer par le vrai ID Stripe
        stripeProductId: 'prod_enterprise',
        status: 'active',
        plan: 'enterprise',
        currentPeriodStart: new Date(),
        currentPeriodEnd: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000), // +1 an
        cancelAtPeriodEnd: false
      }
    });
    
    console.log('✅ Compte mis à jour vers Entreprise !');
  } else {
    // Hash du mot de passe
    const password = await bcrypt.hash(plainPassword, 12);
    
    // Créer le compte avec subscription Entreprise
    const user = await prisma.user.create({
      data: {
        email: email,
        password: password,
        firstName: 'Pouce',
        lastName: 'Bleu',
        subscription: {
          create: {
            stripeSubscriptionId: 'sub_enterprise_' + Date.now(),
            stripePriceId: 'price_enterprise_monthly',
            stripeProductId: 'prod_enterprise',
            status: 'active',
            plan: 'enterprise',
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
                { type: 'Prestations', prevu: 5000, reel: 4800 },
                { type: 'Consulting', prevu: 2000, reel: 2500 }
              ],
              depensesFixes: [
                { facture: 'Loyer bureau', prevu: 600, reel: 600 },
                { facture: 'Assurance RC Pro', prevu: 150, reel: 150 },
                { facture: 'Logiciels/Abonnements', prevu: 200, reel: 180 },
                { facture: 'Comptable', prevu: 100, reel: 100 }
              ],
              depensesVariables: [
                { achat: 'Déplacements pro', prevu: 300, reel: 250 },
                { achat: 'Repas affaires', prevu: 200, reel: 180 },
                { achat: 'Matériel', prevu: 150, reel: 100 },
                { achat: 'Marketing', prevu: 100, reel: 80 }
              ],
              epargne: [
                { type: 'Provision charges', prevu: 1500, reel: 1500 },
                { type: 'Épargne pro', prevu: 500, reel: 500 }
              ]
            }
          }
        }
      }
    });
    
    console.log('✅ Compte Entreprise créé avec succès !');
  }
  
  console.log('\n========================================');
  console.log('🏢 COMPTE ENTREPRISE');
  console.log('========================================');
  console.log(`   Email: ${email}`);
  console.log('   Mot de passe: (celui fourni via SEED_ACCOUNT_PASSWORD)');
  console.log('   Plan: Entreprise (actif 1 an)');
  console.log('   Accès: Toutes les fonctionnalités Pro + Entreprise');
  console.log('========================================');
  console.log('\nFonctionnalités Entreprise disponibles:');
  console.log('   ✓ Multi-portefeuilles (perso/pro)');
  console.log('   ✓ Suivi Chiffre d\'Affaires');
  console.log('   ✓ Gestion des factures');
  console.log('   ✓ Calculateur charges URSSAF');
  console.log('   ✓ Rappels déclarations fiscales');
  console.log('   ✓ Notes de frais');
  console.log('   ✓ Rapports financiers PDF');
  console.log('   ✓ Partage comptable (2 accès)');
  console.log('   ✓ Historique 10 ans');
  console.log('   ✓ Support téléphonique');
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
