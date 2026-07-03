-- Freelance pivot schema migration (Supabase/Postgres)
-- Safe/idempotent migration: creates missing structures and adapts legacy columns when possible.

CREATE EXTENSION IF NOT EXISTS pgcrypto;

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'legal_status_enum') THEN
    CREATE TYPE legal_status_enum AS ENUM ('micro_bic', 'micro_bnc', 'eurl_is', 'eurl_ir', 'sasu', 'portage');
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'urssaf_frequency_enum') THEN
    CREATE TYPE urssaf_frequency_enum AS ENUM ('monthly', 'quarterly');
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'vat_status_enum') THEN
    CREATE TYPE vat_status_enum AS ENUM ('franchise', 'real_normal', 'real_simplified');
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'client_type_enum') THEN
    CREATE TYPE client_type_enum AS ENUM ('recurring', 'one_time');
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'invoice_status_enum') THEN
    CREATE TYPE invoice_status_enum AS ENUM ('draft', 'sent', 'paid', 'overdue', 'cancelled');
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'charge_type_enum') THEN
    CREATE TYPE charge_type_enum AS ENUM ('urssaf', 'vat', 'income_tax', 'cfe', 'insurance', 'other');
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'charge_status_enum') THEN
    CREATE TYPE charge_status_enum AS ENUM ('upcoming', 'paid', 'overdue');
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'provision_type_enum') THEN
    CREATE TYPE provision_type_enum AS ENUM ('urssaf', 'vat', 'income_tax', 'cfe', 'emergency');
  END IF;
END $$;

CREATE TABLE IF NOT EXISTS public.freelance_profiles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
  legal_status legal_status_enum NOT NULL,
  activity_type text,
  activity_start_date date,
  urssaf_frequency urssaf_frequency_enum,
  vat_status vat_status_enum,
  target_net_income numeric(12,2),
  daily_rate numeric(12,2),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.freelance_profiles
  ADD COLUMN IF NOT EXISTS activity_type text,
  ADD COLUMN IF NOT EXISTS activity_start_date date,
  ADD COLUMN IF NOT EXISTS target_net_income numeric(12,2),
  ADD COLUMN IF NOT EXISTS daily_rate numeric(12,2),
  ADD COLUMN IF NOT EXISTS created_at timestamptz NOT NULL DEFAULT now(),
  ADD COLUMN IF NOT EXISTS updated_at timestamptz NOT NULL DEFAULT now();

DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema='public' AND table_name='freelance_profiles' AND column_name='businessStartDate'
  ) THEN
    EXECUTE 'UPDATE public.freelance_profiles SET activity_start_date = COALESCE(activity_start_date, "businessStartDate"::date)';
  END IF;
  IF EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema='public' AND table_name='freelance_profiles' AND column_name='monthlyRevenue'
  ) THEN
    EXECUTE 'UPDATE public.freelance_profiles SET target_net_income = COALESCE(target_net_income, "monthlyRevenue")';
  END IF;
END $$;

DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema='public' AND table_name='freelance_profiles' AND column_name='legal_status'
  ) THEN
    BEGIN
      ALTER TABLE public.freelance_profiles
      ALTER COLUMN legal_status TYPE legal_status_enum
      USING (
        CASE legal_status::text
          WHEN 'micro' THEN 'micro_bnc'
          WHEN 'eurl' THEN 'eurl_is'
          WHEN 'sasu' THEN 'sasu'
          WHEN 'portage' THEN 'portage'
          ELSE legal_status::text
        END
      )::legal_status_enum;
    EXCEPTION WHEN OTHERS THEN
      -- Keep existing values if non-convertible rows exist.
      NULL;
    END;
  END IF;
END $$;

DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema='public' AND table_name='freelance_profiles' AND column_name='urssaf_frequency'
  ) THEN
    BEGIN
      ALTER TABLE public.freelance_profiles
      ALTER COLUMN urssaf_frequency TYPE urssaf_frequency_enum
      USING urssaf_frequency::text::urssaf_frequency_enum;
    EXCEPTION WHEN OTHERS THEN
      NULL;
    END;
  END IF;
