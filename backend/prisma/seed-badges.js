import { PrismaClient } from '@prisma/client';
import { BADGE_DEFINITIONS } from '../src/lib/gamification/badgeCatalog.js';

const prisma = new PrismaClient();

async function run() {
  let upserts = 0;
  for (const badge of BADGE_DEFINITIONS) {
    await prisma.badge.upsert({
      where: { slug: badge.slug },
      update: {
        title: badge.title,
        description: badge.description,
        iconKey: badge.icon_key,
        ruleKey: badge.rule_key,
        rarity: badge.rarity,
        category: badge.category,
        sortOrder: badge.sort_order,
      },
      create: {
        slug: badge.slug,
        title: badge.title,
        description: badge.description,
        iconKey: badge.icon_key,
        ruleKey: badge.rule_key,
        rarity: badge.rarity,
        category: badge.category,
        sortOrder: badge.sort_order,
      },
    });
    upserts += 1;
  }

  console.log(`[seed-badges] ${upserts} badges synchronises.`);
}

run()
  .catch((error) => {
    console.error('[seed-badges] echec:', error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
