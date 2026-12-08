-- Remove the former membership/payment storage model.
BEGIN;

DROP TABLE IF EXISTS public.payments CASCADE;
DROP TABLE IF EXISTS public.user_entitlements CASCADE;
DROP TYPE IF EXISTS public.payment_status CASCADE;

-- Remove the former premium role while preserving administrator accounts.
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_type WHERE typname = 'user_role') THEN
    ALTER TABLE public.users_profile ALTER COLUMN role DROP DEFAULT;
    ALTER TABLE public.users_profile ALTER COLUMN role TYPE text USING role::text;
    DROP TYPE public.user_role;
    CREATE TYPE public.user_role AS ENUM ('free', 'admin');
    ALTER TABLE public.users_profile
      ALTER COLUMN role TYPE public.user_role
      USING (CASE WHEN role = 'admin' THEN 'admin' ELSE 'free' END)::public.user_role;
    ALTER TABLE public.users_profile ALTER COLUMN role SET DEFAULT 'free';
  END IF;
END $$;

COMMIT;
