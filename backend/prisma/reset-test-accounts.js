import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🗑️  Suppression des anciens comptes de test...');
  
  // Supprimer les anciens comptes de test
  const deletedUsers = await prisma.user.deleteMany({
    where: {
      email: {
        in: [
          'test.gratuit@budgetpro.fr',
          'test.pro@budgetpro.fr',
          'test.business@budgetpro.fr',
          'free@test.com',
          'pro@test.com',
          'business@test.com',
          'gratuit@budgetpro.fr',
          'pro@budgetpro.fr'
        ]
      }
    }
  });
  
  console.log(`✅ ${deletedUsers.count} compte(s) supprimé(s)`);
  
  // Hash du mot de passe
  const password = await bcrypt.hash('Test123!', 10);
  
  console.log('\n📝 Création des nouveaux comptes de test...\n');
  
  // Compte Gratuit (pas de subscription = plan free)
  const userFree = await prisma.user.create({
    data: {
      email: 'gratuit@budgetpro.fr',
      password: password,
      firstName: 'Utilisateur',
      lastName: 'Gratuit',
      budgets: {
        create: {
          month: 'Février',
          year: 2026,
          data: {
            revenus: [
              { type: 'Salaire', prevu: 2000, reel: 2000 }
            ],
            depensesFixes: [
              { facture: 'Loyer', prevu: 800, reel: 800 },
              { facture: 'Électricité', prevu: 80, reel: 75 },
              { facture: 'Internet', prevu: 40, reel: 40 }
            ],
            depensesVariables: [
              { achat: 'Courses', prevu: 400, reel: 350 },
              { achat: 'Transport', prevu: 100, reel: 90 }
            ],
            epargne: [
              { type: 'Livret A', prevu: 200, reel: 150 }
            ]
          }
        }
      }
    }
  });
  
  console.log('✅ Compte GRATUIT créé:');
  console.log('   Email: gratuit@budgetpro.fr');
  console.log('   Mot de passe: Test123!');
  console.log('   Plan: free (pas de subscription = gratuit)');
  
  // Compte Pro avec subscription active
  const userPro = await prisma.user.create({
    data: {
      email: 'pro@budgetpro.fr',
      password: password,
      firstName: 'Utilisateur',
      lastName: 'Pro',
      subscription: {
        create: {
          stripeSubscriptionId: 'sub_test_pro_' + Date.now(),
          stripePriceId: 'price_pro_monthly',
          stripeProductId: 'prod_pro',
          status: 'active',
          plan: 'pro',
          currentPeriodStart: new Date(),
          currentPeriodEnd: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // +30 jours
          cancelAtPeriodEnd: false
        }
      },
      budgets: {
        create: [
          {
            month: 'Janvier',
            year: 2026,
            data: {
              revenus: [
                { type: 'Salaire', prevu: 4500, reel: 4500 },
                { type: 'Freelance', prevu: 1000, reel: 1200 }
              ],
              depensesFixes: [
                { facture: 'Loyer', prevu: 1200, reel: 1200 },
                { facture: 'Électricité', prevu: 120, reel: 115 },
                { facture: 'Internet + Mobile', prevu: 80, reel: 80 },
                { facture: 'Assurance', prevu: 150, reel: 150 },
                { facture: 'Abonnements', prevu: 50, reel: 45 }
              ],
              depensesVariables: [
                { achat: 'Courses', prevu: 600, reel: 580 },
                { achat: 'Restaurants', prevu: 200, reel: 250 },
                { achat: 'Transport', prevu: 150, reel: 140 },
                { achat: 'Loisirs', prevu: 200, reel: 180 },
                { achat: 'Shopping', prevu: 150, reel: 200 }
              ],
              epargne: [
                { type: 'Livret A', prevu: 500, reel: 500 },
                { type: 'PEA', prevu: 300, reel: 300 },
                { type: 'Assurance Vie', prevu: 200, reel: 200 }
              ]
            }
          },
          {
            month: 'Février',
            year: 2026,
            data: {
              revenus: [
                { type: 'Salaire', prevu: 4500, reel: 4500 },
                { type: 'Freelance', prevu: 1000, reel: 800 },
                { type: 'Dividendes', prevu: 0, reel: 150 }
              ],
              depensesFixes: [
                { facture: 'Loyer', prevu: 1200, reel: 1200 },
                { facture: 'Électricité', prevu: 120, reel: 130 },
                { facture: 'Internet + Mobile', prevu: 80, reel: 80 },
                { facture: 'Assurance', prevu: 150, reel: 150 },
                { facture: 'Abonnements', prevu: 50, reel: 50 }
              ],
              depensesVariables: [
                { achat: 'Courses', prevu: 600, reel: 550 },
                { achat: 'Restaurants', prevu: 200, reel: 180 },
                { achat: 'Transport', prevu: 150, reel: 160 },
                { achat: 'Loisirs', prevu: 200, reel: 220 },
                { achat: 'Shopping', prevu: 150, reel: 100 }
              ],
              epargne: [
                { type: 'Livret A', prevu: 500, reel: 500 },
                { type: 'PEA', prevu: 300, reel: 400 },
                { type: 'Assurance Vie', prevu: 200, reel: 200 }
              ]
            }
          },
          {
            month: 'Mars',
            year: 2026,
            data: {
              revenus: [
                { type: 'Salaire', prevu: 4500, reel: 0 },
                { type: 'Freelance', prevu: 1500, reel: 0 }
              ],
              depensesFixes: [
                { facture: 'Loyer', prevu: 1200, reel: 0 },
                { facture: 'Électricité', prevu: 100, reel: 0 },
                { facture: 'Internet + Mobile', prevu: 80, reel: 0 },
                { facture: 'Assurance', prevu: 150, reel: 0 }
              ],
              depensesVariables: [
                { achat: 'Courses', prevu: 600, reel: 0 },
                { achat: 'Restaurants', prevu: 150, reel: 0 },
                { achat: 'Transport', prevu: 150, reel: 0 }
              ],
              epargne: [
                { type: 'Livret A', prevu: 600, reel: 0 },
                { type: 'PEA', prevu: 400, reel: 0 }
              ]
            }
          }
        ]
      }
    }
  });
  
  console.log('\n✅ Compte PRO créé:');
  console.log('   Email: pro@budgetpro.fr');
  console.log('   Mot de passe: Test123!');
  console.log('   Plan: pro (subscription active)');
  
  console.log('\n========================================');
  console.log('📋 RÉSUMÉ DES COMPTES DE TEST');
  console.log('========================================');
  console.log('\n🆓 COMPTE GRATUIT:');
  console.log('   Email: gratuit@budgetpro.fr');
  console.log('   Mot de passe: Test123!');
  console.log('   Limites: 1 budget, 5 catégories, historique 3 mois');
  console.log('   Features: Export PDF, graphiques de base');
  
  console.log('\n👑 COMPTE PRO (9.90€/mois):');
  console.log('   Email: pro@budgetpro.fr');
  console.log('   Mot de passe: Test123!');
  console.log('   Limites: Tout illimité');
  console.log('   Features: Exports PDF/Excel/CSV, graphiques avancés,');
  console.log('             analyses, prévisions, support prioritaire');
  console.log('   Budgets: 3 (Janvier, Février, Mars 2026)');
  console.log('\n========================================\n');
}

main()
  .catch((e) => {
    console.error('❌ Erreur:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
