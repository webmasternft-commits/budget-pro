CREATE TABLE IF NOT EXISTS "gamification" (
  "id" TEXT NOT NULL,
  "user_id" TEXT NOT NULL,
  "badges" JSONB NOT NULL DEFAULT '{}',
  "xp_total" INTEGER NOT NULL DEFAULT 0,
  "level" VARCHAR(60) NOT NULL DEFAULT 'Tigre Debutant',
  "streaks" JSONB NOT NULL DEFAULT '{}',
  "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "gamification_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX IF NOT EXISTS "gamification_user_id_key" ON "gamification"("user_id");

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM information_schema.table_constraints
    WHERE constraint_name = 'gamification_user_id_fkey'
      AND table_name = 'gamification'
  ) THEN
    ALTER TABLE "gamification"
      ADD CONSTRAINT "gamification_user_id_fkey"
      FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
  END IF;
END $$;
