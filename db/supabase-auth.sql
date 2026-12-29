-- =====================================================================
--  assets-total-value — lock the HOSTED Supabase project behind the token
-- =====================================================================
--  Paste into Supabase → SQL Editor. Safe to run more than once.
--
--  The anon key ships inside the JS bundle, so it is public by design. Until
--  this runs, that key alone can read and write every table. Afterwards only
--  the shared household account gets through; its password is the token.
--
--  RUN THIS LAST: create the account, deploy the login screen and log in
--  first, otherwise the app shows empty lists.
--
--  The address below must match ACCOUNT_EMAIL in src/components/Login.tsx.
--  Policies name that one account instead of trusting every logged-in user,
--  so a stranger who manages to sign up still sees nothing.
--
--  Hosted Supabase only; the self-hosted setup in db/init has no accounts.
-- =====================================================================

begin;

-- Used by free-text medicines.
alter table public.baby_events add column if not exists note text;

do $$
declare
  account constant text := 'dom@assets.invalid';
  tbl text;
  old record;
begin
  -- Refuse to lock the door before the only key exists. Rolls everything back.
  if not exists (
    select 1 from auth.users where email = account and email_confirmed_at is not null
  ) then
    raise exception 'No confirmed user % - add it in Authentication > Users (Auto Confirm) first', account;
  end if;

  foreach tbl in array array['shopping', 'liabilities', 'baby_events'] loop
    -- Policies are OR-ed together, so one forgotten "allow all" would keep the
    -- table public. Drop whatever is there.
    for old in
      select policyname from pg_policies where schemaname = 'public' and tablename = tbl
    loop
      execute format('drop policy %I on public.%I', old.policyname, tbl);
    end loop;

    execute format('alter table public.%I enable row level security', tbl);
    execute format(
      'create policy "household only" on public.%I for all to authenticated
         using ((select auth.jwt() ->> ''email'') = %L)
         with check ((select auth.jwt() ->> ''email'') = %L)',
      tbl, account, account
    );
  end loop;
end
$$;

commit;

-- Every table in the public schema; `locked` should be true everywhere.
select relname as table_name, relrowsecurity as locked
from pg_class
where relnamespace = 'public'::regnamespace and relkind in ('r', 'p')
order by relname;
