import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  const email = 'poucebleu75@gmail.com';
  const plainPassword = '***SECRET-SUPPRIME***';
  
  console.log('🔧 Mise à jour du mot de passe...\n');
  
  // Hash du nouveau mot de passe
  const hashedPassword = await bcrypt.hash(plainPassword, 12);
  
  // Mettre à jour le mot de passe
  await prisma.user.update({
    where: { email },
    data: { password: hashedPassword }
  });
  
  console.log('✅ Mot de passe mis à jour avec succès !');
  console.log('\n========================================');
  console.log('🏢 COMPTE ENTREPRISE');
  console.log('========================================');
  console.log(`   Email: ${email}`);
  console.log(`   Mot de passe: ${plainPassword}`);
  console.log('========================================\n');
  
  // Vérification
  const user = await prisma.user.findUnique({ where: { email } });
  const passwordMatch = await bcrypt.compare(plainPassword, user.password);
  console.log('🔐 Vérification:', passwordMatch ? '✅ OK' : '❌ ÉCHEC');
}

main()
  .catch((e) => {
    console.error('❌ Erreur:', e);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
