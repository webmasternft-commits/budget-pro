-- AlterTable
ALTER TABLE "users"
ADD COLUMN "savingsBalance" DOUBLE PRECISION DEFAULT 0,
ADD COLUMN "debtTotal" DOUBLE PRECISION DEFAULT 0,
ADD COLUMN "debtMonthlyPayment" DOUBLE PRECISION DEFAULT 0;

-- CreateTable
CREATE TABLE "financial_scores" (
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

-- CreateIndex
CREATE UNIQUE INDEX "financial_scores_userId_period_key" ON "financial_scores"("userId", "period");

-- CreateIndex
CREATE INDEX "financial_scores_userId_createdAt_idx" ON "financial_scores"("userId", "createdAt" DESC);

-- AddForeignKey
ALTER TABLE "financial_scores" ADD CONSTRAINT "financial_scores_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
