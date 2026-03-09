CREATE TABLE IF NOT EXISTS "freelance_profiles" (
  "id" TEXT NOT NULL,
  "userId" TEXT NOT NULL,
  "legalStatus" TEXT NOT NULL,
  "monthlyRevenue" DOUBLE PRECISION NOT NULL,
  "primaryGoal" TEXT NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "freelance_profiles_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX IF NOT EXISTS "freelance_profiles_userId_key"
ON "freelance_profiles"("userId");

CREATE INDEX IF NOT EXISTS "freelance_profiles_userId_idx"
ON "freelance_profiles"("userId");

ALTER TABLE "freelance_profiles"
ADD CONSTRAINT "freelance_profiles_userId_fkey"
FOREIGN KEY ("userId") REFERENCES "users"("id")
ON DELETE CASCADE
ON UPDATE CASCADE;