END $$;

DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema='public' AND table_name='freelance_profiles' AND column_name='vat_status'
  ) THEN
    BEGIN
      ALTER TABLE public.freelance_profiles
      ALTER COLUMN vat_status TYPE vat_status_enum
      USING vat_status::text::vat_status_enum;
    EXCEPTION WHEN OTHERS THEN
      NULL;
    END;
  END IF;
END $$;

CREATE TABLE IF NOT EXISTS public.clients (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  name text NOT NULL,
  sector text,
  client_type client_type_enum NOT NULL,
  contact_email text,
  notes text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.clients
  ADD COLUMN IF NOT EXISTS client_type client_type_enum,
  ADD COLUMN IF NOT EXISTS contact_email text,
  ADD COLUMN IF NOT EXISTS notes text,
  ADD COLUMN IF NOT EXISTS created_at timestamptz NOT NULL DEFAULT now(),
  ADD COLUMN IF NOT EXISTS updated_at timestamptz NOT NULL DEFAULT now();

DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema='public' AND table_name='clients' AND column_name='type'
  ) THEN
    UPDATE public.clients
    SET client_type = COALESCE(
      client_type,
      CASE type::text
        WHEN 'recurrent' THEN 'recurring'::client_type_enum
        WHEN 'ponctuel' THEN 'one_time'::client_type_enum
        WHEN 'recurring' THEN 'recurring'::client_type_enum
        WHEN 'one_time' THEN 'one_time'::client_type_enum
        ELSE NULL
      END
    );
  END IF;
END $$;

-- Les valeurs legacy inconnues (ou une table sans colonne "type") laissent client_type
-- a NULL : donner un defaut avant le SET NOT NULL pour ne pas faire echouer la migration.
UPDATE public.clients
SET client_type = 'one_time'::client_type_enum
WHERE client_type IS NULL;

ALTER TABLE public.clients
  ALTER COLUMN client_type SET NOT NULL;

CREATE TABLE IF NOT EXISTS public.invoices (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  client_id uuid NOT NULL REFERENCES public.clients(id) ON DELETE CASCADE,
  reference text,
  amount_ht numeric(12,2) NOT NULL DEFAULT 0,
  vat_rate numeric(5,2) NOT NULL DEFAULT 0,
  amount_ttc numeric(12,2) NOT NULL DEFAULT 0,
  status invoice_status_enum NOT NULL DEFAULT 'draft',
  issued_at date NOT NULL,
  due_at date,
  paid_at timestamptz
);

ALTER TABLE public.invoices
  ADD COLUMN IF NOT EXISTS reference text,
  ADD COLUMN IF NOT EXISTS amount_ht numeric(12,2) NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS vat_rate numeric(5,2) NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS amount_ttc numeric(12,2) NOT NULL DEFAULT 0;

DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema='public' AND table_name='invoices' AND column_name='amount'
  ) THEN
    -- Les colonnes viennent d'etre creees avec NOT NULL DEFAULT 0 : les lignes legacy
    -- valent 0, jamais NULL, donc COALESCE ne copierait jamais l'ancien montant.
    UPDATE public.invoices
    SET amount_ht = amount::numeric,
        amount_ttc = amount::numeric
    WHERE amount IS NOT NULL
      AND amount_ht = 0
      AND amount_ttc = 0;
  END IF;
END $$;

DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema='public' AND table_name='invoices' AND column_name='status'
  ) THEN
    BEGIN
      ALTER TABLE public.invoices
      ALTER COLUMN status TYPE invoice_status_enum
      USING (
        CASE status::text
          WHEN 'draft' THEN 'draft'
          WHEN 'sent' THEN 'sent'
          WHEN 'paid' THEN 'paid'
          WHEN 'overdue' THEN 'overdue'
          WHEN 'cancelled' THEN 'cancelled'
          ELSE 'draft'
        END
      )::invoice_status_enum;
    EXCEPTION WHEN OTHERS THEN
      NULL;
    END;
  END IF;
