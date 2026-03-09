-- Align subscriptions table with paywall model (essential/pro + active status checks)
ALTER TABLE "subscriptions"
  ADD COLUMN IF NOT EXISTS "legacyFreeUser" BOOLEAN NOT NULL DEFAULT false;

ALTER TABLE "subscriptions"
  ALTER COLUMN "stripeSubscriptionId" DROP NOT NULL,
  ALTER COLUMN "stripePriceId" DROP NOT NULL,
  ALTER COLUMN "stripeProductId" DROP NOT NULL;

-- Normalize historical status values
UPDATE "subscriptions"
SET "status" = 'cancelled'
WHERE "status" = 'canceled';

-- NOTE:
-- Legacy plan values (free/pro/enterprise) are intentionally preserved for compatibility
-- with existing dashboard feature checks. Canonical mapping to essential/pro is handled
-- at the application layer (paywall hook + gate) until a full migration is completed.

-- RLS policy (Supabase-compatible): user can only read/write their own subscription row.
ALTER TABLE "subscriptions" ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "subscriptions_owner_select" ON "subscriptions";
CREATE POLICY "subscriptions_owner_select"
ON "subscriptions"
FOR SELECT
USING ("userId" = auth.uid()::text);

DROP POLICY IF EXISTS "subscriptions_owner_modify" ON "subscriptions";
CREATE POLICY "subscriptions_owner_modify"
ON "subscriptions"
FOR ALL
USING ("userId" = auth.uid()::text)
WITH CHECK ("userId" = auth.uid()::text);
