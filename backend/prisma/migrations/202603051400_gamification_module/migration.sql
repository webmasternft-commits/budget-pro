-- CreateTable
CREATE TABLE "badges" (
    "id" TEXT NOT NULL,
    "slug" VARCHAR(50) NOT NULL,
    "title" VARCHAR(100) NOT NULL,
    "description" TEXT NOT NULL,
    "iconKey" VARCHAR(50) NOT NULL,
    "ruleKey" VARCHAR(50) NOT NULL,
    "rarity" VARCHAR(20) NOT NULL DEFAULT 'common',
    "category" VARCHAR(30) NOT NULL,
    "sortOrder" SMALLINT NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "badges_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "user_badges" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "badgeId" TEXT NOT NULL,
    "earnedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "period" VARCHAR(7),
    CONSTRAINT "user_badges_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "user_missions" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "week" VARCHAR(8) NOT NULL,
    "slug" VARCHAR(50) NOT NULL,
    "title" VARCHAR(150) NOT NULL,
    "description" TEXT,
    "target" JSONB NOT NULL,
    "progress" JSONB NOT NULL DEFAULT '{}',
    "status" VARCHAR(20) NOT NULL DEFAULT 'active',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "completedAt" TIMESTAMP(3),
    CONSTRAINT "user_missions_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "badges_slug_key" ON "badges"("slug");
CREATE UNIQUE INDEX "badges_ruleKey_key" ON "badges"("ruleKey");
CREATE INDEX "badges_category_idx" ON "badges"("category");

-- CreateIndex
CREATE UNIQUE INDEX "user_badges_userId_badgeId_key" ON "user_badges"("userId", "badgeId");
CREATE INDEX "user_badges_userId_earnedAt_idx" ON "user_badges"("userId", "earnedAt");

-- CreateIndex
CREATE UNIQUE INDEX "user_missions_userId_week_slug_key" ON "user_missions"("userId", "week", "slug");
CREATE INDEX "user_missions_userId_week_idx" ON "user_missions"("userId", "week");
CREATE INDEX "user_missions_userId_status_idx" ON "user_missions"("userId", "status");

-- AddForeignKey
ALTER TABLE "user_badges" ADD CONSTRAINT "user_badges_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "user_badges" ADD CONSTRAINT "user_badges_badgeId_fkey" FOREIGN KEY ("badgeId") REFERENCES "badges"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "user_missions" ADD CONSTRAINT "user_missions_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- Seed badges (idempotent)
INSERT INTO "badges" ("id","slug","title","description","iconKey","ruleKey","rarity","category","sortOrder")
VALUES
('d0a1b0f1-0001-4f10-9001-000000000001','premier-mois-positif','Premier mois positif','Votre cashflow est positif pour la première fois.','badge-first-positive','first_positive_month','common','cashflow',1),
('d0a1b0f1-0001-4f10-9001-000000000002','cashflow-fort','Cashflow solide','Vous dépassez 20% de cashflow positif ce mois-ci.','badge-strong-cashflow','strong_cashflow','uncommon','cashflow',2),
('d0a1b0f1-0001-4f10-9001-000000000003','epargne-1000','Cap des 1 000 EUR','Votre épargne atteint au moins 1 000 EUR.','badge-savings-1000','savings_1000','common','savings',3),
('d0a1b0f1-0001-4f10-9001-000000000004','epargne-3-mois','3 mois de réserve','Vous couvrez 3 mois de dépenses avec votre épargne.','badge-savings-3m','savings_3_months','uncommon','savings',4),
('d0a1b0f1-0001-4f10-9001-000000000005','epargne-6-mois','6 mois de réserve','Vous couvrez 6 mois de dépenses avec votre épargne.','badge-savings-6m','savings_6_months','rare','savings',5),
('d0a1b0f1-0001-4f10-9001-000000000006','dette-saine','Dette sous contrôle','Votre ratio de dette mensuelle est sain.','badge-healthy-debt','healthy_debt','uncommon','debt',6),
('d0a1b0f1-0001-4f10-9001-000000000007','zero-dette','Libre de toute dette','Votre dette est totalement remboursée.','badge-zero-debt','zero_debt','rare','debt',7),
('d0a1b0f1-0001-4f10-9001-000000000008','budget-stable','Budget régulier','Vos dépenses restent stables sur la durée.','badge-stable-budget','stable_budget','uncommon','stability',8),
('d0a1b0f1-0001-4f10-9001-000000000009','progression-5','+5 en un mois','Votre score progresse de 5 points ou plus.','badge-score-up-5','score_up_5','common','progression',9),
('d0a1b0f1-0001-4f10-9001-000000000010','progression-15','+15 en un mois','Votre score progresse de 15 points ou plus.','badge-score-up-15','score_up_15','rare','progression',10),
('d0a1b0f1-0001-4f10-9001-000000000011','gap-reduit','Écart réduit','Votre potentiel d''économie a baissé: vos actions portent leurs fruits.','badge-gap-reduced','gap_reduced','uncommon','progression',11),
('d0a1b0f1-0001-4f10-9001-000000000012','premiere-mission','Première mission accomplie','Vous avez terminé votre première mission hebdomadaire.','badge-first-mission','first_mission','common','engagement',12),
('d0a1b0f1-0001-4f10-9001-000000000013','streak-4-missions','4 semaines d''affilée','Vous avez complété au moins une mission pendant 4 semaines consécutives.','badge-streak-4','mission_streak_4','rare','engagement',13),
('d0a1b0f1-0001-4f10-9001-000000000014','niveau-strategist','Stratège','Vous atteignez le niveau Strategist.','badge-level-strategist','level_strategist','epic','progression',14),
('d0a1b0f1-0001-4f10-9001-000000000015','niveau-master','Maître Tigre','Vous atteignez le niveau Master.','badge-level-master','level_master','legendary','progression',15)
ON CONFLICT ("slug") DO UPDATE SET
"title" = EXCLUDED."title",
"description" = EXCLUDED."description",
"iconKey" = EXCLUDED."iconKey",
"ruleKey" = EXCLUDED."ruleKey",
"rarity" = EXCLUDED."rarity",
"category" = EXCLUDED."category",
"sortOrder" = EXCLUDED."sortOrder";
