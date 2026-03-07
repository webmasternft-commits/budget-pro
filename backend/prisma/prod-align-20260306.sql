-- Production schema alignment for existing non-empty database.
-- Goal: make DB match Prisma migrations before baselining migrate history.

-- users onboarding fields
ALTER TABLE "users"
  ADD COLUMN IF NOT EXISTS "onboardingCompleted" BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS "onboardingCompletedAt" TIMESTAMP(3),
  ADD COLUMN IF NOT EXISTS "professionalStatus" TEXT,
  ADD COLUMN IF NOT EXISTS "activityType" TEXT,
  ADD COLUMN IF NOT EXISTS "monthlyIncome" DOUBLE PRECISION,
  ADD COLUMN IF NOT EXISTS "savingsGoalMonthly" DOUBLE PRECISION,
  ADD COLUMN IF NOT EXISTS "savingsGoalType" TEXT;

-- users score fields
ALTER TABLE "users"
  ADD COLUMN IF NOT EXISTS "savingsBalance" DOUBLE PRECISION DEFAULT 0,
  ADD COLUMN IF NOT EXISTS "debtTotal" DOUBLE PRECISION DEFAULT 0,
  ADD COLUMN IF NOT EXISTS "debtMonthlyPayment" DOUBLE PRECISION DEFAULT 0;

CREATE INDEX IF NOT EXISTS "users_trialEndsAt_idx" ON "users"("trialEndsAt");
CREATE INDEX IF NOT EXISTS "users_emailVerified_idx" ON "users"("emailVerified");

-- financial_scores
CREATE TABLE IF NOT EXISTS "financial_scores" (
  "id" TEXT NOT NULL,
  "userId" TEXT NOT NULL,
  "period" VARCHAR(7) NOT NULL,
  "scoreTotal" INTEGER NOT NULL,
  "subscores" JSONB NOT NULL,
  "metrics" JSONB NOT NULL,
  "levelName" VARCHAR(20) NOT NULL,
  "levelNumber" SMALLINT NOT NULL,
  "explanations" TEXT[] DEFAULT ARRAY[]::TEXT[],
  "gapData" JSONB,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "financial_scores_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX IF NOT EXISTS "financial_scores_userId_period_key" ON "financial_scores"("userId", "period");
CREATE INDEX IF NOT EXISTS "financial_scores_userId_createdAt_idx" ON "financial_scores"("userId", "createdAt" DESC);

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'financial_scores_userId_fkey'
  ) THEN
    ALTER TABLE "financial_scores"
      ADD CONSTRAINT "financial_scores_userId_fkey"
      FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
  END IF;
END $$;

-- badges
CREATE TABLE IF NOT EXISTS "badges" (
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
CREATE UNIQUE INDEX IF NOT EXISTS "badges_slug_key" ON "badges"("slug");
CREATE UNIQUE INDEX IF NOT EXISTS "badges_ruleKey_key" ON "badges"("ruleKey");
CREATE INDEX IF NOT EXISTS "badges_category_idx" ON "badges"("category");

-- user_badges
CREATE TABLE IF NOT EXISTS "user_badges" (
  "id" TEXT NOT NULL,
  "userId" TEXT NOT NULL,
  "badgeId" TEXT NOT NULL,
  "earnedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "period" VARCHAR(7),
  CONSTRAINT "user_badges_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX IF NOT EXISTS "user_badges_userId_badgeId_key" ON "user_badges"("userId", "badgeId");
CREATE INDEX IF NOT EXISTS "user_badges_userId_earnedAt_idx" ON "user_badges"("userId", "earnedAt");

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'user_badges_userId_fkey'
  ) THEN
    ALTER TABLE "user_badges"
      ADD CONSTRAINT "user_badges_userId_fkey"
      FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
  END IF;
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'user_badges_badgeId_fkey'
  ) THEN
    ALTER TABLE "user_badges"
      ADD CONSTRAINT "user_badges_badgeId_fkey"
      FOREIGN KEY ("badgeId") REFERENCES "badges"("id") ON DELETE CASCADE ON UPDATE CASCADE;
  END IF;
END $$;

-- user_missions
CREATE TABLE IF NOT EXISTS "user_missions" (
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
CREATE UNIQUE INDEX IF NOT EXISTS "user_missions_userId_week_slug_key" ON "user_missions"("userId", "week", "slug");
CREATE INDEX IF NOT EXISTS "user_missions_userId_week_idx" ON "user_missions"("userId", "week");
CREATE INDEX IF NOT EXISTS "user_missions_userId_status_idx" ON "user_missions"("userId", "status");

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'user_missions_userId_fkey'
  ) THEN
    ALTER TABLE "user_missions"
      ADD CONSTRAINT "user_missions_userId_fkey"
      FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
  END IF;
END $$;

-- user_streaks
CREATE TABLE IF NOT EXISTS "user_streaks" (
  "id" TEXT NOT NULL,
  "userId" TEXT NOT NULL,
  "dailyCurrent" SMALLINT NOT NULL DEFAULT 0,
  "dailyBest" SMALLINT NOT NULL DEFAULT 0,
  "dailyLastDate" VARCHAR(10),
  "weeklyCurrent" SMALLINT NOT NULL DEFAULT 0,
  "weeklyBest" SMALLINT NOT NULL DEFAULT 0,
  "weeklyLastWeek" VARCHAR(8),
  "timezone" VARCHAR(50) NOT NULL DEFAULT 'Europe/Paris',
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "user_streaks_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX IF NOT EXISTS "user_streaks_userId_key" ON "user_streaks"("userId");

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'user_streaks_userId_fkey'
  ) THEN
    ALTER TABLE "user_streaks"
      ADD CONSTRAINT "user_streaks_userId_fkey"
      FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
  END IF;
END $$;

-- coach_reports
CREATE TABLE IF NOT EXISTS "coach_reports" (
  "id" TEXT NOT NULL,
  "userId" TEXT,
  "inputHash" VARCHAR(64) NOT NULL,
  "output" JSONB NOT NULL,
  "source" VARCHAR(20) NOT NULL,
  "model" VARCHAR(50),
  "tokensUsed" INTEGER,
  "generationMs" INTEGER,
  "requestIpHash" VARCHAR(64),
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "coach_reports_pkey" PRIMARY KEY ("id")
);
CREATE INDEX IF NOT EXISTS "coach_reports_userId_inputHash_idx" ON "coach_reports"("userId", "inputHash");
CREATE INDEX IF NOT EXISTS "coach_reports_userId_createdAt_idx" ON "coach_reports"("userId", "createdAt" DESC);
CREATE INDEX IF NOT EXISTS "coach_reports_requestIpHash_createdAt_idx" ON "coach_reports"("requestIpHash", "createdAt" DESC);

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'coach_reports_userId_fkey'
  ) THEN
    ALTER TABLE "coach_reports"
      ADD CONSTRAINT "coach_reports_userId_fkey"
      FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;
  END IF;
END $$;
