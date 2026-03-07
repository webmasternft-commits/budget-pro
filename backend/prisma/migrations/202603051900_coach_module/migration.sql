-- CreateTable
CREATE TABLE "coach_reports" (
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

-- CreateIndex
CREATE INDEX "coach_reports_userId_inputHash_idx" ON "coach_reports"("userId", "inputHash");
CREATE INDEX "coach_reports_userId_createdAt_idx" ON "coach_reports"("userId", "createdAt" DESC);
CREATE INDEX "coach_reports_requestIpHash_createdAt_idx" ON "coach_reports"("requestIpHash", "createdAt" DESC);

-- AddForeignKey
ALTER TABLE "coach_reports" ADD CONSTRAINT "coach_reports_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;
