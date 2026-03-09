ALTER TABLE "freelance_profiles"
  ADD COLUMN IF NOT EXISTS "businessStartDate" TIMESTAMP(3),
  ADD COLUMN IF NOT EXISTS "urssafFrequency" TEXT,
  ADD COLUMN IF NOT EXISTS "vatLiable" BOOLEAN,
  ADD COLUMN IF NOT EXISTS "vatRegime" TEXT,
  ADD COLUMN IF NOT EXISTS "incomeTaxWithholding" BOOLEAN,
  ADD COLUMN IF NOT EXISTS "previousCfeAmount" DOUBLE PRECISION;

CREATE TABLE IF NOT EXISTS "charges_schedule" (
  "id" TEXT NOT NULL,
  "user_id" TEXT NOT NULL,
  "type" TEXT NOT NULL,
  "label" TEXT NOT NULL,
  "amount_estimated" DOUBLE PRECISION NOT NULL,
  "due_date" TIMESTAMP(3) NOT NULL,
  "status" TEXT NOT NULL DEFAULT 'pending',
  "paid_at" TIMESTAMP(3),
  "reminder_15_sent_at" TIMESTAMP(3),
  "reminder_3_sent_at" TIMESTAMP(3),
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "charges_schedule_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "charges_schedule_amount_check" CHECK ("amount_estimated" >= 0),
  CONSTRAINT "charges_schedule_status_check" CHECK ("status" IN ('pending', 'paid', 'overdue'))
);

CREATE INDEX IF NOT EXISTS "charges_schedule_user_id_due_date_idx"
  ON "charges_schedule"("user_id", "due_date");
CREATE INDEX IF NOT EXISTS "charges_schedule_user_id_status_due_date_idx"
  ON "charges_schedule"("user_id", "status", "due_date");

CREATE UNIQUE INDEX IF NOT EXISTS "charges_schedule_user_type_label_due_date_key"
  ON "charges_schedule"("user_id", "type", "label", "due_date");

ALTER TABLE "charges_schedule"
ADD CONSTRAINT "charges_schedule_user_id_fkey"
FOREIGN KEY ("user_id") REFERENCES "users"("id")
ON DELETE CASCADE
ON UPDATE CASCADE;

ALTER TABLE "charges_schedule" ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "charges_schedule_owner_select" ON "charges_schedule";
CREATE POLICY "charges_schedule_owner_select"
ON "charges_schedule"
FOR SELECT
USING ("user_id" = auth.uid()::text);

DROP POLICY IF EXISTS "charges_schedule_owner_modify" ON "charges_schedule";
CREATE POLICY "charges_schedule_owner_modify"
ON "charges_schedule"
FOR ALL
USING ("user_id" = auth.uid()::text)
WITH CHECK ("user_id" = auth.uid()::text);