END $$;

CREATE UNIQUE INDEX IF NOT EXISTS invoices_user_id_reference_unique
  ON public.invoices(user_id, reference)
  WHERE reference IS NOT NULL;

CREATE TABLE IF NOT EXISTS public.charges_schedule (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  charge_type charge_type_enum NOT NULL,
  label text NOT NULL,
  amount_estimated numeric(12,2) NOT NULL DEFAULT 0,
  amount_paid numeric(12,2) NOT NULL DEFAULT 0,
  due_date date NOT NULL,
  status charge_status_enum NOT NULL DEFAULT 'upcoming',
  recurrence jsonb NOT NULL DEFAULT '{}'::jsonb
);

ALTER TABLE public.charges_schedule
  ADD COLUMN IF NOT EXISTS charge_type charge_type_enum,
  ADD COLUMN IF NOT EXISTS amount_paid numeric(12,2) NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS recurrence jsonb NOT NULL DEFAULT '{}'::jsonb;

DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema='public' AND table_name='charges_schedule' AND column_name='type'
  ) THEN
    UPDATE public.charges_schedule
    SET charge_type = COALESCE(
      charge_type,
      CASE type::text
        WHEN 'urssaf' THEN 'urssaf'::charge_type_enum
        WHEN 'tva' THEN 'vat'::charge_type_enum
        WHEN 'vat' THEN 'vat'::charge_type_enum
        WHEN 'ir' THEN 'income_tax'::charge_type_enum
        WHEN 'income_tax' THEN 'income_tax'::charge_type_enum
        WHEN 'cfe' THEN 'cfe'::charge_type_enum
        ELSE 'other'::charge_type_enum
      END
    );
  END IF;
END $$;

DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema='public' AND table_name='charges_schedule' AND column_name='status'
  ) THEN
    BEGIN
      ALTER TABLE public.charges_schedule
      ALTER COLUMN status TYPE charge_status_enum
      USING (
        CASE status::text
          WHEN 'pending' THEN 'upcoming'
          WHEN 'upcoming' THEN 'upcoming'
          WHEN 'paid' THEN 'paid'
          WHEN 'overdue' THEN 'overdue'
          ELSE 'upcoming'
        END
      )::charge_status_enum;
    EXCEPTION WHEN OTHERS THEN
      NULL;
    END;
  END IF;
END $$;

-- Meme garde que pour clients.client_type : une table legacy sans colonne "type"
-- laisse charge_type a NULL et ferait echouer le SET NOT NULL.
UPDATE public.charges_schedule
SET charge_type = 'other'::charge_type_enum
WHERE charge_type IS NULL;

ALTER TABLE public.charges_schedule
  ALTER COLUMN charge_type SET NOT NULL;

CREATE TABLE IF NOT EXISTS public.provisions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  provision_type provision_type_enum NOT NULL,
  target_amount numeric(12,2) NOT NULL DEFAULT 0,
  current_amount numeric(12,2) NOT NULL DEFAULT 0,
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.gamification (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
  xp_total integer NOT NULL DEFAULT 0,
  level integer NOT NULL DEFAULT 1,
  badges jsonb NOT NULL DEFAULT '[]'::jsonb,
  streaks jsonb NOT NULL DEFAULT '{}'::jsonb,
  updated_at timestamptz NOT NULL DEFAULT now()
);

DO $$
DECLARE
  level_kind text;
BEGIN
  SELECT data_type
  INTO level_kind
  FROM information_schema.columns
  WHERE table_schema='public' AND table_name='gamification' AND column_name='level'
  LIMIT 1;

  IF level_kind IS NOT NULL AND level_kind <> 'integer' THEN
    ALTER TABLE public.gamification ADD COLUMN IF NOT EXISTS level_int integer NOT NULL DEFAULT 1;
    UPDATE public.gamification
    SET level_int = CASE
      WHEN level::text ILIKE '%legendaire%' THEN 4
      WHEN level::text ILIKE '%expert%' THEN 3
      WHEN level::text ILIKE '%confirme%' THEN 2
      ELSE 1
    END;
    ALTER TABLE public.gamification DROP COLUMN level;
    ALTER TABLE public.gamification RENAME COLUMN level_int TO level;
  END IF;
