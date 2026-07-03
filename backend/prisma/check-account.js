import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  const email = process.env.SEED_ACCOUNT_EMAIL;
  const plainPassword = process.env.SEED_ACCOUNT_PASSWORD;

  if (!email) {
    console.error('❌ Définissez SEED_ACCOUNT_EMAIL avant de lancer ce script.');
    process.exit(1);
  }

  console.log('🔍 Vérification du compte...\n');
  
  const user = await prisma.user.findUnique({
    where: { email },
    include: { subscription: true }
  });
  
  if (!user) {
    console.log('❌ Compte non trouvé !');
    return;
  }
  
  console.log('✅ Compte trouvé:');
  console.log('   ID:', user.id);
  console.log('   Email:', user.email);
  console.log('   Prénom:', user.firstName);
  console.log('   Nom:', user.lastName);
  
  // Vérifier le mot de passe (optionnel)
  if (plainPassword) {
    const passwordMatch = await bcrypt.compare(plainPassword, user.password);
    console.log('\n🔐 Vérification mot de passe:', passwordMatch ? '✅ OK' : '❌ INCORRECT');
  }
  
  if (user.subscription) {
    console.log('\n📋 Subscription:');
    console.log('   Plan:', user.subscription.plan);
    console.log('   Status:', user.subscription.status);
    console.log('   Fin période:', user.subscription.currentPeriodEnd);
  } else {
    console.log('\n⚠️ Pas de subscription trouvée');
  }
}

main()
  .catch((e) => {
    console.error('❌ Erreur:', e);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
