-- CreateTable
CREATE TABLE "user_streaks" (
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

-- CreateIndex
CREATE UNIQUE INDEX "user_streaks_userId_key" ON "user_streaks"("userId");

-- AddForeignKey
ALTER TABLE "user_streaks" ADD CONSTRAINT "user_streaks_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
