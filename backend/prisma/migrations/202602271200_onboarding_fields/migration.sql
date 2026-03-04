-- Align production schema with onboarding fields used by the API.
-- Idempotent SQL so it can be executed safely on environments already updated.

ALTER TABLE "users"
  ADD COLUMN IF NOT EXISTS "onboardingCompleted" BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS "onboardingCompletedAt" TIMESTAMP(3),
  ADD COLUMN IF NOT EXISTS "professionalStatus" TEXT,
  ADD COLUMN IF NOT EXISTS "activityType" TEXT,
  ADD COLUMN IF NOT EXISTS "monthlyIncome" DOUBLE PRECISION,
  ADD COLUMN IF NOT EXISTS "savingsGoalMonthly" DOUBLE PRECISION,
  ADD COLUMN IF NOT EXISTS "savingsGoalType" TEXT;

CREATE INDEX IF NOT EXISTS "users_trialEndsAt_idx" ON "users"("trialEndsAt");
CREATE INDEX IF NOT EXISTS "users_emailVerified_idx" ON "users"("emailVerified");