END $$;

ALTER TABLE public.gamification
  ALTER COLUMN badges SET DEFAULT '[]'::jsonb,
  ALTER COLUMN streaks SET DEFAULT '{}'::jsonb;

CREATE INDEX IF NOT EXISTS freelance_profiles_user_id_idx ON public.freelance_profiles(user_id);

CREATE INDEX IF NOT EXISTS clients_user_id_idx ON public.clients(user_id);
CREATE INDEX IF NOT EXISTS clients_user_id_client_type_idx ON public.clients(user_id, client_type);

CREATE INDEX IF NOT EXISTS invoices_user_id_idx ON public.invoices(user_id);
CREATE INDEX IF NOT EXISTS invoices_client_id_idx ON public.invoices(client_id);
CREATE INDEX IF NOT EXISTS invoices_status_idx ON public.invoices(status);
CREATE INDEX IF NOT EXISTS invoices_due_date_idx ON public.invoices(due_at);

CREATE INDEX IF NOT EXISTS charges_schedule_user_id_idx ON public.charges_schedule(user_id);
CREATE INDEX IF NOT EXISTS charges_schedule_due_date_idx ON public.charges_schedule(due_date);
CREATE INDEX IF NOT EXISTS charges_schedule_status_idx ON public.charges_schedule(status);
CREATE INDEX IF NOT EXISTS charges_schedule_user_status_due_idx ON public.charges_schedule(user_id, status, due_date);

CREATE INDEX IF NOT EXISTS provisions_user_id_idx ON public.provisions(user_id);
CREATE INDEX IF NOT EXISTS provisions_type_idx ON public.provisions(provision_type);

CREATE INDEX IF NOT EXISTS gamification_user_id_idx ON public.gamification(user_id);

ALTER TABLE public.freelance_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.clients ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.invoices ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.charges_schedule ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.provisions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.gamification ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "freelance_profiles_owner_select" ON public.freelance_profiles;
CREATE POLICY "freelance_profiles_owner_select"
ON public.freelance_profiles FOR SELECT
USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "freelance_profiles_owner_modify" ON public.freelance_profiles;
CREATE POLICY "freelance_profiles_owner_modify"
ON public.freelance_profiles FOR ALL
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "clients_owner_select" ON public.clients;
CREATE POLICY "clients_owner_select"
ON public.clients FOR SELECT
USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "clients_owner_modify" ON public.clients;
CREATE POLICY "clients_owner_modify"
ON public.clients FOR ALL
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "invoices_owner_select" ON public.invoices;
CREATE POLICY "invoices_owner_select"
ON public.invoices FOR SELECT
USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "invoices_owner_modify" ON public.invoices;
CREATE POLICY "invoices_owner_modify"
ON public.invoices FOR ALL
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "charges_schedule_owner_select" ON public.charges_schedule;
CREATE POLICY "charges_schedule_owner_select"
ON public.charges_schedule FOR SELECT
USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "charges_schedule_owner_modify" ON public.charges_schedule;
CREATE POLICY "charges_schedule_owner_modify"
ON public.charges_schedule FOR ALL
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "provisions_owner_select" ON public.provisions;
CREATE POLICY "provisions_owner_select"
ON public.provisions FOR SELECT
USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "provisions_owner_modify" ON public.provisions;
CREATE POLICY "provisions_owner_modify"
ON public.provisions FOR ALL
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "gamification_owner_select" ON public.gamification;
CREATE POLICY "gamification_owner_select"
ON public.gamification FOR SELECT
USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "gamification_owner_modify" ON public.gamification;
CREATE POLICY "gamification_owner_modify"
ON public.gamification FOR ALL
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);
