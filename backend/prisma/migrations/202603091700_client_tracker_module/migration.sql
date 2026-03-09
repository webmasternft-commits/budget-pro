CREATE TABLE IF NOT EXISTS "clients" (
  "id" TEXT NOT NULL,
  "user_id" TEXT NOT NULL,
  "name" TEXT NOT NULL,
  "sector" TEXT,
  "type" TEXT NOT NULL,
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "clients_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "clients_type_check" CHECK ("type" IN ('recurrent', 'ponctuel'))
);

CREATE TABLE IF NOT EXISTS "invoices" (
  "id" TEXT NOT NULL,
  "user_id" TEXT NOT NULL,
  "client_id" TEXT NOT NULL,
  "amount" DOUBLE PRECISION NOT NULL,
  "status" TEXT NOT NULL,
  "issued_at" TIMESTAMP(3) NOT NULL,
  "paid_at" TIMESTAMP(3),
  "due_at" TIMESTAMP(3),
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "invoices_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "invoices_amount_check" CHECK ("amount" >= 0),
  CONSTRAINT "invoices_status_check" CHECK ("status" IN ('draft', 'sent', 'paid', 'overdue'))
);

CREATE INDEX IF NOT EXISTS "clients_user_id_idx" ON "clients"("user_id");
CREATE INDEX IF NOT EXISTS "clients_user_id_type_idx" ON "clients"("user_id", "type");

CREATE INDEX IF NOT EXISTS "invoices_user_id_status_idx" ON "invoices"("user_id", "status");
CREATE INDEX IF NOT EXISTS "invoices_client_id_status_idx" ON "invoices"("client_id", "status");
CREATE INDEX IF NOT EXISTS "invoices_user_id_issued_at_idx" ON "invoices"("user_id", "issued_at");

ALTER TABLE "clients"
ADD CONSTRAINT "clients_user_id_fkey"
FOREIGN KEY ("user_id") REFERENCES "users"("id")
ON DELETE CASCADE
ON UPDATE CASCADE;

ALTER TABLE "invoices"
ADD CONSTRAINT "invoices_user_id_fkey"
FOREIGN KEY ("user_id") REFERENCES "users"("id")
ON DELETE CASCADE
ON UPDATE CASCADE;

ALTER TABLE "invoices"
ADD CONSTRAINT "invoices_client_id_fkey"
FOREIGN KEY ("client_id") REFERENCES "clients"("id")
ON DELETE CASCADE
ON UPDATE CASCADE;

ALTER TABLE "clients" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "invoices" ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "clients_owner_select" ON "clients";
CREATE POLICY "clients_owner_select"
ON "clients"
FOR SELECT
USING ("user_id" = auth.uid()::text);

DROP POLICY IF EXISTS "clients_owner_modify" ON "clients";
CREATE POLICY "clients_owner_modify"
ON "clients"
FOR ALL
USING ("user_id" = auth.uid()::text)
WITH CHECK ("user_id" = auth.uid()::text);

DROP POLICY IF EXISTS "invoices_owner_select" ON "invoices";
CREATE POLICY "invoices_owner_select"
ON "invoices"
FOR SELECT
USING ("user_id" = auth.uid()::text);

DROP POLICY IF EXISTS "invoices_owner_modify" ON "invoices";
CREATE POLICY "invoices_owner_modify"
ON "invoices"
FOR ALL
USING ("user_id" = auth.uid()::text)
WITH CHECK ("user_id" = auth.uid()::text);
